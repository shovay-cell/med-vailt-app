import { BiomarkerReading, BiomarkerDefinition, ClinicalCorrelationInsight } from '@/types';

export interface CorrelationAnalysisResult {
  overallStatus: {
    totalEvaluated: number;
    normalCount: number;
    outOfRangeCount: number;
    borderlineCount: number;
    healthScorePercentage: number;
  };
  insights: ClinicalCorrelationInsight[];
  recentChanges: {
    code: string;
    name: string;
    currentValue: number;
    previousValue: number;
    diff: number;
    unit: string;
    direction: 'UP' | 'DOWN' | 'STABLE';
    isImprovement: boolean;
  }[];
  disclaimer: string;
}

export function analyzeBiomarkerCorrelations(
  readings: BiomarkerReading[],
  biomarkers: BiomarkerDefinition[]
): CorrelationAnalysisResult {
  // Group readings by biomarker code, sorted by recordedDate ASC
  const readingsByCode: Record<string, BiomarkerReading[]> = {};
  for (const r of readings) {
    if (!readingsByCode[r.biomarkerCode]) {
      readingsByCode[r.biomarkerCode] = [];
    }
    readingsByCode[r.biomarkerCode].push(r);
  }

  for (const code in readingsByCode) {
    readingsByCode[code].sort(
      (a, b) => new Date(a.recordedDate).getTime() - new Date(b.recordedDate).getTime()
    );
  }

  // Get the latest reading for each biomarker
  const latestByCode: Record<string, BiomarkerReading> = {};
  for (const code in readingsByCode) {
    const list = readingsByCode[code];
    latestByCode[code] = list[list.length - 1];
  }

  let totalEvaluated = 0;
  let normalCount = 0;
  let outOfRangeCount = 0;
  let borderlineCount = 0;

  for (const code in latestByCode) {
    totalEvaluated++;
    const status = latestByCode[code].status;
    if (status === 'NORMAL') normalCount++;
    else if (status === 'OUT_OF_RANGE') outOfRangeCount++;
    else if (status === 'BORDERLINE') borderlineCount++;
  }

  const healthScorePercentage =
    totalEvaluated > 0
      ? Math.round(((normalCount + borderlineCount * 0.5) / totalEvaluated) * 100)
      : 100;

  // Calculate recent changes between the last 2 readings
  const recentChanges: CorrelationAnalysisResult['recentChanges'] = [];
  for (const code in readingsByCode) {
    const list = readingsByCode[code];
    if (list.length >= 2) {
      const curr = list[list.length - 1];
      const prev = list[list.length - 2];
      const diff = parseFloat((curr.value - prev.value).toFixed(2));
      const bioDef = biomarkers.find((b) => b.code === code);
      const name = bioDef ? bioDef.name : code;

      if (Math.abs(diff) > 0.01) {
        // Improvement logic
        let isImprovement = false;
        if (curr.status === 'NORMAL' && prev.status !== 'NORMAL') {
          isImprovement = true;
        } else if (code === 'FERRITIN' || code === 'VIT_D3' || code === 'CHOLESTEROL_HDL') {
          isImprovement = diff > 0;
        } else if (code === 'GLUCOSE_FASTING' || code === 'CHOLESTEROL_LDL' || code === 'CRP_HIGH_SENS') {
          isImprovement = diff < 0;
        }

        recentChanges.push({
          code,
          name,
          currentValue: curr.value,
          previousValue: prev.value,
          diff,
          unit: curr.unit,
          direction: diff > 0 ? 'UP' : 'DOWN',
          isImprovement,
        });
      }
    }
  }

  const insights: ClinicalCorrelationInsight[] = [];

  // =========================================================================
  // 1. АНЕМИЯ И ОБМЕН ЖЕЛЕЗА (Ферритин + Гемоглобин + Железо)
  // =========================================================================
  const ferritin = latestByCode['FERRITIN'];
  const hemoglobin = latestByCode['HEMOGLOBIN'];
  const iron = latestByCode['IRON_SERUM'];

  if (ferritin && ferritin.value < 30) {
    if (hemoglobin && hemoglobin.value < 120) {
      insights.push({
        id: 'corr-anemia-manifest',
        title: 'Выраженный дефицит железа (Железодефицитная анемия)',
        category: 'ANEMIA',
        severity: 'ALERT',
        summary: `Низкий уровень ферритина (${ferritin.value} ${ferritin.unit}) в сочетании со сниженным гемоглобином (${hemoglobin.value} ${hemoglobin.unit}) указывает на железодефицитную анемию.`,
        recommendation: 'Рекомендуется очная консультация терапевта или гематолога для подбора терапевтической дозы препаратов железа и выявления причины дефицита.',
        linkedBiomarkerCodes: ['FERRITIN', 'HEMOGLOBIN'],
      });
    } else {
      insights.push({
        id: 'corr-anemia-latent',
        title: 'Скрытый (латентный) железодефицит',
        category: 'ANEMIA',
        severity: 'WARNING',
        summary: `Гемоглобин в пределах нормы, однако ферритин (${ferritin.value} ${ferritin.unit}) снижен ниже оптимального уровня (30-50 нг/мл). Депо железа истощено.`,
        recommendation: 'Возможны быстрая утомляемость, ломкость волос и ногтей. Обсудите с врачом профилактический курс железа или хелатных форм.',
        linkedBiomarkerCodes: ['FERRITIN'],
      });
    }
  } else if (ferritin && ferritin.value >= 50 && ferritin.status === 'NORMAL') {
    insights.push({
      id: 'corr-iron-optimal',
      title: 'Оптимальное депо железа в организме',
      category: 'ANEMIA',
      severity: 'INFO',
      summary: `Ферритин (${ferritin.value} ${ferritin.unit}) находится в здоровом оптимальном диапазоне. Запасы железа достаточны для кроветворения.`,
      recommendation: 'Продолжайте сбалансированное питание. Контрольный анализ рекомендован через 6-12 месяцев.',
      linkedBiomarkerCodes: ['FERRITIN'],
    });
  }

  // =========================================================================
  // 2. ЛИПИДНЫЙ ПРОФИЛЬ & КАРДИОРИСК (ЛПНП + ЛПВП + Триглицериды + Общий холестерин)
  // =========================================================================
  const ldl = latestByCode['CHOLESTEROL_LDL'];
  const hdl = latestByCode['CHOLESTEROL_HDL'];
  const trig = latestByCode['TRIGLYCERIDES'];
  const cholTotal = latestByCode['CHOLESTEROL_TOTAL'];

  if (ldl && ldl.value > 3.0) {
    if (trig && trig.value > 1.7) {
      insights.push({
        id: 'corr-lipid-high-risk',
        title: 'Комбинированная дислипидемия (Повышенный кардиориск)',
        category: 'LIPIDS',
        severity: 'ALERT',
        summary: `Одновременное повышение атерогенного холестерина ЛПНП (${ldl.value} ${ldl.unit}) и триглицеридов (${trig.value} ${trig.unit}) увеличивает риск сосудистых изменений.`,
        recommendation: 'Рекомендуется средиземноморская диета, снижение быстрых углеводов и консультация кардиолога для оценки индекса атерогенности.',
        linkedBiomarkerCodes: ['CHOLESTEROL_LDL', 'TRIGLYCERIDES'],
      });
    } else {
      insights.push({
        id: 'corr-ldl-elevated',
        title: 'Повышение холестерина низкой плотности (ЛПНП)',
        category: 'LIPIDS',
        severity: 'WARNING',
        summary: `ЛПНП (${ldl.value} ${ldl.unit}) превышает целевые значения. Это основной маркер формирования холестериновых бляшек в артериях.`,
        recommendation: 'Рекомендуется контроль насыщенных жиров в рационе, регулярные аэробные нагрузки (150 мин/нед) и повторный контроль через 3 месяца.',
        linkedBiomarkerCodes: ['CHOLESTEROL_LDL'],
      });
    }
  } else if (ldl && ldl.value <= 2.6 && hdl && hdl.value >= 1.4) {
    insights.push({
      id: 'corr-lipid-healthy',
      title: 'Здоровый баланс липидного профиля',
      category: 'LIPIDS',
      severity: 'INFO',
      summary: `Оптимальный уровень «хорошего» холестерина ЛПВП (${hdl.value} ${hdl.unit}) эффективно защищает сосудистую стенку. «Плохой» холестерин ЛПНП в целевой зоне.`,
      recommendation: 'Сердечно-сосудистый липидный профиль в отличной форме. Поддерживайте привычный образ жизни.',
      linkedBiomarkerCodes: ['CHOLESTEROL_LDL', 'CHOLESTEROL_HDL'],
    });
  }

  // =========================================================================
  // 3. УГЛЕВОДНЫЙ ОБМЕН & ДИАБЕТ (Глюкоза + HbA1c)
  // =========================================================================
  const glucose = latestByCode['GLUCOSE_FASTING'];
  const hba1c = latestByCode['HBA1C'];

  if (glucose && glucose.value > 5.8) {
    if (hba1c && hba1c.value > 5.6) {
      insights.push({
        id: 'corr-glucose-hba1c-high',
        title: 'Стойкое нарушение углеводного обмена (Риск предиабета)',
        category: 'GLUCOSE',
        severity: 'ALERT',
        summary: `Повышение глюкозы натощак (${glucose.value} ${glucose.unit}) подтверждается повышенным гликированным гемоглобином (${hba1c.value} ${hba1c.unit}), отражающим средний сахар за 3 месяца.`,
        recommendation: 'Необходима очная консультация эндокринолога, тест толерантности к глюкозе и ограничение легкоусвояемых сахаров.',
        linkedBiomarkerCodes: ['GLUCOSE_FASTING', 'HBA1C'],
      });
    } else {
      insights.push({
        id: 'corr-glucose-isolated',
        title: 'Повышение глюкозы натощак',
        category: 'GLUCOSE',
        severity: 'WARNING',
        summary: `Глюкоза (${glucose.value} ${glucose.unit}) выше нормального диапазона. Может быть вызвано стрессом перед забором крови или погрешностью голодания.`,
        recommendation: 'Рекомендуется сдать анализ на гликированный гемоглобин (HbA1c) для подтверждения среднего уровня гликемии.',
        linkedBiomarkerCodes: ['GLUCOSE_FASTING'],
      });
    }
  } else if (glucose && glucose.status === 'NORMAL') {
    insights.push({
      id: 'corr-glucose-normal',
      title: 'Углеводный обмен и гликемия в норме',
      category: 'GLUCOSE',
      severity: 'INFO',
      summary: `Глюкоза натощак (${glucose.value} ${glucose.unit}) находится в стабильном безопасном коридоре.`,
      recommendation: 'Поджелудочная железа и чувствительность к инсулину функционируют адекватно.',
      linkedBiomarkerCodes: ['GLUCOSE_FASTING'],
    });
  }

  // =========================================================================
  // 4. ЩИТОВИДНАЯ ЖЕЛЕЗА (ТТГ + Т4 свободный)
  // =========================================================================
  const tsh = latestByCode['TSH'];
  const ft4 = latestByCode['FT4'];

  if (tsh && tsh.value > 4.0) {
    insights.push({
      id: 'corr-tsh-high',
      title: 'Повышение уровня ТТГ (Признак гипотиреоза)',
      category: 'THYROID',
      severity: 'WARNING',
      summary: `ТТГ (${tsh.value} ${tsh.unit}) выше референса. Это указывает на сниженную функциональную активность щитовидной железы.`,
      recommendation: 'Рекомендуется сдать анализ на антитела к ТПО (АТ-ТПО), сделать УЗИ щитовидной железы и проконсультироваться с эндокринологом.',
      linkedBiomarkerCodes: ['TSH'],
    });
  } else if (tsh && tsh.value < 0.4) {
    insights.push({
      id: 'corr-tsh-low',
      title: 'Снижение уровня ТТГ (Признак гипертиреоза)',
      category: 'THYROID',
      severity: 'WARNING',
      summary: `ТТГ (${tsh.value} ${tsh.unit}) ниже нормы. Возможна избыточная выработка тиреоидных гормонов.`,
      recommendation: 'Рекомендуется контроль свободного Т3 и Т4 и консультация эндокринолога.',
      linkedBiomarkerCodes: ['TSH'],
    });
  }

  // =========================================================================
  // 5. ВИТАМИН D3 & ИММУНИТЕТ
  // =========================================================================
  const vitD = latestByCode['VIT_D3'];
  if (vitD) {
    if (vitD.value < 30) {
      insights.push({
        id: 'corr-vit-d-deficiency',
        title: 'Недостаточность / Дефицит Витамина D3',
        category: 'INFLAMMATION',
        severity: vitD.value < 20 ? 'ALERT' : 'WARNING',
        summary: `Уровень 25-OH Витамина D3 (${vitD.value} ${vitD.unit}) ниже физиологической нормы (норма от 30 до 100 нг/мл).`,
        recommendation: 'Дефицит витамина D снижает иммунный ответ, усвоение кальция и тонус мышц. Обсудите с врачом терапевтическую дозировку колекальциферола.',
        linkedBiomarkerCodes: ['VIT_D3'],
      });
    } else if (vitD.value >= 40 && vitD.value <= 80) {
      insights.push({
        id: 'corr-vit-d-optimal',
        title: 'Оптимальный уровень Витамина D3',
        category: 'INFLAMMATION',
        severity: 'INFO',
        summary: `Концентрация 25-OH Витамина D3 (${vitD.value} ${vitD.unit}) находится в целевом коридоре максимальной пользы для иммунитета и костей.`,
        recommendation: 'Принимайте поддерживающую дозу (1000–2000 МЕ в сутки) для сохранения достигнутого уровня.',
        linkedBiomarkerCodes: ['VIT_D3'],
      });
    }
  }

  // =========================================================================
  // 6. ПЕЧЕНЬ & ВОСПАЛЕНИЕ (АЛТ + АСТ + Билирубин + СРБ)
  // =========================================================================
  const alt = latestByCode['ALT'];
  const ast = latestByCode['AST'];
  const bili = latestByCode['BILIRUBIN_TOTAL'];
  const crp = latestByCode['CRP_HIGH_SENS'];

  if ((alt && alt.value > 41) || (ast && ast.value > 40)) {
    insights.push({
      id: 'corr-liver-enzymes-high',
      title: 'Повышение печеночных ферментов (Цитолиз)',
      category: 'LIVER',
      severity: 'WARNING',
      summary: `Ферменты печени (АЛТ: ${alt?.value ?? '—'}, АСТ: ${ast?.value ?? '—'}) превышают верхнюю границу нормы.`,
      recommendation: 'Рекомендуется исключить токсическую нагрузку на печень (алкоголь, тяжелые медикаменты), выполнить УЗИ ОБП и сдать печеночные пробы.',
      linkedBiomarkerCodes: ['ALT', 'AST'],
    });
  }

  if (crp && crp.value > 5.0) {
    insights.push({
      id: 'corr-crp-high',
      title: 'Маркер системного воспаления (Повышен СРБ)',
      category: 'INFLAMMATION',
      severity: 'ALERT',
      summary: `С-реактивный белок (${crp.value} ${crp.unit}) указывает на наличие активного воспалительного или инфекционного процесса в организме.`,
      recommendation: 'Рекомендуется консультация терапевта для поиска очага воспаления (ЛОР, зубы, суставы, скрытая инфекция).',
      linkedBiomarkerCodes: ['CRP_HIGH_SENS'],
    });
  }

  return {
    overallStatus: {
      totalEvaluated,
      normalCount,
      outOfRangeCount,
      borderlineCount,
      healthScorePercentage,
    },
    insights,
    recentChanges,
    disclaimer: '⚠️ Автоматический анализ не является медицинским диагнозом и носит исключительно информационный характер. Окончательную интерпретацию анализов выполняет лечащий врач.',
  };
}
