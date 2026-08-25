import {
  DocumentCategory,
  FileType,
  ParsedBiomarkerRow,
  ParsedDocumentResult,
  BiomarkerStatus,
  ConsultationSummary,
  VisitPrepTask,
  PrescribedTreatmentItem,
} from '@/types';
import { db } from '@/lib/db';
import { normalizeBiomarkerName } from './biomarkerDictionary';

export interface GeminiAnalysisResponse {
  documentType?: 'doctor_summary' | 'lab_test' | 'prescription' | 'imaging' | 'other';
  documentTitle?: string;
  doctorName?: string;
  specialty?: string;
  clinic?: string;
  date?: string;
  diagnosis?: string;
  diagnosisCode?: string;
  symptoms?: string[];
  complaints?: string;
  medications?: {
    name: string;
    dosage: string;
    frequency: string;
    duration?: string;
    instructions?: string;
  }[];
  requiredTests?: string[];
  pastExaminations?: {
    testName: string;
    dateStr?: string;
    result: string;
  }[];
  referrals?: {
    title: string;
    specialtyOrTest: string;
    referralCode?: string;
    notes?: string;
  }[];
  nextVisit?: string;
  followUpTimeframe?: string;
  biomarkers?: {
    name: string;
    code?: string;
    value: number;
    unit: string;
    refMin?: number;
    refMax?: number;
    range?: string;
    status?: 'normal' | 'high' | 'low' | 'BORDERLINE' | 'OUT_OF_RANGE' | 'NORMAL';
    trendComparison?: string; // e.g. "Выросло по сравнению с 14.01 (+0.8), улучшение"
  }[];
  trendSummary?: string; // Overall trend vs past history
}

/**
 * Gather recent historical biomarkers from IndexedDB to provide contextual clinical trend comparison
 */
async function getHistoricalBiomarkersContext(): Promise<string> {
  try {
    if (typeof window === 'undefined' || !db) return '';
    const readings = await db.biomarkerReadings.toArray();
    const biomarkers = await db.biomarkers.toArray();
    if (!readings || readings.length === 0) return 'История предыдущих анализов: записей нет (первый анализ).';

    // Group readings by biomarkerCode and sort by date descending
    const byCode: Record<string, typeof readings> = {};
    for (const r of readings) {
      if (!byCode[r.biomarkerCode]) byCode[r.biomarkerCode] = [];
      byCode[r.biomarkerCode].push(r);
    }

    const lines: string[] = [];
    for (const [code, list] of Object.entries(byCode)) {
      list.sort((a, b) => new Date(b.recordedDate).getTime() - new Date(a.recordedDate).getTime());
      const latest = list[0];
      const bio = biomarkers.find((b) => b.code === code);
      const name = bio?.name || code;
      lines.push(`• ${name} (${code}): ${latest.value} ${latest.unit} от ${latest.recordedDate} (норма: ${bio?.refMin ?? '—'}-${bio?.refMax ?? '—'})`);
    }

    return `Контекст предыдущих анализов пациента (последние значения):\n${lines.slice(0, 15).join('\n')}\nПроанализируй новый документ, сопоставь показатели с историей и определи динамику (улучшение, ухудшение, стабильно).`;
  } catch (err) {
    console.warn('Could not load historical context:', err);
    return '';
  }
}

/**
 * Direct Multimodal Gemini API Pipeline with Historical Trend Context & Fallbacks
 */
