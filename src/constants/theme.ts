import { BiomarkerDefinition } from '../types';

export const COLORS = {
  // Brand Medical Colors
  primary: '#0E7490', // Deep Teal / Cyan 700
  primaryLight: '#06B6D4', // Cyan 500
  primaryDark: '#155E75', // Cyan 800
  primaryContainer: '#CFFAFE', // Cyan 100

  secondary: '#1E293B', // Medical Slate Blue (Slate 800)
  secondaryLight: '#334155', // Slate 700
  secondaryContainer: '#F1F5F9', // Slate 100

  // Background & Surfaces
  backgroundLight: '#F8FAFC',
  backgroundDark: '#0F172A',
  surfaceLight: '#FFFFFF',
  surfaceDark: '#1E293B',
  surfaceCardDark: '#182234',

  // Clinical Biomarker Status Colors
  status: {
    normal: '#10B981', // Soft Emerald Green
    normalBg: '#ECFDF5',
    normalDark: '#064E3B',

    borderline: '#F59E0B', // Amber
    borderlineBg: '#FFFBEB',
    borderlineDark: '#78350F',

    outOfRange: '#EF4444', // Crimson Red
    outOfRangeBg: '#FEF2F2',
    outOfRangeDark: '#7F1D1D',
  },

  // Document Category Badges
  categories: {
    LAB_RESULT: { color: '#0284C7', bg: '#E0F2FE', label: 'Анализы / Лаборатория' },
    DOCTOR_SUMMARY: { color: '#4F46E5', bg: '#EEF2FF', label: 'Заключение врача' },
    PRESCRIPTION: { color: '#059669', bg: '#D1FAE5', label: 'Рецепт / Назначение' },
    IMAGING: { color: '#7C3AED', bg: '#EDE9FE', label: 'Снимок (МРТ / КТ / УЗИ)' },
    VACCINE: { color: '#D97706', bg: '#FEF3C7', label: 'Вакцинация' },
    INSURANCE: { color: '#475569', bg: '#F1F5F9', label: 'Страховка' },
    OTHER: { color: '#64748B', bg: '#F8FAFC', label: 'Прочее' },
  },

  // Borders & Accents
  borderLight: '#E2E8F0',
  borderDark: '#334155',
  textMutedLight: '#64748B',
  textMutedDark: '#94A3B8',
};

