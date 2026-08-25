import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { base64Data, mimeType = 'image/jpeg', apiKey: clientApiKey } = body;

    if (!base64Data) {
      return NextResponse.json(
        { success: false, error: 'MISSING_DATA', message: 'Отсутствуют данные изображения для анализа' },
        { status: 400 }
      );
    }

    const apiKey =
      clientApiKey ||
      process.env.GEMINI_API_KEY ||
      process.env.NEXT_PUBLIC_GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        {
          success: false,
          error: 'NO_API_KEY',
          message: 'API Key для Gemini не указан. Укажите ключ в настройках или .env',
        },
        { status: 400 }
      );
    }

    // Clean base64 string
    const cleanBase64 = base64Data.includes('base64,')
      ? base64Data.split('base64,')[1]
      : base64Data;

    // Detect actual mime type if not provided
    let cleanMimeType = mimeType;
    if (base64Data.startsWith('data:')) {
      const match = base64Data.match(/data:([^;]+);/);
      if (match) cleanMimeType = match[1];
    }
    if (!cleanMimeType || cleanMimeType === 'application/octet-stream') {
      cleanMimeType = 'image/jpeg';
    }

    const prompt = `Ты — высококвалифицированный медицинский ИИ-ассистент MedVault.
Внимательно проанализируй предоставленный медицинский документ (скан/фото бланка анализов, консультативное заключение врача / סיכום ביקור, рецепт, снимок или выписку).

Определи тип документа и извлеки все клинические сущности в СТРОГОМ формате JSON.

Требуемая JSON-схема:
{
  "documentType": "doctor_summary" | "lab_test" | "prescription" | "imaging" | "other",
  "documentTitle": "Понятный заголовок документа на русском языке (например: Заключение невролога: Д-р Даниэль Гирис или Биохимический анализ крови)",
  "doctorName": "ФИО врача (если указано, иначе пусто)",
  "specialty": "Специализация врача (например: Невролог, Кардиолог, Терапевт)",
  "clinic": "Название клиники, больницы или лаборатории (Инвитро, Хеликс, Маккаби, Медси и т.д.)",
  "date": "YYYY-MM-DD (дата документа или визита)",
  "diagnosis": "Основной диагноз / заключение",
  "diagnosisCode": "Код МКБ или классификатора (например: 7820, M54.5, I10 и т.д.)",
  "symptoms": ["список зафиксированных симптомов"],
  "complaints": "Текст жалоб пациента",
  "medications": [
    {
      "name": "Название препарата",
      "dosage": "Дозировка (например: 600 мг, 10 мг)",
      "frequency": "Кратность (например: 1 раз в сутки утром)",
      "duration": "Продолжительность курса (например: 2 месяца)",
      "instructions": "Инструкция (до еды / после еды)"
    }
  ],
  "requiredTests": ["список анализов и процедур, которые врач поручил сдать"],
  "pastExaminations": [
    {
      "testName": "Название ранее пройденного обследования (например: МРТ шейного отдела, ЭНМГ)",
      "dateStr": "Дата или месяц/год (например: 08/2024)",
      "result": "Результат (например: в норме / без патологии)"
    }
  ],
  "referrals": [
    {
      "title": "Название консультации или обследования (например: Консультация ревматолога)",
      "specialtyOrTest": "Специальность или процедура",
      "referralCode": "Код направления (например: 70084, 70023, 50012)",
      "notes": "Цель направления / примечание"
    }
  ],
  "nextVisit": "Дата следующего визита или формулировка (например: Повторный прием через 3 месяца)",
  "followUpTimeframe": "Срок повторного визита",
  "biomarkers": [
    {
      "name": "Название показателя (например: Глюкоза, Ферритин, Витамин D3, ТТГ, ЛПНП, АЛТ)",
      "code": "СТАНДАРТНЫЙ_КОД (например: GLUCOSE_FASTING, FERRITIN, VIT_D3, TSH, CHOLESTEROL_LDL, ALT, AST, BILIRUBIN_TOTAL, CREATININE, HEMOGLOBIN, RBC, WBC, PLT, UREA, URIC_ACID, CRP_HIGH_SENS)",
      "value": 0.0,
      "unit": "ммоль/л, нг/мл, г/л, Ед/л и т.д.",
      "refMin": 0.0,
      "refMax": 0.0,
      "range": "диапазон нормы строкой",
      "status": "normal" | "high" | "low"
    }
  ]
}

Верни ТОЛЬКО валидный JSON без лишнего текста вокруг.`;

    // Try gemini-2.0-flash, then fallback to gemini-1.5-flash
    const modelsToTry = ['gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-1.5-pro'];
    let geminiResponse: Response | null = null;
    let geminiJson: any = null;
    let lastError: string = '';

    for (const model of modelsToTry) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    inline_data: {
                      mime_type: cleanMimeType,
                      data: cleanBase64,
                    },
                  },
                  {
                    text: prompt,
                  },
                ],
              },
            ],
            generationConfig: {
              temperature: 0.1,
              responseMimeType: 'application/json',
            },
          }),
        });

        if (res.ok) {
          geminiResponse = res;
          geminiJson = await res.json();
          break;
        } else {
          const errText = await res.text();
          lastError = `${model} returned ${res.status}: ${errText}`;
          console.warn(`Gemini model ${model} error:`, errText);
        }
      } catch (err: any) {
        lastError = err.message || String(err);
        console.warn(`Gemini fetch error on ${model}:`, err);
      }
    }

    if (!geminiJson) {
      return NextResponse.json(
        {
          success: false,
          error: 'GEMINI_API_ERROR',
          message: `Ошибка обращения к Gemini API: ${lastError}`,
        },
        { status: 502 }
      );
    }

    const textContent =
      geminiJson.candidates?.[0]?.content?.parts?.[0]?.text || '';

    if (!textContent) {
      return NextResponse.json(
        {
          success: false,
          error: 'EMPTY_RESPONSE',
          message: 'Модель Gemini вернула пустой ответ',
        },
        { status: 500 }
      );
    }

    // Clean potential markdown code fences ```json ... ```
    let cleanJsonString = textContent.trim();
    if (cleanJsonString.startsWith('```json')) {
      cleanJsonString = cleanJsonString.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    } else if (cleanJsonString.startsWith('```')) {
      cleanJsonString = cleanJsonString.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }

    const parsedData = JSON.parse(cleanJsonString);

    return NextResponse.json({
      success: true,
      data: parsedData,
      source: 'gemini_multimodal_api',
    });
  } catch (error: any) {
    console.error('Server analyze-document error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'SERVER_ERROR',
        message: error.message || 'Внутренняя ошибка сервера при анализе документа',
      },
      { status: 500 }
    );
  }
}
