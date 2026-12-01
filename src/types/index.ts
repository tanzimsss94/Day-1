export type HabitCategory =
  | 'smoking'
  | 'alcohol'
  | 'vaping'
  | 'junk_food'
  | 'sugar'
  | 'caffeine'
  | 'gambling'
  | 'social_media'
  | 'custom';

export type ThemeMode = 'dark' | 'light' | 'amoled';

export type AccentPalette =
  | 'aurora'
  | 'midnight'
  | 'sunset'
  | 'emerald'
  | 'rosegold'
  | 'neonpurple';

export type Language = 'en' | 'bn';

export interface AttemptRecord {
  id: string;
  attemptNumber: number;
  startDate: string; // ISO string
  endDate: string; // ISO string
  durationMs: number;
  note?: string;
}

export interface Habit {
  id: string;
  name: string;
  icon: string; // lucide icon key or emoji symbol
  category: HabitCategory;
  quitDate: string; // ISO string of current attempt start
  weeklySpending: number;
  currency: string; // e.g., '$', '৳', '€', '£'
  minutesSavedPerDay?: number;
  goalDays?: number;
  attemptNumber: number;
  attempts: AttemptRecord[];
  createdAt: string;
}

export interface RewardItem {
  id: string;
  title: string;
  titleBn?: string;
  cost: number;
  currency: string;
  isAuto: boolean;
  claimed: boolean;
  claimedAt?: string;
  milestoneAmount?: number;
}

export interface MotivationReason {
  id: string;
  text: string;
  pinned: boolean;
  order: number;
  createdAt: string;
}

export interface TrophyDefinition {
  id: string;
  daysRequired: number; // 0 for special comeback trophy
  isComeback?: boolean;
  titleEn: string;
  titleBn: string;
  descEn: string;
  descBn: string;
  icon: string;
}

export interface TrophyStatus extends TrophyDefinition {
  unlocked: boolean;
  progressPercent: number;
  remainingLabelEn: string;
  remainingLabelBn: string;
}

export type WidgetType =
  | 'streak-ring'
  | 'flip-clock'
  | 'coin-stack'
  | 'hourglass'
  | 'next-trophy'
  | 'daily-quote'
  | 'motivation-card'
  | 'craving-sos'
  | 'mini-heatmap'
  | 'weekly-chart'
  | 'multi-habit'
  | 'level-xp'
  | 'goal-countdown';

export type WidgetSize = '2x2' | '4x2' | '4x4';
export type WidgetBgStyle = 'glass' | 'gradient' | 'solid' | 'minimal';

export interface WidgetConfig {
  id: string;
  type: WidgetType;
  size: WidgetSize;
  habitId: string;
  accent: AccentPalette;
  bgStyle: WidgetBgStyle;
}

export interface ReminderSettings {
  enabled: boolean;
  dailyCheckInTime: string; // "20:00"
  milestoneAlerts: boolean;
  encouragementMessages: boolean;
  lastTriggeredDate?: string;
}

export interface SecuritySettings {
  pinHash: string | null;
  recoveryCodeHash: string | null;
}

export interface AppSettings {
  theme: ThemeMode;
  accent: AccentPalette;
  language: Language;
  onboardingCompleted: boolean;
  reminders: ReminderSettings;
  security: SecuritySettings;
}

export interface AppDataBackup {
  version: number;
  exportedAt: string;
  habits: Habit[];
  activeHabitId: string;
  rewards: RewardItem[];
  reasons: MotivationReason[];
  widgets: WidgetConfig[];
  settings: Omit<AppSettings, 'security'>;
}