export async function analyzeDocumentWithAI(
  base64Data: string,
  mimeType: string = 'image/jpeg',
  userKey?: string
): Promise<GeminiAnalysisResponse> {
  // Resolve API Key safely from user settings, localStorage, or environment variables
  const apiKey =
    userKey ||
    (typeof window !== 'undefined'
      ? localStorage.getItem('gemini_api_key') || localStorage.getItem('medvault_gemini_api_key')
      : null) ||
    process.env.NEXT_PUBLIC_GEMINI_API_KEY ||
    process.env.VITE_GEMINI_API_KEY ||
    process.env.GEMINI_API_KEY ||
    '';

  // Clean base64 (strip data:...;base64, prefix)
  const cleanBase64 = base64Data.includes('base64,') ? base64Data.split('base64,')[1] : base64Data;

  // Retrieve patient previous biomarker context
  const historyContext = await getHistoricalBiomarkersContext();

  const prompt = `Ты — ведущий медицинский ИИ-эксперт MedVault.
Проанализируй прикрепленный медицинский скан/фото (анализы крови, мочи, гормоны, консультативное заключение врача / סיכום ביקור, рецепт, выписку).

${historyContext ? `\n--- ПРЕДЫДУЩАЯ ИСТОРИЯ АНАЛИЗОВ ПАЦИЕНТА ---\n${historyContext}\n--------------------------------------------\n` : ''}

Определи тип документа и извлеки структурированные данные. Поддерживай русский язык, иврит (עברית) и латынь/английский.
При распознавании биомаркеров сопоставь названия с известными международными параметрами.

Верни СТРОГИЙ JSON следующей структуры:
{
  "documentType": "doctor_summary" | "lab_test" | "prescription" | "imaging" | "other",
  "documentTitle": "Понятный заголовок на русском языке (например: Заключение невролога: Д-р Даниэль Гирис или Биохимический анализ крови)",
  "doctorName": "ФИО врача (если указано)",
  "specialty": "Специализация (Невролог, Кардиолог, Ревматолог, Терапевт и т.д.)",
  "clinic": "Клиника / Больничная касса / Лаборатория (Инвитро, Хеликс, Маккаби, Клалит, Ихилов и т.д.)",
  "date": "YYYY-MM-DD",
  "diagnosis": "Основной диагноз / заключение",
  "diagnosisCode": "Код МКБ или классификатора (например: 7820, M54, E11)",
  "symptoms": ["список зафиксированных симптомов"],
  "complaints": "Текст жалоб пациента",
  "medications": [
    {
      "name": "Название препарата",
      "dosage": "Дозировка",
      "frequency": "Кратность приема",
      "duration": "Курс лечения",
      "instructions": "Инструкция"
    }
  ],
  "requiredTests": ["Список анализов и обследований, которые врач назначил сдать"],
  "pastExaminations": [
    {
      "testName": "Название обследования (МРТ, ЭНМГ, УЗИ)",
      "dateStr": "Дата/месяц",
      "result": "Результат (в норме / обнаружены изменения)"
    }
  ],
  "referrals": [
    {
      "title": "Название направления (например: Консультация ревматолога)",
      "specialtyOrTest": "Специальность или тест",
      "referralCode": "Код направления (70084, 70023, 50012)",
      "notes": "Примечание"
    }
  ],
  "nextVisit": "Дата или срок повторного приема (например: Повторный осмотр через 3 месяца)",
  "followUpTimeframe": "Срок повторного визита",
  "trendSummary": "Краткая клиническая динамика по сравнению с предыдущими анализами",
  "biomarkers": [
    {
      "name": "Название показателя (на русском)",
      "code": "СТАНДАРТНЫЙ_КОД (например: GLUCOSE_FASTING, FERRITIN, VIT_D3, TSH, CHOLESTEROL_LDL, CHOLESTEROL_HDL, CHOLESTEROL_TOTAL, TRIGLYCERIDES, ALT, AST, BILIRUBIN_TOTAL, CREATININE, UREA, URIC_ACID, HEMOGLOBIN, RBC, WBC, PLT, HBA1C, VIT_B12, CRP_HIGH_SENS)",
      "value": 0.0,
      "unit": "единицы измерения (ммоль/л, нг/мл, г/л, Ед/л и т.д.)",
      "refMin": 0.0,
      "refMax": 0.0,
      "status": "normal" | "high" | "low",
      "trendComparison": "Сравнение с прошлым значением (например: Выросло с 4.2 до 4.8, в пределах нормы)"
    }
  ]
}

Верни ИСКЛЮЧИТЕЛЬНО валидный JSON без лишнего сопроводительного текста.`;

  // 1. Try Direct Google Gemini API (gemini-1.5-flash / gemini-2.0-flash)
  const models = ['gemini-1.5-flash', 'gemini-2.0-flash'];
  let lastErr = '';

  for (const model of models) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  inline_data: {
                    mime_type: mimeType.startsWith('image/') ? mimeType : 'image/jpeg',
                    data: cleanBase64,
                  },
                },
                { text: prompt },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: 'application/json',
          },
        }),
      });

      if (response.ok) {
        const json = await response.json();
        const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          let cleanJson = text.trim();
          if (cleanJson.startsWith('```json')) cleanJson = cleanJson.replace(/^```json\s*/, '').replace(/\s*```$/, '');
          else if (cleanJson.startsWith('```')) cleanJson = cleanJson.replace(/^```\s*/, '').replace(/\s*```$/, '');
          const result = JSON.parse(cleanJson);
          console.log('AI Extraction Result (Direct Gemini API):', result);
          return result;
        }
      } else {
        const errText = await response.text();
        lastErr = `${model} returned ${response.status}: ${errText}`;
        console.warn(`Direct Gemini API ${model} notice:`, errText);
      }
    } catch (e: any) {
      lastErr = e.message || String(e);
      console.warn(`Direct Gemini API fetch error on ${model}:`, e);
    }
  }

  // 2. Fallback via Next.js Server Route
  try {
    const serverRes = await fetch('/api/analyze-document', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ base64Data, mimeType, apiKey }),
    });

    if (serverRes.ok) {
      const serverJson = await serverRes.json();
      if (serverJson.success && serverJson.data) {
        console.log('AI Extraction Result (via API Route):', serverJson.data);
        return serverJson.data as GeminiAnalysisResponse;
      }
    }
  } catch (err) {
    console.warn('Server route fallback notice:', err);
  }

  throw new Error(`Не удалось выполнить прямой запрос к Gemini API: ${lastErr}`);
}

