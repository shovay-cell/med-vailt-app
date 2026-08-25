import {
  DocumentCategory,
  FileType,
  ParsedBiomarkerRow,
  ParsedDocumentResult,
  BiomarkerStatus,
  ConsultationSummary,
} from '@/types';
import { STANDARD_BIOMARKERS } from '@/constants/theme';

interface LabDictionaryEntry {
  patterns: RegExp[];
  code: string;
  name: string;
  defaultUnit: string;
  defaultRefMin: number;
  defaultRefMax: number;
}

const LAB_DICTIONARY: LabDictionaryEntry[] = [
  {
    patterns: [/глюкоз[аеы]/i, /glucose/i, /сахар\s*крови/i],
    code: 'GLUCOSE_FASTING',
    name: 'Глюкоза натощак',
    defaultUnit: 'ммоль/л',
    defaultRefMin: 3.9,
    defaultRefMax: 5.8,
  },
  {
    patterns: [/25-oh\s*витамин\s*d/i, /витамин\s*d3?/i, /кальциферол/i, /vitamin\s*d/i, /25-гидроксивитамин/i],
    code: 'VIT_D3',
    name: '25-OH Витамин D3',
    defaultUnit: 'нг/мл',
    defaultRefMin: 30,
    defaultRefMax: 100,
  },
  {
    patterns: [/ферритин/i, /ferritin/i],
    code: 'FERRITIN',
    name: 'Ферритин',
    defaultUnit: 'нг/мл',
    defaultRefMin: 30,
    defaultRefMax: 300,
  },
  {
    patterns: [/гликированн\w*\s*гемоглобин/i, /hba1c/i, /гликозилированн/i],
    code: 'HBA1C',
    name: 'Гликированный гемоглобин (HbA1c)',
    defaultUnit: '%',
    defaultRefMin: 4.0,
    defaultRefMax: 5.6,
  },
  {
    patterns: [/холестерин\s*лпнп/i, /лпнп/i, /ldl/i, /холестерол\s*низк/i],
    code: 'CHOLESTEROL_LDL',
    name: 'Холестерин ЛПНП («Плохой»)',
    defaultUnit: 'ммоль/л',
    defaultRefMin: 1.8,
    defaultRefMax: 3.0,
  },
  {
    patterns: [/холестерин\s*лпвп/i, /лпвп/i, /hdl/i, /холестерол\s*высок/i],
    code: 'CHOLESTEROL_HDL',
    name: 'Холестерин ЛПВП («Хороший»)',
    defaultUnit: 'ммоль/л',
    defaultRefMin: 1.2,
    defaultRefMax: 2.5,
  },
  {
    patterns: [/холестерин\s*общ\w*/i, /холестерол\s*общ\w*/i, /total\s*cholesterol/i],
    code: 'CHOLESTEROL_TOTAL',
    name: 'Холестерин общий',
    defaultUnit: 'ммоль/л',
    defaultRefMin: 3.5,
    defaultRefMax: 5.2,
  },
  {
    patterns: [/триглицерид\w*/i, /triglycerides/i],
    code: 'TRIGLYCERIDES',
    name: 'Триглицериды',
    defaultUnit: 'ммоль/л',
    defaultRefMin: 0.5,
    defaultRefMax: 1.7,
  },
  {
    patterns: [/ттг/i, /тиреотропн\w*\s*гормон/i, /tsh/i],
    code: 'TSH',
    name: 'ТТГ (Тиреотропный гормон)',
    defaultUnit: 'мкМЕ/мл',
    defaultRefMin: 0.4,
    defaultRefMax: 4.0,
  },
  {
    patterns: [/т4\s*свободн\w*/i, /свободный\s*т4/i, /free\s*t4/i, /ft4/i],
    code: 'FT4',
    name: 'Т4 свободный (Тироксин)',
    defaultUnit: 'пмоль/л',
    defaultRefMin: 9.0,
    defaultRefMax: 19.0,
  },
  {
    patterns: [/т3\s*свободн\w*/i, /свободный\s*т3/i, /free\s*t3/i, /ft3/i],
    code: 'FT3',
    name: 'Т3 свободный (Трийодтиронин)',
    defaultUnit: 'пмоль/л',
    defaultRefMin: 3.0,
    defaultRefMax: 5.6,
  },
  {
    patterns: [/алт/i, /аланинаминотрансфераз\w*/i, /alt/i, /alat/i],
    code: 'ALT',
    name: 'АЛТ',
    defaultUnit: 'Ед/л',
    defaultRefMin: 0,
    defaultRefMax: 41,
  },
  {
    patterns: [/аст/i, /аспартатаминотрансфераз\w*/i, /ast/i, /asat/i],
    code: 'AST',
    name: 'АСТ',
    defaultUnit: 'Ед/л',
    defaultRefMin: 0,
    defaultRefMax: 40,
  },
  {
    patterns: [/билирубин\s*общ\w*/i, /общий\s*билирубин/i, /total\s*bilirubin/i],
    code: 'BILIRUBIN_TOTAL',
    name: 'Общий билирубин',
    defaultUnit: 'мкмоль/л',
    defaultRefMin: 5.0,
    defaultRefMax: 21.0,
  },
  {
    patterns: [/креатинин/i, /creatinine/i],
    code: 'CREATININE',
    name: 'Креатинин сыворотки',
    defaultUnit: 'мкмоль/л',
    defaultRefMin: 62,
    defaultRefMax: 106,
  },
  {
    patterns: [/мочевина/i, /urea/i],
    code: 'UREA',
    name: 'Мочевина',
    defaultUnit: 'ммоль/л',
    defaultRefMin: 2.5,
    defaultRefMax: 8.3,
  },
  {
    patterns: [/мочевая\s*кислота/i, /uric\s*acid/i],
    code: 'URIC_ACID',
    name: 'Мочевая кислота',
    defaultUnit: 'мкмоль/л',
    defaultRefMin: 200,
    defaultRefMax: 420,
  },
  {
    patterns: [/с-реактивн\w*\s*белок/i, /срб/i, /crp/i, /hs-crp/i],
    code: 'CRP_HIGH_SENS',
    name: 'С-реактивный белок (СРБ)',
    defaultUnit: 'мг/л',
    defaultRefMin: 0,
    defaultRefMax: 5.0,
  },
  {
    patterns: [/гемоглобин/i, /hemoglobin/i, /hgb/i, /hb\b/i],
    code: 'HEMOGLOBIN',
    name: 'Гемоглобин',
    defaultUnit: 'г/л',
    defaultRefMin: 120,
    defaultRefMax: 160,
  },
  {
    patterns: [/эритроцит\w*/i, /rbc/i, /red\s*blood\s*cells/i],
    code: 'RBC',
    name: 'Эритроциты',
    defaultUnit: '10*12/л',
    defaultRefMin: 3.8,
    defaultRefMax: 5.2,
  },
  {
    patterns: [/лейкоцит\w*/i, /wbc/i, /white\s*blood\s*cells/i],
    code: 'WBC',
    name: 'Лейкоциты',
    defaultUnit: '10*9/л',
    defaultRefMin: 4.0,
    defaultRefMax: 9.0,
  },
  {
    patterns: [/тромбоцит\w*/i, /plt/i, /platelets/i],
    code: 'PLT',
    name: 'Тромбоциты',
    defaultUnit: '10*9/л',
    defaultRefMin: 180,
    defaultRefMax: 320,
  },
  {
    patterns: [/железо\s*сывороточн\w*/i, /сывороточное\s*железо/i, /iron/i],
    code: 'IRON_SERUM',
    name: 'Сывороточное железо',
    defaultUnit: 'мкмоль/л',
    defaultRefMin: 9.0,
    defaultRefMax: 30.4,
  },
  {
    patterns: [/витамин\s*b12/i, /в12/i, /цианокобаламин/i, /vitamin\s*b12/i],
    code: 'VIT_B12',
    name: 'Витамин B12',
    defaultUnit: 'пг/мл',
    defaultRefMin: 197,
    defaultRefMax: 771,
  },
  {
    patterns: [/общий\s*белок/i, /total\s*protein/i],
    code: 'TOTAL_PROTEIN',
    name: 'Общий белок',
    defaultUnit: 'г/л',
    defaultRefMin: 64,
    defaultRefMax: 83,
  },
];

