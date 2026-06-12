import { Phase } from '../constants/theme';

export interface CycleConfig {
  lastPeriodDate: string; // ISO date string YYYY-MM-DD
  averagePeriodLength: number;
  averageCycleLength: number;
}

export interface DayPrediction {
  date: string;
  cycleDay: number;
  phase: Phase;
  isPeriodDay: boolean;
  isOvulationDay: boolean;
}

export interface PhasePrediction {
  phase: Phase;
  cycleDay: number;
  phaseDay: number;
  phaseTotalDays: number;
  daysUntilNextPhase: number;
  nextPhase: Phase;
  phaseProgress: number;
  daysUntilNextPeriod: number;
  nextPeriodDate: string;
  ovulationDate: string;
}

function parseDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function toIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function daysBetween(a: Date, b: Date): number {
  const ms = b.getTime() - a.getTime();
  return Math.round(ms / (1000 * 60 * 60 * 24));
}

export function getOvulationDay(cycleLength: number): number {
  return Math.max(cycleLength - 14, 10);
}

export function getPhaseForCycleDay(
  cycleDay: number,
  periodLength: number,
  cycleLength: number
): Phase {
  const ovulationDay = getOvulationDay(cycleLength);
  if (cycleDay <= periodLength) return 'menstrual';
  if (cycleDay < ovulationDay) return 'follicular';
  if (cycleDay === ovulationDay) return 'ovulation';
  return 'luteal';
}

export function getCycleDay(config: CycleConfig, targetDate: Date = new Date()): number {
  const lastPeriod = parseDate(config.lastPeriodDate);
  const daysSince = daysBetween(lastPeriod, targetDate);
  if (daysSince < 0) return 1;
  const day = (daysSince % config.averageCycleLength) + 1;
  return day;
}

export function predictPhase(
  config: CycleConfig,
  targetDate: Date = new Date()
): PhasePrediction {
  const cycleDay = getCycleDay(config, targetDate);
  const phase = getPhaseForCycleDay(
    cycleDay,
    config.averagePeriodLength,
    config.averageCycleLength
  );
  const ovulationDay = getOvulationDay(config.averageCycleLength);
  const periodLength = config.averagePeriodLength;
  const cycleLength = config.averageCycleLength;

  let phaseDay: number;
  let phaseTotalDays: number;
  let nextPhase: Phase;

  switch (phase) {
    case 'menstrual':
      phaseDay = cycleDay;
      phaseTotalDays = periodLength;
      nextPhase = 'follicular';
      break;
    case 'follicular':
      phaseDay = cycleDay - periodLength;
      phaseTotalDays = ovulationDay - periodLength - 1;
      nextPhase = 'ovulation';
      break;
    case 'ovulation':
      phaseDay = 1;
      phaseTotalDays = 1;
      nextPhase = 'luteal';
      break;
    case 'luteal':
      phaseDay = cycleDay - ovulationDay;
      phaseTotalDays = cycleLength - ovulationDay;
      nextPhase = 'menstrual';
      break;
  }

  const daysUntilNextPhase = Math.max(phaseTotalDays - phaseDay, 0);
  const daysUntilNextPeriod = cycleLength - cycleDay;
  const lastPeriod = parseDate(config.lastPeriodDate);
  const daysSince = daysBetween(lastPeriod, targetDate);
  const cyclesPassed = Math.floor(daysSince / cycleLength);
  const nextPeriod = addDays(lastPeriod, (cyclesPassed + 1) * cycleLength);
  const ovulationDate = addDays(
    parseDate(config.lastPeriodDate),
    ovulationDay - 1 + Math.floor(daysSince / cycleLength) * cycleLength
  );

  return {
    phase,
    cycleDay,
    phaseDay,
    phaseTotalDays,
    daysUntilNextPhase,
    nextPhase,
    phaseProgress: phaseTotalDays > 0 ? phaseDay / phaseTotalDays : 1,
    daysUntilNextPeriod: daysUntilNextPeriod === 0 ? cycleLength : daysUntilNextPeriod,
    nextPeriodDate: toIso(nextPeriod),
    ovulationDate: toIso(ovulationDate),
  };
}

export function generateCycleMap(
  config: CycleConfig,
  startDate: Date,
  numDays: number
): DayPrediction[] {
  const result: DayPrediction[] = [];
  const ovulationDay = getOvulationDay(config.averageCycleLength);

  for (let i = 0; i < numDays; i++) {
    const date = addDays(startDate, i);
    const cycleDay = getCycleDay(config, date);
    const phase = getPhaseForCycleDay(
      cycleDay,
      config.averagePeriodLength,
      config.averageCycleLength
    );
    result.push({
      date: toIso(date),
      cycleDay,
      phase,
      isPeriodDay: cycleDay <= config.averagePeriodLength,
      isOvulationDay: cycleDay === ovulationDay,
    });
  }
  return result;
}

export function generateMonthPredictions(
  config: CycleConfig,
  year: number,
  month: number
): Map<number, DayPrediction> {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const start = new Date(year, month, 1);
  const predictions = generateCycleMap(config, start, daysInMonth);
  const map = new Map<number, DayPrediction>();
  predictions.forEach((p, i) => map.set(i + 1, p));
  return map;
}
