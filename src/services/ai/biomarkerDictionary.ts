/**
 * Multilingual Biomarker Normalization Dictionary (Russian, Hebrew, English/Latin)
 * Maps international laboratory parameter names and aliases to unified canonical codes
 */

export interface BiomarkerDictionaryEntry {
  code: string;
  canonicalNameRu: string;
  canonicalNameHe: string;
  canonicalNameEn: string;
  category: 'LIPIDS' | 'ANEMIA' | 'THYROID' | 'GLUCOSE' | 'LIVER' | 'KIDNEY' | 'CBC' | 'VITAMINS' | 'INFLAMMATION' | 'OTHER';
  defaultUnit: string;
  refMin: number;
  refMax: number;
  aliases: (string | RegExp)[];
}

export const BIOMARKER_DICTIONARY: BiomarkerDictionaryEntry[] = [
  // 1. Углеводный обмен
  {
    code: 'GLUCOSE_FASTING',
    canonicalNameRu: 'Глюкоза натощак',
    canonicalNameHe: 'גלוקוז בצום (סוכר)',
    canonicalNameEn: 'Fasting Glucose',
    category: 'GLUCOSE',
    defaultUnit: 'ммоль/л',
    refMin: 3.9,
    refMax: 5.8,
    aliases: [
      /глюкоз/i,
      /сахар\s*крови/i,
      /glucose/i,
      /fasting\s*glucose/i,
      /glu\b/i,
      /גלוקוז/i,
      /סוכר/i,
      /סוכר\s*בדם/i,
    ],
  },
  {
    code: 'HBA1C',
    canonicalNameRu: 'Гликированный гемоглобин (HbA1c)',
    canonicalNameHe: 'המוגלובין מסוכרר (HbA1c)',
    canonicalNameEn: 'Glycated Hemoglobin (HbA1c)',
    category: 'GLUCOSE',
    defaultUnit: '%',
    refMin: 4.0,
    refMax: 5.6,
    aliases: [
      /гликированн\w*\s*гемоглобин/i,
      /hba1c/i,
      /гликозилированн/i,
      /a1c\b/i,
      /המוגלובין\s*a1c/i,
      /המוגלובין\s*מסוכרר/i,
    ],
  },

  // 2. Обмен железа & Анемия
  {
    code: 'HEMOGLOBIN',
    canonicalNameRu: 'Гемоглобин',
    canonicalNameHe: 'המוגלובין',
    canonicalNameEn: 'Hemoglobin (Hb)',
    category: 'ANEMIA',
    defaultUnit: 'г/л',
    refMin: 120,
    refMax: 160,
    aliases: [
      /гемоглобин/i,
      /hemoglobin/i,
      /hgb\b/i,
      /hb\b/i,
      /המוגלובין/i,
      /hb\s*דם/i,
    ],
  },
  {
    code: 'FERRITIN',
    canonicalNameRu: 'Ферритин',
    canonicalNameHe: 'פריטין',
    canonicalNameEn: 'Ferritin',
    category: 'ANEMIA',
    defaultUnit: 'нг/мл',
    refMin: 30,
    refMax: 300,
    aliases: [
      /ферритин/i,
      /ferritin/i,
      /депо\s*железа/i,
      /פריטין/i,
      /מאגרי\s*ברזל/i,
    ],
  },
  {
    code: 'IRON_SERUM',
    canonicalNameRu: 'Сывороточное железо',
    canonicalNameHe: 'ברזל בסרום',
    canonicalNameEn: 'Serum Iron (Fe)',
    category: 'ANEMIA',
    defaultUnit: 'мкмоль/л',
    refMin: 9.0,
    refMax: 30.4,
    aliases: [
      /железо\s*сывороточн/i,
      /сывороточное\s*железо/i,
      /iron\b/i,
      /serum\s*iron/i,
      /fe\b/i,
      /ברזל/i,
      /ברזל\s*בסרום/i,
    ],
  },
  {
    code: 'VIT_B12',
    canonicalNameRu: 'Витамин B12',
    canonicalNameHe: 'ויטמין B12',
    canonicalNameEn: 'Vitamin B12',
    category: 'ANEMIA',
    defaultUnit: 'пг/мл',
    refMin: 197,
    refMax: 771,
    aliases: [
      /витамин\s*b12/i,
      /в12/i,
      /цианокобаламин/i,
      /vitamin\s*b12/i,
      /b12\b/i,
      /ויטמין\s*b12/i,
      /ויטמין\s*בי\s*12/i,
    ],
  },

  // 3. Липидный профиль & Кардиориск
  {
    code: 'CHOLESTEROL_TOTAL',
    canonicalNameRu: 'Холестерин общий',
    canonicalNameHe: 'כולסטרול כללי',
    canonicalNameEn: 'Total Cholesterol',
    category: 'LIPIDS',
    defaultUnit: 'ммоль/л',
    refMin: 3.5,
    refMax: 5.2,
    aliases: [
      /холестерин\s*общ/i,
      /холестерол\s*общ/i,
      /total\s*cholesterol/i,
      /chol\b/i,
      /כולסטרול/i,
      /כולסטרול\s*כללי/i,
    ],
  },
  {
    code: 'CHOLESTEROL_LDL',
    canonicalNameRu: 'Холестерин ЛПНП («Плохой»)',
    canonicalNameHe: 'כולסטרול LDL (רע)',
    canonicalNameEn: 'LDL Cholesterol',
    category: 'LIPIDS',
    defaultUnit: 'ммоль/л',
    refMin: 1.8,
    refMax: 3.0,
    aliases: [
      /холестерин\s*лпнп/i,
      /лпнп/i,
      /ldl/i,
      /ldl-c/i,
      /cholesterol\s*ldl/i,
      /כולסטרול\s*ldl/i,
      /כולסטרול\s*רע/i,
    ],
  },
  {
    code: 'CHOLESTEROL_HDL',
    canonicalNameRu: 'Холестерин ЛПВП («Хороший»)',
    canonicalNameHe: 'כולסטרול HDL (טוב)',
    canonicalNameEn: 'HDL Cholesterol',
    category: 'LIPIDS',
    defaultUnit: 'ммоль/л',
    refMin: 1.2,
    refMax: 2.5,
    aliases: [
      /холестерин\s*лпвп/i,
      /лпвп/i,
      /hdl/i,
      /hdl-c/i,
      /cholesterol\s*hdl/i,
      /כולסטרול\s*hdl/i,
      /כולסטרול\s*טוב/i,
    ],
  },
  {
    code: 'TRIGLYCERIDES',
    canonicalNameRu: 'Триглицериды',
    canonicalNameHe: 'טריגליצרידים',
    canonicalNameEn: 'Triglycerides',
    category: 'LIPIDS',
    defaultUnit: 'ммоль/л',
    refMin: 0.5,
    refMax: 1.7,
    aliases: [
      /триглицерид/i,
      /triglycerides/i,
      /trig/i,
      /tg\b/i,
      /טריגליצרידים/i,
    ],
  },

  // 4. Щитовидная железа
  {
    code: 'TSH',
    canonicalNameRu: 'ТТГ (Тиреотропный гормон)',
    canonicalNameHe: 'TSH (הורמון מעורר בלוטת התריס)',
    canonicalNameEn: 'TSH (Thyroid Stimulating Hormone)',
    category: 'THYROID',
    defaultUnit: 'мкМЕ/мл',
    refMin: 0.4,
    refMax: 4.0,
    aliases: [
      /ттг/i,
      /тиреотропн/i,
      /tsh\b/i,
      /thyrotropin/i,
      /תירוטרופין/i,
      /tsh/i,
    ],
  },
  {
    code: 'FT4',
    canonicalNameRu: 'Т4 свободный (Тироксин)',
    canonicalNameHe: 'T4 חופשי (תירוקסין)',
    canonicalNameEn: 'Free T4 (Thyroxine)',
    category: 'THYROID',
    defaultUnit: 'пмоль/л',
    refMin: 9.0,
    refMax: 19.0,
    aliases: [
      /т4\s*свободн/i,
      /свободный\s*т4/i,
      /free\s*t4/i,
      /ft4/i,
      /t4\s*free/i,
      /תירוקסין/i,
      /t4\s*חופשי/i,
    ],
  },
  {
    code: 'FT3',
    canonicalNameRu: 'Т3 свободный (Трийодтиронин)',
    canonicalNameHe: 'T3 חופשי',
    canonicalNameEn: 'Free T3',
    category: 'THYROID',
    defaultUnit: 'пмоль/л',
    refMin: 3.0,
    refMax: 5.6,
    aliases: [
      /т3\s*свободн/i,
      /свободный\s*т3/i,
      /free\s*t3/i,
      /ft3/i,
      /t3\s*חופשי/i,
    ],
  },

  // 5. Печень & Желчевыделение
  {
    code: 'ALT',
    canonicalNameRu: 'АЛТ (Аланинаминотрансфераза)',
    canonicalNameHe: 'ALT (GPT)',
    canonicalNameEn: 'ALT (Alanine Aminotransferase)',
    category: 'LIVER',
    defaultUnit: 'Ед/л',
    refMin: 0,
    refMax: 41,
    aliases: [
      /алт/i,
      /аланинаминотрансфераз/i,
      /alt\b/i,
      /alat\b/i,
      /sgpt\b/i,
      /gpt\b/i,
      /אלט/i,
    ],
  },
  {
    code: 'AST',
    canonicalNameRu: 'АСТ (Аспартатаминотрансфераза)',
    canonicalNameHe: 'AST (GOT)',
    canonicalNameEn: 'AST (Aspartate Aminotransferase)',
    category: 'LIVER',
    defaultUnit: 'Ед/л',
    refMin: 0,
    refMax: 40,
    aliases: [
      /аст/i,
      /аспартатаминотрансфераз/i,
      /ast\b/i,
      /asat\b/i,
      /sgot\b/i,
      /got\b/i,
      /אסט/i,
    ],
  },
  {
    code: 'BILIRUBIN_TOTAL',
    canonicalNameRu: 'Общий билирубин',
    canonicalNameHe: 'בילירובין כללי',
    canonicalNameEn: 'Total Bilirubin',
    category: 'LIVER',
    defaultUnit: 'мкмоль/л',
    refMin: 5.0,
    refMax: 21.0,
    aliases: [
      /билирубин\s*общ/i,
      /общий\s*билирубин/i,
      /total\s*bilirubin/i,
      /bili\b/i,
      /בילירובין/i,
      /בילירובין\s*כללי/i,
    ],
  },

  // 6. Почки & Выделительная система
  {
    code: 'CREATININE',
    canonicalNameRu: 'Креатинин сыворотки',
    canonicalNameHe: 'קראטינין',
    canonicalNameEn: 'Serum Creatinine',
    category: 'KIDNEY',
    defaultUnit: 'мкмоль/л',
    refMin: 62,
    refMax: 106,
    aliases: [
      /креатинин/i,
      /creatinine/i,
      /creat\b/i,
      /cr\b/i,
      /קראטינין/i,
    ],
  },
  {
    code: 'UREA',
    canonicalNameRu: 'Мочевина',
    canonicalNameHe: 'אוריאה (שתנן)',
    canonicalNameEn: 'Urea / BUN',
    category: 'KIDNEY',
    defaultUnit: 'ммоль/л',
    refMin: 2.5,
    refMax: 8.3,
    aliases: [
      /мочевина/i,
      /urea/i,
      /bun\b/i,
      /שתנן/i,
      /אוריאה/i,
    ],
  },
  {
    code: 'URIC_ACID',
    canonicalNameRu: 'Мочевая кислота',
    canonicalNameHe: 'חומצת שתן',
    canonicalNameEn: 'Uric Acid',
    category: 'KIDNEY',
    defaultUnit: 'мкмоль/л',
    refMin: 200,
    refMax: 420,
    aliases: [
      /мочевая\s*кислота/i,
      /uric\s*acid/i,
      /חומצת\s*שתן/i,
    ],
  },

  // 7. Витамины & Воспаление
  {
    code: 'VIT_D3',
    canonicalNameRu: '25-OH Витамин D3',
    canonicalNameHe: 'ויטמין D (25-OH)',
    canonicalNameEn: '25-Hydroxy Vitamin D3',
    category: 'VITAMINS',
    defaultUnit: 'нг/мл',
    refMin: 30,
    refMax: 100,
    aliases: [
      /25-oh\s*витамин\s*d/i,
      /витамин\s*d3?/i,
      /кальциферол/i,
      /vitamin\s*d/i,
      /25-hydroxy\s*vitamin\s*d/i,
      /ויטמין\s*d/i,
      /ויטמין\s*די/i,
    ],
  },
  {
    code: 'CRP_HIGH_SENS',
    canonicalNameRu: 'С-реактивный белок (СРБ)',
    canonicalNameHe: 'חלבון תגובתי CRP',
    canonicalNameEn: 'C-Reactive Protein (CRP)',
    category: 'INFLAMMATION',
    defaultUnit: 'мг/л',
    refMin: 0,
    refMax: 5.0,
    aliases: [
      /с-реактивн\w*\s*белок/i,
      /срб/i,
      /crp\b/i,
      /hs-crp/i,
      /חלבון\s*c\s*תגובתי/i,
      /crp/i,
    ],
  },

  // 8. Общий анализ крови (CBC)
  {
    code: 'RBC',
    canonicalNameRu: 'Эритроциты (RBC)',
    canonicalNameHe: 'כדוריות דם אדומות (RBC)',
    canonicalNameEn: 'Red Blood Cells (RBC)',
    category: 'CBC',
    defaultUnit: '10*12/л',
    refMin: 3.8,
    refMax: 5.2,
    aliases: [/эритроцит/i, /rbc\b/i, /red\s*blood\s*cells/i, /כדוריות\s*אדומות/i, /כדוריות\s*דם\s*אדומות/i],
  },
  {
    code: 'WBC',
    canonicalNameRu: 'Лейкоциты (WBC)',
    canonicalNameHe: 'כדוריות דם לבנות (WBC)',
    canonicalNameEn: 'White Blood Cells (WBC)',
    category: 'CBC',
    defaultUnit: '10*9/л',
    refMin: 4.0,
    refMax: 9.0,
    aliases: [/лейкоцит/i, /wbc\b/i, /white\s*blood\s*cells/i, /כדוריות\s*לבנות/i, /כדוריות\s*דם\s*לבנות/i],
  },
  {
    code: 'PLT',
    canonicalNameRu: 'Тромбоциты (PLT)',
    canonicalNameHe: 'טסיות דם (PLT)',
    canonicalNameEn: 'Platelets (PLT)',
    category: 'CBC',
    defaultUnit: '10*9/л',
    refMin: 180,
    refMax: 320,
    aliases: [/тромбоцит/i, /plt\b/i, /platelets/i, /טסיות/i, /טסיות\s*דם/i],
  },
];

