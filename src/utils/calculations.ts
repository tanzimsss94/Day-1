import type {
  AppDataBackup,
  AttemptRecord,
  Habit,
  HabitCategory,
  RewardItem,
  TrophyDefinition,
  TrophyStatus,
} from '../types';

export const SECOND_MS = 1000;
export const MINUTE_MS = 60 * SECOND_MS;
export const HOUR_MS = 60 * MINUTE_MS;
export const DAY_MS = 24 * HOUR_MS;
export const WEEK_MS = 7 * DAY_MS;

export const DEFAULT_MINUTES_PER_DAY: Record<HabitCategory, number> = {
  smoking: 45,
  vaping: 35,
  alcohol: 90,
  junk_food: 30,
  sugar: 20,
  caffeine: 25,
  gambling: 90,
  social_media: 110,
  custom: 40,
};

export const TROPHY_DEFINITIONS: TrophyDefinition[] = [
  {
    id: 'comeback',
    daysRequired: 0,
    isComeback: true,
    titleEn: 'The Comeback',
    titleBn: 'নতুন প্রত্যাবর্তন',
    descEn: 'Started Day 1 again with courage and honesty.',
    descBn: 'সাহস ও সততার সাথে আবার প্রথম দিন শুরু করেছেন।',
    icon: 'sunrise',
  },
  {
    id: 'day-1',
    daysRequired: 1,
    titleEn: 'First 24 Hours',
    titleBn: 'প্রথম ২৪ ঘণ্টা',
    descEn: 'One full day clear since your latest start.',
    descBn: 'নতুন শুরুর পর পূর্ণ একটি দিন সম্পূর্ণ করেছেন।',
    icon: 'sprout',
  },
  {
    id: 'day-3',
    daysRequired: 3,
    titleEn: '72-Hour Turning Point',
    titleBn: '৭২ ঘণ্টার বাঁক',
    descEn: 'Three steady days moving past the sharpest waves.',
    descBn: 'তীব্র তাগিদ পেরিয়ে টানা তিন দিন স্থির থেকেছেন।',
    icon: 'flame',
  },
  {
    id: 'day-7',
    daysRequired: 7,
    titleEn: 'One Full Week',
    titleBn: 'এক পূর্ণ সপ্তাহ',
    descEn: 'Seven uninterrupted days of showing up for yourself.',
    descBn: 'টানা সাত দিন নিজের জন্য দৃঢ় থেকেছেন।',
    icon: 'shield',
  },
  {
    id: 'day-14',
    daysRequired: 14,
    titleEn: 'Two-Week Rhythm',
    titleBn: 'দুই সপ্তাহের ছন্দ',
    descEn: 'Fourteen days of new habits taking root.',
    descBn: 'নতুন অভ্যাসের সাথে টানা চৌদ্দ দিনের পথচলা।',
    icon: 'compass',
  },
  {
    id: 'day-30',
    daysRequired: 30,
    titleEn: '30-Day Horizon',
    titleBn: '৩০ দিনের দিগন্ত',
    descEn: 'A whole month reclaimed one day at a time.',
    descBn: 'একটি সম্পূর্ণ মাস নিজের নিয়ন্ত্রণে এনেছেন।',
    icon: 'award',
  },
  {
    id: 'day-60',
    daysRequired: 60,
    titleEn: '60-Day Clarity',
    titleBn: '৬০ দিনের স্বচ্ছতা',
    descEn: 'Two months of steady momentum and deeper calm.',
    descBn: 'দুই মাসের স্থির অগ্রগতি ও প্রশান্তি।',
    icon: 'gem',
  },
  {
    id: 'day-90',
    daysRequired: 90,
    titleEn: '90-Day Renewal',
    titleBn: '৯০ দিনের নবজন্ম',
    descEn: 'A full season of strength and self-respect.',
    descBn: 'পুরো একটি ঋতু ধরে আত্মসম্মান ও শক্তির প্রমাণ।',
    icon: 'crown',
  },
  {
    id: 'day-180',
    daysRequired: 180,
    titleEn: 'Half-Year Anchor',
    titleBn: 'অর্ধ-বর্ষের নোঙর',
    descEn: '180 days proving how resilient you truly are.',
    descBn: '১৮০ দিন ধরে আপনার অটল মানসিকতার প্রতিফলন।',
    icon: 'star',
  },
  {
    id: 'day-365',
    daysRequired: 365,
    titleEn: 'One Solar Year',
    titleBn: 'একটি পূর্ণ বছর',
    descEn: '365 days around the sun on your own terms.',
    descBn: 'নিজের শর্তে সূর্যের চারপাশে ৩৬৫ দিনের যাত্রা।',
    icon: 'trophy',
  },
];

