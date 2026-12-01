import type { AppSettings, Habit, MotivationReason, RewardItem, WidgetConfig } from '../types';
import { DAY_MS, HOUR_MS, syncAutoRewards } from '../utils/calculations';

export function createSeedData(nowMs: number = Date.now()): {
  habits: Habit[];
  activeHabitId: string;
  rewards: RewardItem[];
  reasons: MotivationReason[];
  widgets: WidgetConfig[];
  settings: AppSettings;
} {
  const habit1: Habit = {
    id: 'habit-vaping',
    name: 'Nicotine Vaping',
    icon: 'wind',
    category: 'vaping',
    quitDate: new Date(nowMs - 6 * DAY_MS - 5 * HOUR_MS).toISOString(),
    weeklySpending: 35,
    currency: '$',
    minutesSavedPerDay: 40,
    goalDays: 30,
    attemptNumber: 2,
    attempts: [
      {
        id: 'attempt-seed-1',
        attemptNumber: 1,
        startDate: new Date(nowMs - 19 * DAY_MS).toISOString(),
        endDate: new Date(nowMs - 6 * DAY_MS - 6 * HOUR_MS).toISOString(),
        durationMs: 12 * DAY_MS + 18 * HOUR_MS,
        note: 'Late evening work deadline stress',
      },
    ],
    createdAt: new Date(nowMs - 19 * DAY_MS).toISOString(),
  };

  const habit2: Habit = {
    id: 'habit-sugar',
    name: 'Late-Night Sugar & Soda',
    icon: 'candy-off',
    category: 'sugar',
    quitDate: new Date(nowMs - 16 * DAY_MS - 2 * HOUR_MS).toISOString(),
    weeklySpending: 24,
    currency: '$',
    minutesSavedPerDay: 25,
    goalDays: 60,
    attemptNumber: 1,
    attempts: [],
    createdAt: new Date(nowMs - 16 * DAY_MS - 2 * HOUR_MS).toISOString(),
  };

  const reasons: MotivationReason[] = [
    {
      id: 'reason-1',
      text: 'Wake up with clear breathing and calm energy instead of morning fog.',
      pinned: true,
      order: 0,
      createdAt: new Date(nowMs - 19 * DAY_MS).toISOString(),
    },
    {
      id: 'reason-2',
      text: 'Put my weekly savings toward a quiet weekend mountain trip.',
      pinned: false,
      order: 1,
      createdAt: new Date(nowMs - 15 * DAY_MS).toISOString(),
    },
    {
      id: 'reason-3',
      text: 'Show myself that an imperfect attempt still moves me forward.',
      pinned: false,
      order: 2,
      createdAt: new Date(nowMs - 6 * DAY_MS).toISOString(),
    },
  ];

  const rewards = syncAutoRewards(
    [
      {
        id: 'auto-10',
        title: 'Artisan Coffee or Tea',
        titleBn: 'স্পেশাল কফি বা চা ট্রিট',
        cost: 10,
        currency: '$',
        isAuto: true,
        claimed: true,
        claimedAt: new Date(nowMs - 3 * DAY_MS).toISOString(),
        milestoneAmount: 10,
      },
      {
        id: 'manual-headphones',
        title: 'Running Cap & Bottle',
        cost: 45,
        currency: '$',
        isAuto: false,
        claimed: false,
      },
    ],
    '$'
  );

  const widgets: WidgetConfig[] = [
    {
      id: 'w-home-1',
      type: 'streak-ring',
      size: '2x2',
      habitId: habit1.id,
      accent: 'aurora',
      bgStyle: 'glass',
    },
    {
      id: 'w-home-2',
      type: 'coin-stack',
      size: '2x2',
      habitId: habit1.id,
      accent: 'emerald',
      bgStyle: 'gradient',
    },
    {
      id: 'w-home-3',
      type: 'motivation-card',
      size: '4x2',
      habitId: habit1.id,
      accent: 'aurora',
      bgStyle: 'glass',
    },
    {
      id: 'w-home-4',
      type: 'weekly-chart',
      size: '4x2',
      habitId: habit1.id,
      accent: 'midnight',
      bgStyle: 'solid',
    },
  ];

  const settings: AppSettings = {
    theme: 'dark',
    accent: 'aurora',
    language: 'en',
    onboardingCompleted: false,
    reminders: {
      enabled: true,
      dailyCheckInTime: '20:30',
      milestoneAlerts: true,
      encouragementMessages: true,
    },
    security: {
      pinHash: null,
      recoveryCodeHash: null,
    },
  };

  return {
    habits: [habit1, habit2],
    activeHabitId: habit1.id,
    rewards,
    reasons,
    widgets,
    settings,
  };
}