/**
 * Normalizes any multilingual raw biomarker name (Hebrew, Russian, English) into canonical code and metadata
 */
export function normalizeBiomarkerName(rawName: string): {
  code: string;
  name: string;
  defaultUnit: string;
  refMin: number;
  refMax: number;
} {
  const clean = (rawName || '').trim();

  for (const entry of BIOMARKER_DICTIONARY) {
    if (entry.code.toLowerCase() === clean.toLowerCase()) {
      return {
        code: entry.code,
        name: entry.canonicalNameRu,
        defaultUnit: entry.defaultUnit,
        refMin: entry.refMin,
        refMax: entry.refMax,
      };
    }

    const matches = entry.aliases.some((alias) => {
      if (alias instanceof RegExp) return alias.test(clean);
      return clean.toLowerCase().includes(alias.toLowerCase());
    });

    if (matches) {
      return {
        code: entry.code,
        name: entry.canonicalNameRu,
        defaultUnit: entry.defaultUnit,
        refMin: entry.refMin,
        refMax: entry.refMax,
      };
    }
  }

  // Fallback for custom/unrecognized biomarker
  const safeCode = `CUSTOM_${clean.toUpperCase().replace(/[^A-Z0-9]/g, '_').slice(0, 20)}`;
  return {
    code: safeCode,
    name: clean,
    defaultUnit: 'ед.',
    refMin: 0,
    refMax: 100,
  };
}