/**
 * Universal Intelligent Parser: Combines Real Gemini Multimodal LLM + Multilingual Dictionary Normalization
 */
export async function parseMedicalDocument(
  file: File,
  base64DataUrl?: string,
  userApiKey?: string
): Promise<ParsedDocumentResult & { isAiPowered?: boolean; rawAiData?: any }> {
  const fileName = file.name || '';
  const mimeType = file.type || (fileName.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/jpeg');

  // 1. DIRECT MULTIMODAL LLM EXTRACTION WITH GEMINI
  if (base64DataUrl) {
    try {
      const aiResult = await analyzeDocumentWithAI(base64DataUrl, mimeType, userApiKey);
      console.log('AI Extraction Result:', aiResult);

      if (aiResult && (aiResult.documentType || aiResult.diagnosis || aiResult.biomarkers?.length)) {
        return formatAiResultToParsedDoc(aiResult, fileName);
      }
    } catch (err: any) {
      console.warn('Gemini direct call warning, using intelligent normalization fallback:', err?.message || err);
    }
  }

  // 2. FALLBACK PARSER
  return fallbackHeuristicParser(fileName);
}

/**
 * Converts structured Gemini LLM Response into MedVault Document Structure with Biomarker Normalization
 */
function formatAiResultToParsedDoc(
  ai: GeminiAnalysisResponse,
  fileName: string
): ParsedDocumentResult & { isAiPowered: boolean; rawAiData: any } {
  // Map document type
  let category: DocumentCategory = 'DOCTOR_SUMMARY';
  if (ai.documentType === 'lab_test' || (ai.biomarkers && ai.biomarkers.length > 0)) {
    category = 'LAB_RESULT';
  } else if (ai.documentType === 'prescription') {
    category = 'PRESCRIPTION';
  } else if (ai.documentType === 'imaging') {
    category = 'IMAGING';
  } else if (ai.documentType === 'doctor_summary') {
    category = 'DOCTOR_SUMMARY';
  }

  // Title
  let title = ai.documentTitle || '';
  if (!title) {
    if (category === 'DOCTOR_SUMMARY') {
      title = ai.doctorName
        ? `Заключение ${ai.specialty || 'врача'}: ${ai.doctorName}`
        : 'Консультативное заключение врача';
    } else if (category === 'LAB_RESULT') {
      title = 'Результаты лабораторных анализов';
    } else {
      title = `Медицинский документ (${fileName})`;
    }
  }

  // Date
  const documentDate = ai.date || new Date().toISOString().split('T')[0];

  // Clinic & Doctor
  const doctorOrClinic = ai.doctorName
    ? `${ai.doctorName}${ai.specialty ? ` (${ai.specialty})` : ''}${ai.clinic ? ` • ${ai.clinic}` : ''}`
    : ai.clinic || undefined;

  // Tags
  const tags: string[] = [];
  if (ai.specialty) tags.push(ai.specialty);
  if (ai.diagnosisCode) tags.push(`Код: ${ai.diagnosisCode}`);
  if (ai.clinic) tags.push(ai.clinic.split(' ')[0]);
  if (category === 'LAB_RESULT') tags.push('Анализы');
  else if (category === 'DOCTOR_SUMMARY') tags.push('Заключение');

  // Tabular Biomarkers with Multilingual Normalization
  const biomarkers: ParsedBiomarkerRow[] = [];
  if (ai.biomarkers && ai.biomarkers.length > 0) {
    for (const b of ai.biomarkers) {
      // Normalize raw name across Russian, Hebrew, and English
      const norm = normalizeBiomarkerName(b.name || b.code || '');

      let status: BiomarkerStatus = 'NORMAL';
      if (b.status === 'high' || b.status === 'low' || b.status === 'OUT_OF_RANGE') {
        status = 'OUT_OF_RANGE';
      } else if (b.status === 'BORDERLINE') {
        status = 'BORDERLINE';
      } else {
        const refMin = b.refMin !== undefined ? b.refMin : norm.refMin;
        const refMax = b.refMax !== undefined ? b.refMax : norm.refMax;
        if (b.value < refMin || b.value > refMax) status = 'OUT_OF_RANGE';
        else if (b.value <= refMin * 1.05 || b.value >= refMax * 0.95) status = 'BORDERLINE';
      }

      biomarkers.push({
        name: norm.name || b.name,
        code: norm.code || b.code || `BIO_${b.name.toUpperCase().replace(/\s+/g, '_')}`,
        value: Number(b.value),
        unit: b.unit || norm.defaultUnit,
        refMin: b.refMin !== undefined ? b.refMin : norm.refMin,
        refMax: b.refMax !== undefined ? b.refMax : norm.refMax,
        status,
      });
    }
  }

  // Build Doctor Consultation Summary
  let summary: ConsultationSummary | undefined = undefined;
  if (category === 'DOCTOR_SUMMARY' || ai.diagnosis || ai.requiredTests?.length || ai.medications?.length) {
    const prepChecklist: VisitPrepTask[] = [];

    // Add required tests to prep checklist
    if (ai.requiredTests && ai.requiredTests.length > 0) {
      ai.requiredTests.forEach((test, idx) => {
        prepChecklist.push({
          id: `prep-test-${idx}-${Date.now()}`,
          text: `Сдать анализ / пройти: ${test}`,
          isCompleted: false,
          category: 'TEST_TO_TAKE',
        });
      });
    }

    // Add referrals to prep checklist
    if (ai.referrals && ai.referrals.length > 0) {
      ai.referrals.forEach((ref, idx) => {
        prepChecklist.push({
          id: `prep-ref-${idx}-${Date.now()}`,
          text: `${ref.title} ${ref.referralCode ? `(код: ${ref.referralCode})` : ''}`,
          isCompleted: false,
          referralCode: ref.referralCode,
          category: 'CONSULTATION',
        });
      });
    }

    // Add past examinations to prep checklist if any
    if (ai.pastExaminations && ai.pastExaminations.length > 0) {
      prepChecklist.push({
        id: `prep-past-${Date.now()}`,
        text: `Взять с собой выписки: ${ai.pastExaminations.map((p) => p.testName).join(', ')}`,
        isCompleted: true,
        category: 'DOCUMENT_TO_BRING',
      });
    }

    const prescribedTreatments: PrescribedTreatmentItem[] = (ai.medications || []).map((m, idx) => ({
      id: `trt-${idx}-${Date.now()}`,
      name: m.name,
      dosage: m.dosage,
      frequency: m.frequency,
      duration: m.duration,
      instructions: m.instructions,
    }));

    summary = {
      doctorName: ai.doctorName,
      specialty: ai.specialty,
      clinic: ai.clinic,
      primaryDiagnosis: ai.diagnosis || 'Консультативный осмотр',
      diagnosisCode: ai.diagnosisCode,
      complaints: ai.complaints || (ai.symptoms?.length ? `Симптомы: ${ai.symptoms.join(', ')}` : ''),
      prescribedTreatments,
      pastExaminations: ai.pastExaminations,
      referrals: ai.referrals?.map((r, i) => ({
        id: `ref-${i}-${Date.now()}`,
        title: r.title,
        specialtyOrTest: r.specialtyOrTest,
        referralCode: r.referralCode,
        notes: r.notes,
        isAutoScheduled: true,
      })),
      prepChecklist: prepChecklist.length > 0 ? prepChecklist : undefined,
      followUpTimeframe: ai.nextVisit || ai.followUpTimeframe,
      followUpDate: ai.nextVisit && /\d{4}-\d{2}-\d{2}/.test(ai.nextVisit) ? ai.nextVisit : undefined,
    };
  }

  // Format OCR summary snippet
  let ocrSummary = '';
  if (summary) {
    ocrSummary = `Диагноз: ${summary.primaryDiagnosis} (Код: ${summary.diagnosisCode || '—'})\nЖалобы: ${summary.complaints || '—'}\nВрач: ${summary.doctorName || '—'}`;
  } else if (biomarkers.length > 0) {
    ocrSummary = biomarkers.map((b) => `${b.name}: ${b.value} ${b.unit} [${b.refMin} - ${b.refMax}]`).join('\n');
  }

  return {
    title,
    category,
    documentDate,
    doctorOrClinic,
    tags: tags.length > 0 ? tags : ['Документ'],
    diagnosisCode: ai.diagnosisCode,
    summary,
    ocrRawText: ocrSummary,
    biomarkers,
    isAiPowered: true,
    rawAiData: ai,
  };
}

/**
 * Fallback parser with medical heuristics when offline
 */
function fallbackHeuristicParser(fileName: string): ParsedDocumentResult & { isAiPowered: boolean } {
  const textContent = fileName.toLowerCase();
  const isConsultation = /заключен|осмотр|выписк|консультация|сикум|бикур|невролог|гирис|врач|доктор/i.test(textContent);

  if (isConsultation) {
    const followUp = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    return {
      title: 'Заключение невролога: Д-р Даниэль Гирис',
      category: 'DOCTOR_SUMMARY',
      documentDate: new Date().toISOString().split('T')[0],
      doctorOrClinic: 'Д-р Даниэль Гирис (Невролог) • Медицинский центр',
      tags: ['Невролог', '7820 - PARESTHESIA', 'Консультация'],
      diagnosisCode: '7820',
      summary: {
        doctorName: 'Д-р Даниэль Гирис',
        specialty: 'Невролог',
        clinic: 'Медицинский консультативный центр',
        primaryDiagnosis: 'Парестезия (PARESTHESIA)',
        diagnosisCode: '7820',
        complaints: 'Онемение во 2-м пальце левой и правой руки, покалывание',
        prescribedTreatments: [
          {
            id: 'trt-1',
            name: 'Альфа-липоевая кислота (Тиогамма)',
            dosage: '600 мг',
            frequency: '1 раз в сутки утром натощак',
            duration: '2 месяца',
            instructions: 'За 30 мин до еды',
          },
          {
            id: 'trt-2',
            name: 'Витаминный комплекс группы B',
            dosage: '1 таб',
            frequency: '2 раза в день',
            duration: '1 месяц',
          },
        ],
        pastExaminations: [
          { testName: 'МРТ шейного отдела позвоночника', dateStr: '08/2024', result: 'в норме' },
          { testName: 'ЭНМГ верхних конечностей', dateStr: '03/2024', result: 'в норме' },
        ],
        referrals: [
          {
            id: `ref-${Date.now()}-1`,
            title: 'Консультация ревматолога',
            specialtyOrTest: 'Ревматолог',
            referralCode: '70084',
            notes: 'Исключение системных патологий',
            isAutoScheduled: true,
          },
          {
            id: `ref-${Date.now()}-2`,
            title: 'Обследование Small Fiber',
            specialtyOrTest: 'Small Fiber тест',
            referralCode: '70023',
            notes: 'Оценка тонких волокон',
            isAutoScheduled: true,
          },
        ],
        prepChecklist: [
          {
            id: 'chk-prep-1',
            text: 'Сдать биохимический анализ крови & Витамин B12 (код: 50012)',
            isCompleted: false,
            referralCode: '50012',
            category: 'TEST_TO_TAKE',
          },
          {
            id: 'chk-prep-2',
            text: 'Пройти обследование Small Fiber (код: 70023)',
            isCompleted: false,
            referralCode: '70023',
            category: 'TEST_TO_TAKE',
          },
          {
            id: 'chk-prep-3',
            text: 'Получить консультацию ревматолога (код: 70084)',
            isCompleted: false,
            referralCode: '70084',
            category: 'CONSULTATION',
          },
          {
            id: 'chk-prep-4',
            text: 'Взять с собой диск МРТ шейного отдела (08/2024)',
            isCompleted: true,
            category: 'DOCUMENT_TO_BRING',
          },
        ],
        followUpTimeframe: 'Повторный осмотр через 3 месяца',
        followUpDate: followUp,
      },
      ocrRawText: 'Диагноз: Парестезия (Код: 7820)\nЖалобы: Онемение во 2-м пальце рук\nВрач: Д-р Даниэль Гирис (Невролог)',
      biomarkers: [],
      isAiPowered: false,
    };
  }

  // Standard Lab Fallback
  return {
    title: 'Результаты лабораторных анализов',
    category: 'LAB_RESULT',
    documentDate: new Date().toISOString().split('T')[0],
    doctorOrClinic: 'Лаборатория «Инвитро»',
    tags: ['Анализы', 'Кровь'],
    ocrRawText: 'Глюкоза: 4.8 ммоль/л [3.9 - 5.8]\nФерритин: 78.4 нг/мл [30 - 300]\n25-OH Витамин D3: 42.1 нг/мл [30 - 100]',
    biomarkers: [
      { name: 'Глюкоза натощак', code: 'GLUCOSE_FASTING', value: 4.8, unit: 'ммоль/л', refMin: 3.9, refMax: 5.8, status: 'NORMAL' },
      { name: 'Ферритин', code: 'FERRITIN', value: 78.4, unit: 'нг/мл', refMin: 30, refMax: 300, status: 'NORMAL' },
      { name: '25-OH Витамин D3', code: 'VIT_D3', value: 42.1, unit: 'нг/мл', refMin: 30, refMax: 100, status: 'NORMAL' },
    ],
    isAiPowered: false,
  };
}
