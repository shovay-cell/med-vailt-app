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

    // clientApiKey covers only a personal key the user typed in themselves;
    // the shared default key lives solely in this server-only env var.
    // .trim() guards against a stray trailing newline/space from pasting the
    // value into the Vercel dashboard, which Google's API rejects outright.
    const apiKey = (clientApiKey || process.env.GEMINI_API_KEY || '').trim();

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

    const prompt = `Ты — ведущий медицинский ИИ-эксперт MedVault.
Внимательно проанализируй предоставленный скан/фото медицинского документа.
Документ может быть на иврите (עברית), русском или английском/латыни.

ОСОБЫЕ ПРАВИЛА КЛАССИФИКАЦИИ И РАСПОЗНАВАНИЯ:
1. БЛАНКИ ЭМГ / ЭНМГ / ИССЛЕДОВАНИЯ ПРОВОДИМОСТИ (אלקטרומיוגרפיה / הולכה עצבית / E.M.G. / EMG / NCV / MOR):
   - documentType: "doctor_summary" (или "imaging")
   - documentTitle: "Результаты ЭМГ: תוצאות בדיקת אלקטרומיוגרפיה (E.M.G.)"
   - clinic: название центра (например: "מרכז רפואי בני ברק - מור (MOR)" или "מכון מור")
   - specialty: "Электромиография / Функциональная диагностика"
   - diagnosis: точный вывод обследования (например: "הבדיקה תקינה, ללא עדות לנזק עצבי או שורשי (Обследование в норме, данных за поражение нервов или корешков нет)")
   - complaints: цель проверки или симптомы (например: "בדיקת הולכה עצבית - תקין")
   - biomarkers: [] (СТРОГО ПУСТОЙ МАССИВ! В ЭМГ нет показателей крови).

2. ВРАЧЕБНЫЕ ЗАКЛЮЧЕНИЯ И ВЫПИСКИ (סיכום ביקור / Консультации):
   - documentType: "doctor_summary"
   - Извлеки врача, клинику, диагноз, жалобы, медикаменты и направления.
   - biomarkers: [] (СТРОГО ПУСТОЙ МАССИВ!).

3. ЛАБОРАТОРНЫЕ АНАЛИЗЫ КРОВИ И МОЧИ (בדיקות דם / מעבדה / Lab tests):
   - documentType: "lab_test"
   - biomarkers: извлеки ТОЛЬКО ТЕ показатели, которые РЕАЛЬНО напечатаны на бланке. НИ В КОЕМ СЛУЧАЕ не выдумывай показатели, если их нет на картинке.

Верни СТРОГИЙ валидный JSON следующей схемы:
{
  "documentType": "doctor_summary" | "lab_test" | "prescription" | "imaging" | "other",
  "documentTitle": "Понятный заголовок документа на русском языке (с сохранением оригинального названия обследования)",
  "doctorName": "ФИО врача (если указано, иначе пусто)",
  "specialty": "Специализация врача или тип обследования",
  "clinic": "Название клиники или медцентра (например: מרכז רפואי בני ברק - מור (MOR))",
  "date": "YYYY-MM-DD",
  "diagnosis": "Диагноз / Заключение по результатам (סיכום)",
  "diagnosisCode": "Код МКБ или классификатора (если есть)",
  "symptoms": ["список зафиксированных симптомов"],
  "complaints": "Текст жалоб или цель направления",
  "medications": [
    {
      "name": "Название препарата",
      "dosage": "Дозировка",
      "frequency": "Кратность приема",
      "duration": "Курс лечения",
      "instructions": "Инструкция"
    }
  ],
  "requiredTests": ["список анализов и процедур, которые врач назначил сдать"],
  "pastExaminations": [
    {
      "testName": "Название ранее пройденного обследования",
      "dateStr": "Дата",
      "result": "Результат"
    }
  ],
  "referrals": [
    {
      "title": "Название консультации или обследования",
      "specialtyOrTest": "Специальность или процедура",
      "referralCode": "Код направления",
      "notes": "Примечание"
    }
  ],
  "nextVisit": "Срок или дата повторного приема",
  "followUpTimeframe": "Срок повторного визита",
  "biomarkers": [
    {
      "name": "Название показателя",
      "code": "СТАНДАРТНЫЙ_КОД",
      "value": 0.0,
      "unit": "единицы",
      "refMin": 0.0,
      "refMax": 0.0,
      "status": "normal" | "high" | "low"
    }
  ]
}

Верни ИСКЛЮЧИТЕЛЬНО валидный JSON без кавычек markdown и без лишнего текста.`;

    // gemini-2.0-flash and the 1.5 family were shut down by Google in 2026; use the current stable Flash lineup
    const modelsToTry = ['gemini-3.6-flash', 'gemini-3.7-flash', 'gemini-3.5-flash'];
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