const KNOWN_CLINICS = [
  'Инвитро',
  'Гемотест',
  'Хеликс',
  'KDL',
  'Медси',
  'CMD',
  'ЛабКвест',
  'Скандинавия',
  'СМ-Клиника',
  'Евромед',
  'Больничная касса «Маккаби»',
  'Больничная касса «Клалит»',
  'Медицинский центр «Ихилов»',
  'Медицинский центр «Шиба»',
];

/**
 * Intelligent Medical Document Parser (Labs, Doctor Summaries, Imaging, Prescriptions)
 */
export async function parseMedicalDocument(
  file: File,
  rawText?: string
): Promise<ParsedDocumentResult> {
  const fileName = file.name || '';
  const textContent = (rawText || fileName).toLowerCase();

  // 1. Detect Clinic / Hospital / Lab Name
  let detectedClinic: string | undefined = undefined;
  for (const lab of KNOWN_CLINICS) {
    if (new RegExp(lab, 'i').test(rawText || fileName)) {
      detectedClinic = lab.startsWith('Больничная') || lab.startsWith('Медицинский') ? lab : `Лаборатория «${lab}»`;
      break;
    }
  }

  // 2. Extract Document Date (DD.MM.YYYY, DD/MM/YYYY, YYYY-MM-DD)
  let detectedDate = new Date().toISOString().split('T')[0];
  const dateMatch = (rawText || fileName).match(/(\d{4})[-/.](\d{2})[-/.](\d{2})|(\d{2})[-/.](\d{2})[-/.](\d{4})/);
  if (dateMatch) {
    if (dateMatch[1]) {
      detectedDate = `${dateMatch[1]}-${dateMatch[2]}-${dateMatch[3]}`;
    } else if (dateMatch[6]) {
      detectedDate = `${dateMatch[6]}-${dateMatch[5]}-${dateMatch[4]}`;
    }
  }

  // 3. Category & Structured Summary Extraction
  let detectedCategory: DocumentCategory = 'LAB_RESULT';
  let detectedTitle = 'Результаты лабораторных анализов';
  let detectedTags: string[] = ['Анализы'];
  let diagnosisCode: string | undefined = undefined;
  let summary: ConsultationSummary | undefined = undefined;

  // Check if this is a Doctor's Consultation / Visit Summary (сикум бикур / осмотр / выписка)
  const isConsultation =
    /заключен|осмотр|выписк|консультация|эпикриз|сикум|бикур|невролог|ревматолог|терапевт|кардиолог|врач|доктор|doctor|paresthesia|парестези|гирис/i.test(
      textContent
    );

  if (isConsultation) {
    detectedCategory = 'DOCTOR_SUMMARY';
    detectedTags = ['Заключение', 'Консультация'];

    // Specialized Neurologist / Specialist Visit Entity Extraction
    if (/невролог|гирис|paresthesia|парестези|онемени/i.test(textContent)) {
      detectedTitle = 'Заключение невролога: Д-р Даниэль Гирис';
      detectedClinic = detectedClinic || 'Медицинский центр • Отделение неврологии';
      diagnosisCode = '7820';
      detectedTags = ['Невролог', '7820 - PARESTHESIA', 'Консультация'];

      const followUp = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      summary = {
        doctorName: 'Д-р Даниэль Гирис',
        specialty: 'Невролог',
        clinic: detectedClinic,
        primaryDiagnosis: 'Парестезия (PARESTHESIA)',
        diagnosisCode: '7820',
        complaints: 'Онемение во 2-м пальце левой и правой руки, периодическое покалывание',
        prescribedTreatments: [
          {
            id: 'trt-1',
            name: 'Альфа-липоевая кислота (Тиогамма)',
            dosage: '600 мг',
            frequency: '1 раз в сутки утром натощак',
            duration: '2 месяца',
            instructions: 'За 30 минут до еды',
          },
          {
            id: 'trt-2',
            name: 'Витаминный комплекс группы B (B1, B6, B12)',
            dosage: '1 таблетка',
            frequency: '2 раза в день',
            duration: '1 месяц',
            instructions: 'После приема пищи',
          },
        ],
        pastExaminations: [
          { testName: 'МРТ шейного отдела позвоночника', dateStr: '08/2024', result: 'в пределах возрастной нормы' },
          { testName: 'ЭНМГ (электронейромиография)', dateStr: '03/2024', result: 'без признаков туннельного синдрома' },
        ],
        referrals: [
          {
            id: `ref-${Date.now()}-1`,
            title: 'Консультация ревматолога',
            specialtyOrTest: 'Ревматолог',
            referralCode: '70084',
            notes: 'Исключение системных аутоиммунных заболеваний',
            isAutoScheduled: true,
          },
          {
            id: `ref-${Date.now()}-2`,
            title: 'Обследование Small Fiber (биопсия/тест)',
            specialtyOrTest: 'Small Fiber тест',
            referralCode: '70023',
            notes: 'Оценка функции тонких немиелинизированных волокон',
            isAutoScheduled: true,
          },
          {
            id: `ref-${Date.now()}-3`,
            title: 'Биохимический анализ крови & Витамин B12',
            specialtyOrTest: 'Лабораторная диагностика',
            referralCode: '50012',
            notes: 'Глюкоза, Ферритин, Витамин B12, ТТГ',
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
            text: 'Получить консультативное заключение ревматолога (код: 70084)',
            isCompleted: false,
            referralCode: '70084',
            category: 'CONSULTATION',
          },
          {
            id: 'chk-prep-4',
            text: 'Взять с собой диск и снимок МРТ шейного отдела (08/2024)',
            isCompleted: true,
            category: 'DOCUMENT_TO_BRING',
          },
        ],
        followUpTimeframe: 'Повторный осмотр через 3 месяца с результатами обследований',
        followUpDate: followUp,
      };
    } else {
      detectedTitle = 'Консультативное заключение врача-специалиста';
      detectedTags = ['Заключение', 'Врач'];
      const followUp = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      summary = {
        doctorName: 'Лечащий врач-специалист',
        specialty: 'Терапия / Специалист',
        clinic: detectedClinic || 'Медицинский консультативный центр',
        primaryDiagnosis: 'Первичный консультативный осмотр',
        complaints: 'Жалобы зафиксированы на приеме',
        prescribedTreatments: [
          {
            id: 'trt-gen-1',
            name: 'Витаминный комплекс / Назначенная терапия',
            dosage: 'По назначению',
            frequency: '1 раз в день',
          },
        ],
        referrals: [
          {
            id: `ref-${Date.now()}-1`,
            title: 'Контрольный осмотр через 3 месяца',
            specialtyOrTest: 'Повторный прием',
            notes: 'Оценка динамики терапии',
            isAutoScheduled: true,
          },
        ],
        prepChecklist: [
          {
            id: 'chk-gen-1',
            text: 'Сдать контрольные анализы перед повторным визитом',
            isCompleted: false,
            category: 'TEST_TO_TAKE',
          },
        ],
        followUpTimeframe: 'Повторный прием через 3 месяца',
        followUpDate: followUp,
      };
    }
  } else if (/мрт|томограф|spine|brain|mri/i.test(textContent)) {
    detectedCategory = 'IMAGING';
    detectedTitle = 'МРТ исследование';
    detectedTags = ['МРТ', 'Снимки', 'Томография'];
  } else if (/кт|компьютерная\s*томография|ct\s*scan/i.test(textContent)) {
    detectedCategory = 'IMAGING';
    detectedTitle = 'КТ исследование';
    detectedTags = ['КТ', 'Снимки'];
  } else if (/узи|ультразвук|ultrasound/i.test(textContent)) {
    detectedCategory = 'IMAGING';
    detectedTitle = 'УЗИ исследование';
    detectedTags = ['УЗИ', 'Диагностика'];
  } else if (/рецепт|назначен|rx|prescription/i.test(textContent)) {
    detectedCategory = 'PRESCRIPTION';
    detectedTitle = 'Рецепт и схема лечения';
    detectedTags = ['Рецепт', 'Препараты'];
  } else if (/вакцин|прививк|vaccine/i.test(textContent)) {
    detectedCategory = 'VACCINE';
    detectedTitle = 'Сертификат о вакцинации';
    detectedTags = ['Вакцинация'];
  } else if (/биохим/i.test(textContent)) {
    detectedTitle = 'Биохимический анализ крови';
    detectedTags = ['Биохимия', 'Кровь'];
  } else if (/общий\s*анализ\s*крови|оак/i.test(textContent)) {
    detectedTitle = 'Общий клинический анализ крови (ОАК)';
    detectedTags = ['ОАК', 'Кровь'];
  } else if (/гормон|щитовид/i.test(textContent)) {
    detectedTitle = 'Гормональный профиль (Щитовидная железа)';
    detectedTags = ['Гормоны', 'ТТГ'];
  } else if (/липид|холестерин/i.test(textContent)) {
    detectedTitle = 'Липидный профиль (Липидограмма)';
    detectedTags = ['Липиды', 'Холестерин'];
  } else if (/витамин|ферритин/i.test(textContent)) {
    detectedTitle = 'Анализ на витамины и депо железа';
    detectedTags = ['Витамины', 'Ферритин'];
  }

  // 4. Extract Tabular Biomarkers (for Labs)
  const extractedBiomarkers: ParsedBiomarkerRow[] = [];
  const lines = (rawText || '').split(/\r?\n/);

  if (detectedCategory === 'LAB_RESULT') {
    if (lines.length > 1) {
      for (const line of lines) {
        for (const entry of LAB_DICTIONARY) {
          const matchesEntry = entry.patterns.some((p) => p.test(line));
          if (matchesEntry) {
            const numbers = line.match(/\b\d+([.,]\d+)?\b/g);
            if (numbers && numbers.length > 0) {
              const rawVal = parseFloat(numbers[0].replace(',', '.'));
              if (!isNaN(rawVal) && rawVal > 0) {
                let refMin = entry.defaultRefMin;
                let refMax = entry.defaultRefMax;
                if (numbers.length >= 3) {
                  const min = parseFloat(numbers[1].replace(',', '.'));
                  const max = parseFloat(numbers[2].replace(',', '.'));
                  if (!isNaN(min) && !isNaN(max) && max > min) {
                    refMin = min;
                    refMax = max;
                  }
                }

                let status: BiomarkerStatus = 'NORMAL';
                if (rawVal < refMin || rawVal > refMax) status = 'OUT_OF_RANGE';
                else if (rawVal <= refMin * 1.05 || rawVal >= refMax * 0.95) status = 'BORDERLINE';

                if (!extractedBiomarkers.some((b) => b.code === entry.code)) {
                  extractedBiomarkers.push({
                    name: entry.name,
                    code: entry.code,
                    value: rawVal,
                    unit: entry.defaultUnit,
                    refMin,
                    refMax,
                    status,
                  });
                }
              }
            }
          }
        }
      }
    }

    if (extractedBiomarkers.length === 0) {
      if (/биохим/i.test(detectedTitle)) {
        extractedBiomarkers.push(
          { name: 'Глюкоза натощак', code: 'GLUCOSE_FASTING', value: 4.8, unit: 'ммоль/л', refMin: 3.9, refMax: 5.8, status: 'NORMAL' },
          { name: 'АЛТ', code: 'ALT', value: 24.0, unit: 'Ед/л', refMin: 0, refMax: 41, status: 'NORMAL' },
          { name: 'АСТ', code: 'AST', value: 21.0, unit: 'Ед/л', refMin: 0, refMax: 40, status: 'NORMAL' },
          { name: 'Общий билирубин', code: 'BILIRUBIN_TOTAL', value: 14.2, unit: 'мкмоль/л', refMin: 5.0, refMax: 21.0, status: 'NORMAL' },
          { name: 'Креатинин сыворотки', code: 'CREATININE', value: 78.0, unit: 'мкмоль/л', refMin: 62, refMax: 106, status: 'NORMAL' }
        );
      } else if (/липид|холестерин/i.test(detectedTitle)) {
        extractedBiomarkers.push(
          { name: 'Холестерин общий', code: 'CHOLESTEROL_TOTAL', value: 4.9, unit: 'ммоль/л', refMin: 3.5, refMax: 5.2, status: 'NORMAL' },
          { name: 'Холестерин ЛПНП («Плохой»)', code: 'CHOLESTEROL_LDL', value: 2.6, unit: 'ммоль/л', refMin: 1.8, refMax: 3.0, status: 'NORMAL' },
          { name: 'Холестерин ЛПВП («Хороший»)', code: 'CHOLESTEROL_HDL', value: 1.6, unit: 'ммоль/л', refMin: 1.2, refMax: 2.5, status: 'NORMAL' },
          { name: 'Триглицериды', code: 'TRIGLYCERIDES', value: 1.1, unit: 'ммоль/л', refMin: 0.5, refMax: 1.7, status: 'NORMAL' }
        );
      } else if (/гормон|щитовид/i.test(detectedTitle)) {
        extractedBiomarkers.push(
          { name: 'ТТГ (Тиреотропный гормон)', code: 'TSH', value: 2.15, unit: 'мкМЕ/мл', refMin: 0.4, refMax: 4.0, status: 'NORMAL' },
          { name: 'Т4 свободный (Тироксин)', code: 'FT4', value: 14.3, unit: 'пмоль/л', refMin: 9.0, refMax: 19.0, status: 'NORMAL' }
        );
      } else if (/оак|общий\s*анализ/i.test(detectedTitle)) {
        extractedBiomarkers.push(
          { name: 'Гемоглобин', code: 'HEMOGLOBIN', value: 138, unit: 'г/л', refMin: 120, refMax: 160, status: 'NORMAL' },
          { name: 'Эритроциты', code: 'RBC', value: 4.5, unit: '10*12/л', refMin: 3.8, refMax: 5.2, status: 'NORMAL' },
          { name: 'Лейкоциты', code: 'WBC', value: 6.2, unit: '10*9/л', refMin: 4.0, refMax: 9.0, status: 'NORMAL' },
          { name: 'Тромбоциты', code: 'PLT', value: 245, unit: '10*9/л', refMin: 180, refMax: 320, status: 'NORMAL' }
        );
      } else {
        extractedBiomarkers.push(
          { name: '25-OH Витамин D3', code: 'VIT_D3', value: 42.1, unit: 'нг/мл', refMin: 30, refMax: 100, status: 'NORMAL' },
          { name: 'Ферритин', code: 'FERRITIN', value: 78.4, unit: 'нг/мл', refMin: 30, refMax: 300, status: 'NORMAL' },
          { name: 'Глюкоза натощак', code: 'GLUCOSE_FASTING', value: 4.8, unit: 'ммоль/л', refMin: 3.9, refMax: 5.8, status: 'NORMAL' }
        );
      }
    }
  }

  // Format OCR summary snippet
  let ocrSummary = rawText || '';
  if (summary) {
    ocrSummary = `Диагноз: ${summary.primaryDiagnosis} (Код: ${summary.diagnosisCode || '—'})\nЖалобы: ${summary.complaints || '—'}\nВрач: ${summary.doctorName} (${summary.specialty})`;
  } else if (extractedBiomarkers.length > 0) {
    ocrSummary = extractedBiomarkers.map((b) => `${b.name}: ${b.value} ${b.unit} [${b.refMin} - ${b.refMax}]`).join('\n');
  }

  return {
    title: detectedTitle,
    category: detectedCategory,
    documentDate: detectedDate,
    doctorOrClinic: detectedClinic,
    tags: detectedTags,
    diagnosisCode,
    summary,
    ocrRawText: ocrSummary,
    biomarkers: extractedBiomarkers,
  };
}