export const STANDARD_BIOMARKERS: BiomarkerDefinition[] = [
  {
    id: 'bio-glucose',
    code: 'GLUCOSE_FASTING',
    name: 'Глюкоза натощак',
    category: 'GLUCOSE_METABOLISM',
    unit: 'mmol/L',
    refMin: 3.9,
    refMax: 5.8,
    optimalMin: 4.2,
    optimalMax: 5.2,
    description: 'Показатель уровня сахара в крови и обмена углеводов, скрининг диабета.',
  },
  {
    id: 'bio-vit-d3',
    code: 'VIT_D3',
    name: '25-OH Витамин D3 (Кальциферол)',
    category: 'VITAMINS_MINERALS',
    unit: 'ng/mL',
    refMin: 30,
    refMax: 100,
    optimalMin: 45,
    optimalMax: 70,
    description: 'Критически важен для иммунитета, костной ткани, мышечной силы и метаболизма.',
  },
  {
    id: 'bio-ferritin',
    code: 'FERRITIN',
    name: 'Ферритин (Запас железа)',
    category: 'VITAMINS_MINERALS',
    unit: 'ng/mL',
    refMin: 30,
    refMax: 300,
    optimalMin: 50,
    optimalMax: 150,
    description: 'Оценка депо и запасов железа в организме, ранняя диагностика скрытой анемии.',
  },
  {
    id: 'bio-hba1c',
    code: 'HBA1C',
    name: 'Гликированный гемоглобин (HbA1c)',
    category: 'GLUCOSE_METABOLISM',
    unit: '%',
    refMin: 4.0,
    refMax: 5.6,
    optimalMin: 4.5,
    optimalMax: 5.3,
    description: 'Средний уровень глюкозы в крови за последние 2-3 месяца.',
  },
  {
    id: 'bio-chol-ldl',
    code: 'CHOLESTEROL_LDL',
    name: 'Холестерин ЛПНП («Плохой»)',
    category: 'LIPIDS',
    unit: 'mmol/L',
    refMin: 1.8,
    refMax: 3.0,
    optimalMin: 1.8,
    optimalMax: 2.6,
    description: 'Атерогенная фракция холестерина, маркер риска образования сосудистых бляшек.',
  },
  {
    id: 'bio-chol-hdl',
    code: 'CHOLESTEROL_HDL',
    name: 'Холестерин ЛПВП («Хороший»)',
    category: 'LIPIDS',
    unit: 'mmol/L',
    refMin: 1.2,
    refMax: 2.5,
    optimalMin: 1.4,
    optimalMax: 2.2,
    description: 'Антиатерогенная фракция, защищает стенки артерий и снижает сердечно-сосудистые риски.',
  },
  {
    id: 'bio-triglycerides',
    code: 'TRIGLYCERIDES',
    name: 'Триглицериды',
    category: 'LIPIDS',
    unit: 'mmol/L',
    refMin: 0.5,
    refMax: 1.7,
    optimalMin: 0.7,
    optimalMax: 1.2,
    description: 'Форма нейтральных жиров в крови, отражает обмен веществ, диету и нагрузку на поджелудочную железу.',
  },
  {
    id: 'bio-tsh',
    code: 'TSH',
    name: 'ТТГ (Тиреотропный гормон)',
    category: 'HORMONES',
    unit: 'mIU/L',
    refMin: 0.4,
    refMax: 4.0,
    optimalMin: 1.0,
    optimalMax: 2.5,
    description: 'Главный регулятор функции, активности и здоровья щитовидной железы.',
  },
  {
    id: 'bio-alt',
    code: 'ALT',
    name: 'АЛТ (Аланинаминотрансфераза)',
    category: 'LIVER',
    unit: 'U/L',
    refMin: 0,
    refMax: 41,
    optimalMin: 10,
    optimalMax: 30,
    description: 'Печеночный фермент, маркер целостности и здоровья клеток печени.',
  },
  {
    id: 'bio-ast',
    code: 'AST',
    name: 'АСТ (Аспартатаминотрансфераза)',
    category: 'LIVER',
    unit: 'U/L',
    refMin: 0,
    refMax: 40,
    optimalMin: 10,
    optimalMax: 30,
    description: 'Фермент, отражающий состояние клеток печени и сердечной мышцы.',
  },
  {
    id: 'bio-bilirubin',
    code: 'BILIRUBIN_TOTAL',
    name: 'Общий билирубин',
    category: 'LIVER',
    unit: 'μmol/L',
    refMin: 5.0,
    refMax: 21.0,
    optimalMin: 7.0,
    optimalMax: 17.0,
    description: 'Оценка работы печени, желчевыводящих путей и распада эритроцитов.',
  },
  {
    id: 'bio-creatinine',
    code: 'CREATININE',
    name: 'Креатинин сыворотки',
    category: 'KIDNEY',
    unit: 'μmol/L',
    refMin: 62,
    refMax: 106,
    optimalMin: 70,
    optimalMax: 95,
    description: 'Ключевой показатель фильтрационной и выделительной функции почек.',
  },
  {
    id: 'bio-crp',
    code: 'CRP_HIGH_SENS',
    name: 'С-реактивный белок (СРБ)',
    category: 'OTHER',
    unit: 'mg/L',
    refMin: 0,
    refMax: 5.0,
    optimalMin: 0,
    optimalMax: 1.0,
    description: 'Высокочувствительный маркер скрытого системного воспаления и сосудистых рисков.',
  },
];