export interface StreakBreakdown {
  elapsedMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  dayNumber: number; // 1-indexed ("Day 1" during first 24h)
  dayProgress: number; // 0..1 within current 24h cycle
  totalDaysFloat: number;
}

export function getStreakBreakdown(quitDateIso: string, nowMs: number = Date.now()): StreakBreakdown {
  const startMs = new Date(quitDateIso).getTime();
  const elapsedMs = Number.isFinite(startMs) ? Math.max(0, nowMs - startMs) : 0;

  const days = Math.floor(elapsedMs / DAY_MS);
  const remAfterDays = elapsedMs % DAY_MS;
  const hours = Math.floor(remAfterDays / HOUR_MS);
  const remAfterHours = remAfterDays % HOUR_MS;
  const minutes = Math.floor(remAfterHours / MINUTE_MS);
  const seconds = Math.floor((remAfterHours % MINUTE_MS) / SECOND_MS);

  return {
    elapsedMs,
    days,
    hours,
    minutes,
    seconds,
    dayNumber: days + 1,
    dayProgress: remAfterDays / DAY_MS,
    totalDaysFloat: elapsedMs / DAY_MS,
  };
}

export function calculateMoneySaved(habit: Habit, nowMs: number = Date.now()): number {
  const { elapsedMs } = getStreakBreakdown(habit.quitDate, nowMs);
  if (habit.weeklySpending <= 0) return 0;
  return (elapsedMs / WEEK_MS) * habit.weeklySpending;
}

export function calculateTotalMoneySavedAllAttempts(habit: Habit, nowMs: number = Date.now()): number {
  const current = calculateMoneySaved(habit, nowMs);
  const pastMs = habit.attempts.reduce((sum, a) => sum + Math.max(0, a.durationMs), 0);
  const pastSaved = habit.weeklySpending > 0 ? (pastMs / WEEK_MS) * habit.weeklySpending : 0;
  return current + pastSaved;
}

export function calculateTimeSavedMinutes(habit: Habit, nowMs: number = Date.now()): number {
  const { elapsedMs } = getStreakBreakdown(habit.quitDate, nowMs);
  const minsPerDay = habit.minutesSavedPerDay ?? DEFAULT_MINUTES_PER_DAY[habit.category] ?? 30;
  return (elapsedMs / DAY_MS) * minsPerDay;
}

