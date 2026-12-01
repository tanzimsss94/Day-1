import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DAY_MS,
  HOUR_MS,
  WEEK_MS,
  buildCalendarHeatmap,
  buildWeeklyChart,
  calculateHabitStats,
  calculateMoneySaved,
  calculateTimeSavedMinutes,
  evaluateTrophies,
  extractTriggerInsights,
  fallbackHashString,
  getNextMilestone,
  getStreakBreakdown,
  restartHabitAsDayOne,
  syncAutoRewards,
  validateBackupPayload,
} from './calculations';
import type { Habit } from '../types';

function makeHabit(overrides: Partial<Habit> = {}): Habit {
  const now = Date.UTC(2026, 11, 1, 12, 0, 0);
  return {
    id: 'h1',
    name: 'Morning Vaping',
    icon: 'wind',
    category: 'vaping',
    quitDate: new Date(now - 5 * DAY_MS - 3 * HOUR_MS).toISOString(),
    weeklySpending: 35,
    currency: '$',
    attemptNumber: 1,
    attempts: [],
    createdAt: new Date(now - 10 * DAY_MS).toISOString(),
    ...overrides,
  };
}

test('getStreakBreakdown computes Day N and exact D/H/M/S breakdown', () => {
  const now = Date.UTC(2026, 11, 1, 12, 0, 0);
  const justStarted = new Date(now - 2 * HOUR_MS - 15 * 60 * 1000 - 30 * 1000).toISOString();
  const s1 = getStreakBreakdown(justStarted, now);
  assert.equal(s1.days, 0);
  assert.equal(s1.dayNumber, 1);
  assert.equal(s1.hours, 2);
  assert.equal(s1.minutes, 15);
  assert.equal(s1.seconds, 30);

  const fiveDaysAgo = new Date(now - 5 * DAY_MS).toISOString();
  const s2 = getStreakBreakdown(fiveDaysAgo, now);
  assert.equal(s2.days, 5);
  assert.equal(s2.dayNumber, 6);
});

test('money saved and time saved scale linearly from weeklySpending and elapsed time', () => {
  const now = Date.UTC(2026, 11, 1, 12, 0, 0);
  const habit = makeHabit({
    quitDate: new Date(now - WEEK_MS).toISOString(),
    weeklySpending: 42,
    minutesSavedPerDay: 30,
  });

  assert.equal(Math.round(calculateMoneySaved(habit, now)), 42);
  assert.equal(Math.round(calculateTimeSavedMinutes(habit, now)), 210);
});

test('trophies unlock ONLY based on current streak since last restart, plus Comeback trophy', () => {
  const now = Date.UTC(2026, 11, 1, 12, 0, 0);
  // Habit currently at 10 days
  const habit = makeHabit({
    quitDate: new Date(now - 10 * DAY_MS).toISOString(),
    attemptNumber: 1,
    attempts: [],
  });

  const beforeRestart = evaluateTrophies(habit, now);
  const byId = Object.fromEntries(beforeRestart.map((t) => [t.id, t]));
  assert.equal(byId['comeback'].unlocked, false);
  assert.equal(byId['day-1'].unlocked, true);
  assert.equal(byId['day-3'].unlocked, true);
  assert.equal(byId['day-7'].unlocked, true);
  assert.equal(byId['day-14'].unlocked, false);
  assert.equal(getNextMilestone(habit, now)?.id, 'day-14');

  // Now user restarts ("Day 1 Again")
  const restarted = restartHabitAsDayOne(habit, 'Evening work stress', now);
  assert.equal(restarted.attemptNumber, 2);
  assert.equal(restarted.attempts.length, 1);
  assert.equal(restarted.attempts[0].note, 'Evening work stress');

  // 1 hour after restart: all day trophies must lock again, Comeback unlocks
  const afterRestart = evaluateTrophies(restarted, now + HOUR_MS);
  const byIdAfter = Object.fromEntries(afterRestart.map((t) => [t.id, t]));
  assert.equal(byIdAfter['comeback'].unlocked, true);
  assert.equal(byIdAfter['day-1'].unlocked, false);
  assert.equal(byIdAfter['day-3'].unlocked, false);
  assert.equal(byIdAfter['day-7'].unlocked, false);
  assert.equal(getNextMilestone(restarted, now + HOUR_MS)?.id, 'day-1');
});

test('calculateHabitStats computes longest, average, restarts, and level/XP accurately', () => {
  const now = Date.UTC(2026, 11, 1, 12, 0, 0);
  const habit = makeHabit({
    quitDate: new Date(now - 4 * DAY_MS).toISOString(),
    attemptNumber: 3,
    attempts: [
      {
        id: 'a1',
        attemptNumber: 1,
        startDate: new Date(now - 20 * DAY_MS).toISOString(),
        endDate: new Date(now - 10 * DAY_MS).toISOString(),
        durationMs: 10 * DAY_MS,
        note: 'Stress at work',
      },
      {
        id: 'a2',
        attemptNumber: 2,
        startDate: new Date(now - 9 * DAY_MS).toISOString(),
        endDate: new Date(now - 5 * DAY_MS).toISOString(),
        durationMs: 4 * DAY_MS,
        note: 'Late night boredom',
      },
    ],
  });

  const stats = calculateHabitStats(habit, now);
  assert.equal(stats.currentStreakDays, 4);
  assert.equal(stats.longestStreakDays, 10);
  assert.equal(stats.averageStreakDays, 6);
  assert.equal(stats.restartsCount, 2);
  assert.equal(stats.totalAttempts, 3);
  assert.ok(stats.level >= 2);
});

test('heatmap, weekly chart, and trigger insights aggregate attempts properly', () => {
  const now = Date.UTC(2026, 11, 1, 12, 0, 0);
  const habit = makeHabit({
    quitDate: new Date(now - 3 * DAY_MS).toISOString(),
    attemptNumber: 2,
    attempts: [
      {
        id: 'a1',
        attemptNumber: 1,
        startDate: new Date(now - 12 * DAY_MS).toISOString(),
        endDate: new Date(now - 4 * DAY_MS).toISOString(),
        durationMs: 8 * DAY_MS,
        note: 'Big work deadline stress',
      },
    ],
  });

  const heatmap = buildCalendarHeatmap(habit, 30, now);
  assert.equal(heatmap.length, 30);
  assert.ok(heatmap.some((c) => c.hadRestart));

  const chart = buildWeeklyChart(habit, now);
  assert.equal(chart.length, 7);

  const insights = extractTriggerInsights([habit]);
  assert.equal(insights.length, 1);
  assert.equal(insights[0].keyword, 'Stress & Overwhelm');
  assert.equal(insights[0].count, 1);
});

test('syncAutoRewards preserves claimed manual and auto rewards, and backup validation catches invalid data', () => {
  const synced = syncAutoRewards(
    [
      { id: 'auto-10', title: 'Old', cost: 10, currency: '$', isAuto: true, claimed: true },
      { id: 'custom-1', title: 'New Shoes', cost: 120, currency: '$', isAuto: false, claimed: false },
    ],
    '$'
  );
  const auto10 = synced.find((r) => r.id === 'auto-10');
  const custom1 = synced.find((r) => r.id === 'custom-1');
  assert.equal(auto10?.claimed, true);
  assert.equal(custom1?.title, 'New Shoes');

  assert.equal(validateBackupPayload(null), false);
  assert.equal(validateBackupPayload({ habits: [] }), false);
  assert.equal(validateBackupPayload({ habits: [makeHabit()] }), true);
  assert.notEqual(fallbackHashString('1234'), '1234');
});