export function formatDurationCompact(totalMinutes: number, lang: 'en' | 'bn' = 'en'): string {
  const rounded = Math.max(0, Math.floor(totalMinutes));
  const days = Math.floor(rounded / (24 * 60));
  const hours = Math.floor((rounded % (24 * 60)) / 60);
  const mins = rounded % 60;

  if (lang === 'bn') {
    if (days > 0) return `${days} দিন ${hours} ঘণ্টা`;
    if (hours > 0) return `${hours} ঘণ্টা ${mins} মি.`;
    return `${mins} মিনিট`;
  }
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

export function formatCurrency(amount: number, currency: string): string {
  const safe = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  if (safe >= 1000) {
    return `${currency}${safe.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  }
  return `${currency}${safe.toFixed(2)}`;
}

/**
 * Evaluates trophies strictly from the CURRENT streak since the last restart,
 * plus the special Comeback trophy when the user has restarted at least once.
 */
export function evaluateTrophies(habit: Habit, nowMs: number = Date.now()): TrophyStatus[] {
  const { totalDaysFloat, elapsedMs } = getStreakBreakdown(habit.quitDate, nowMs);
  const hasComeback = habit.attemptNumber > 1 || habit.attempts.length > 0;

  return TROPHY_DEFINITIONS.map((def) => {
    if (def.isComeback) {
      return {
        ...def,
        unlocked: hasComeback,
        progressPercent: hasComeback ? 100 : 0,
        remainingLabelEn: hasComeback ? 'Unlocked' : 'Awarded if you ever restart',
        remainingLabelBn: hasComeback ? 'অর্জিত' : 'পুনরায় শুরু করলে আনলক হবে',
      };
    }

    const unlocked = totalDaysFloat >= def.daysRequired;
    const progressPercent = Math.min(100, Math.max(0, (totalDaysFloat / def.daysRequired) * 100));
    const remainingMs = Math.max(0, def.daysRequired * DAY_MS - elapsedMs);
    const remainingDays = Math.ceil(remainingMs / DAY_MS);
    const remainingHours = Math.ceil(remainingMs / HOUR_MS);

    let remainingLabelEn = 'Unlocked';
    let remainingLabelBn = 'অর্জিত';
    if (!unlocked) {
      if (remainingMs < DAY_MS) {
        remainingLabelEn = `${remainingHours}h left`;
        remainingLabelBn = `${remainingHours} ঘণ্টা বাকি`;
      } else {
        remainingLabelEn = `${remainingDays}d left`;
        remainingLabelBn = `${remainingDays} দিন বাকি`;
      }
    }

    return {
      ...def,
      unlocked,
      progressPercent,
      remainingLabelEn,
      remainingLabelBn,
    };
  });
}

export function getNextMilestone(habit: Habit, nowMs: number = Date.now()): TrophyStatus | null {
  const statuses = evaluateTrophies(habit, nowMs).filter((t) => !t.isComeback);
  return statuses.find((t) => !t.unlocked) ?? null;
}

export function restartHabitAsDayOne(
  habit: Habit,
  note?: string,
  nowMs: number = Date.now()
): Habit {
  const endIso = new Date(nowMs).toISOString();
  const startMs = new Date(habit.quitDate).getTime();
  const durationMs = Number.isFinite(startMs) ? Math.max(0, nowMs - startMs) : 0;

  const closedAttempt: AttemptRecord = {
    id: `attempt-${habit.attemptNumber}-${nowMs}`,
    attemptNumber: habit.attemptNumber,
    startDate: habit.quitDate,
    endDate: endIso,
    durationMs,
    note: note?.trim() ? note.trim() : undefined,
  };

  return {
    ...habit,
    quitDate: endIso,
    attemptNumber: habit.attemptNumber + 1,
    attempts: [...habit.attempts, closedAttempt],
  };
}

export interface HabitStatsSummary {
  currentStreakDays: number;
  longestStreakDays: number;
  averageStreakDays: number;
  restartsCount: number;
  totalAttempts: number;
  moneySavedCurrent: number;
  moneySavedAllTime: number;
  timeSavedMinutes: number;
  level: number;
  xp: number;
  nextLevelXp: number;
}

export function calculateHabitStats(habit: Habit, nowMs: number = Date.now()): HabitStatsSummary {
  const current = getStreakBreakdown(habit.quitDate, nowMs);
  const currentDaysFloat = current.elapsedMs / DAY_MS;

  const pastDaysList = habit.attempts.map((a) => Math.max(0, a.durationMs) / DAY_MS);
  const allStreaks = [...pastDaysList, currentDaysFloat];

  const longestStreakDays = allStreaks.length > 0 ? Math.max(...allStreaks) : 0;
  const averageStreakDays =
    allStreaks.length > 0 ? allStreaks.reduce((sum, d) => sum + d, 0) / allStreaks.length : 0;

  const totalHoursAll = allStreaks.reduce((sum, d) => sum + d * 24, 0);
  const xp = Math.floor(totalHoursAll * 5) + habit.attempts.length * 15;
  const level = Math.max(1, Math.floor(Math.sqrt(xp / 60)) + 1);
  const nextLevelXp = Math.pow(level, 2) * 60;

  return {
    currentStreakDays: current.days,
    longestStreakDays: Math.floor(longestStreakDays),
    averageStreakDays: Number(averageStreakDays.toFixed(1)),
    restartsCount: habit.attempts.length,
    totalAttempts: habit.attempts.length + 1,
    moneySavedCurrent: calculateMoneySaved(habit, nowMs),
    moneySavedAllTime: calculateTotalMoneySavedAllAttempts(habit, nowMs),
    timeSavedMinutes: calculateTimeSavedMinutes(habit, nowMs),
    level,
    xp,
    nextLevelXp,
  };
}

export interface DayHeatmapCell {
  dateKey: string; // YYYY-MM-DD
  label: string;
  intensity: 0 | 1 | 2 | 3; // 0 = no data / restart day, 1 = partial, 2 = clean day, 3 = milestone/strong streak
  hadRestart: boolean;
  isClean: boolean;
}

function toLocalDateKey(ms: number): string {
  const d = new Date(ms);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function buildCalendarHeatmap(
  habit: Habit,
  daysCount: number = 84,
  nowMs: number = Date.now()
): DayHeatmapCell[] {
  const restartKeys = new Set<string>();
  const activeIntervals: Array<{ start: number; end: number }> = [];

  for (const attempt of habit.attempts) {
    const s = new Date(attempt.startDate).getTime();
    const e = new Date(attempt.endDate).getTime();
    if (Number.isFinite(s) && Number.isFinite(e)) {
      activeIntervals.push({ start: s, end: e });
      restartKeys.add(toLocalDateKey(e));
    }
  }

  const curStart = new Date(habit.quitDate).getTime();
  if (Number.isFinite(curStart)) {
    activeIntervals.push({ start: curStart, end: nowMs });
  }

  const today = new Date(nowMs);
  today.setHours(0, 0, 0, 0);
  const cells: DayHeatmapCell[] = [];

  for (let i = daysCount - 1; i >= 0; i--) {
    const dayStartMs = today.getTime() - i * DAY_MS;
    const dayEndMs = dayStartMs + DAY_MS;
    const key = toLocalDateKey(dayStartMs);
    const hadRestart = restartKeys.has(key);

    let coveredMs = 0;
    for (const iv of activeIntervals) {
      const overlapStart = Math.max(dayStartMs, iv.start);
      const overlapEnd = Math.min(dayEndMs, iv.end);
      if (overlapEnd > overlapStart) {
        coveredMs += overlapEnd - overlapStart;
      }
    }

    const isClean = coveredMs > 0 && !hadRestart;
    let intensity: 0 | 1 | 2 | 3 = 0;
    if (hadRestart) {
      intensity = 1;
    } else if (coveredMs >= HOUR_MS * 20) {
      intensity = 3;
    } else if (coveredMs >= HOUR_MS * 8) {
      intensity = 2;
    } else if (coveredMs > 0) {
      intensity = 1;
    }

    cells.push({
      dateKey: key,
      label: new Date(dayStartMs).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      intensity,
      hadRestart,
      isClean,
    });
  }

  return cells;
}

export interface ChartPoint {
  label: string;
  cleanHours: number;
  restarts: number;
}

export function buildWeeklyChart(habit: Habit, nowMs: number = Date.now()): ChartPoint[] {
  const cells = buildCalendarHeatmap(habit, 7, nowMs);
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return cells.map((cell) => {
    const [y, m, d] = cell.dateKey.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const dayStart = dt.getTime();
    const dayEnd = dayStart + DAY_MS;

    let coveredMs = 0;
    const intervals = [
      ...habit.attempts.map((a) => ({
        start: new Date(a.startDate).getTime(),
        end: new Date(a.endDate).getTime(),
      })),
      { start: new Date(habit.quitDate).getTime(), end: nowMs },
    ];

    for (const iv of intervals) {
      const s = Math.max(dayStart, iv.start);
      const e = Math.min(dayEnd, iv.end);
      if (e > s) coveredMs += e - s;
    }

    return {
      label: dayNames[dt.getDay()],
      cleanHours: Number(Math.min(24, coveredMs / HOUR_MS).toFixed(1)),
      restarts: cell.hadRestart ? 1 : 0,
    };
  });
}

export function buildMonthlyChart(habit: Habit, nowMs: number = Date.now()): ChartPoint[] {
  // 4 weekly buckets over last 28 days
  const points: ChartPoint[] = [];
  const today = new Date(nowMs);
  today.setHours(23, 59, 59, 999);
  const endAll = today.getTime();

  const intervals = [
    ...habit.attempts.map((a) => ({
      start: new Date(a.startDate).getTime(),
      end: new Date(a.endDate).getTime(),
    })),
    { start: new Date(habit.quitDate).getTime(), end: nowMs },
  ];

  for (let w = 3; w >= 0; w--) {
    const bucketEnd = endAll - w * 7 * DAY_MS;
    const bucketStart = bucketEnd - 7 * DAY_MS;

    let coveredMs = 0;
    for (const iv of intervals) {
      const s = Math.max(bucketStart, iv.start);
      const e = Math.min(bucketEnd, iv.end);
      if (e > s) coveredMs += e - s;
    }

    const restarts = habit.attempts.filter((a) => {
      const t = new Date(a.endDate).getTime();
      return t >= bucketStart && t < bucketEnd;
    }).length;

    points.push({
      label: `W${4 - w}`,
      cleanHours: Math.round(coveredMs / HOUR_MS),
      restarts,
    });
  }

  return points;
}

export interface TriggerInsight {
  keyword: string;
  count: number;
  notes: string[];
}

const TRIGGER_CLUSTERS: Array<{ key: string; patterns: RegExp }> = [
  { key: 'Stress & Overwhelm', patterns: /stress|anxious|anxiety|work|deadline|pressure|overwhelm|চাপ|উদ্বেগ/i },
  { key: 'Social & Peer Moments', patterns: /friend|party|social|dinner|bar|coworker|gathering|বন্ধু|আড্ডা/i },
  { key: 'Late Night & Fatigue', patterns: /night|tired|sleep|bored|late|midnight|রাত|ক্লান্ত|বিরক্ত/i },
  { key: 'Morning & Routine', patterns: /morning|coffee|break|habit|commute|সকাল|কফি/i },
  { key: 'Emotional Low', patterns: /sad|lonely|angry|frustrat|upset|দুঃখ|একা|রাগ/i },
];

export function extractTriggerInsights(habits: Habit[]): TriggerInsight[] {
  const allNotes = habits
    .flatMap((h) => h.attempts)
    .map((a) => a.note?.trim())
    .filter((n): n is string => Boolean(n && n.length > 0));

  const map = new Map<string, TriggerInsight>();

  for (const note of allNotes) {
    let matched = false;
    for (const cluster of TRIGGER_CLUSTERS) {
      if (cluster.patterns.test(note)) {
        const existing = map.get(cluster.key) ?? { keyword: cluster.key, count: 0, notes: [] };
        existing.count += 1;
        existing.notes.push(note);
        map.set(cluster.key, existing);
        matched = true;
      }
    }
    if (!matched) {
      const existing = map.get('Personal Moments') ?? { keyword: 'Personal Moments', count: 0, notes: [] };
      existing.count += 1;
      existing.notes.push(note);
      map.set('Personal Moments', existing);
    }
  }

  return Array.from(map.values()).sort((a, b) => b.count - a.count);
}

export const AUTO_REWARD_TIERS = [
  { id: 'auto-10', milestoneAmount: 10, titleEn: 'Artisan Coffee or Tea', titleBn: 'স্পেশাল কফি বা চা ট্রিট' },
  { id: 'auto-25', milestoneAmount: 25, titleEn: 'Good Book or Vinyl', titleBn: 'পছন্দের বই বা জার্নাল' },
  { id: 'auto-50', milestoneAmount: 50, titleEn: 'Relaxing Dinner Out', titleBn: 'নিজের পছন্দের ডিনার' },
  { id: 'auto-100', milestoneAmount: 100, titleEn: 'Wellness / Spa Session', titleBn: 'রিলাক্সিং স্পা বা ওয়েলনেস' },
  { id: 'auto-250', milestoneAmount: 250, titleEn: 'Weekend Nature Escape', titleBn: 'সাপ্তাহিক ছুটিতে ভ্রমণ' },
  { id: 'auto-500', milestoneAmount: 500, titleEn: 'Major Dream Upgrade', titleBn: 'বড় কোনো পছন্দের উপহার' },
];

export function syncAutoRewards(
  existingRewards: RewardItem[],
  currency: string
): RewardItem[] {
  const manualRewards = existingRewards.filter((r) => !r.isAuto);
  const existingAutoMap = new Map(
    existingRewards.filter((r) => r.isAuto).map((r) => [r.id, r])
  );

  const syncedAutos: RewardItem[] = AUTO_REWARD_TIERS.map((tier) => {
    const prev = existingAutoMap.get(tier.id);
    return {
      id: tier.id,
      title: tier.titleEn,
      titleBn: tier.titleBn,
      cost: tier.milestoneAmount,
      currency,
      isAuto: true,
      claimed: prev?.claimed ?? false,
      claimedAt: prev?.claimedAt,
      milestoneAmount: tier.milestoneAmount,
    };
  });

  return [...syncedAutos, ...manualRewards];
}

export function validateBackupPayload(raw: unknown): raw is AppDataBackup {
  if (!raw || typeof raw !== 'object') return false;
  const obj = raw as Record<string, unknown>;
  if (!Array.isArray(obj.habits) || obj.habits.length === 0) return false;
  for (const h of obj.habits) {
    if (!h || typeof h !== 'object') return false;
    const habit = h as Record<string, unknown>;
    if (typeof habit.id !== 'string' || typeof habit.name !== 'string' || typeof habit.quitDate !== 'string') {
      return false;
    }
  }
  return true;
}

export function fallbackHashString(input: string): string {
  // Deterministic SHA-256-like mixing for synchronous environments/tests
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `v1_${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}
