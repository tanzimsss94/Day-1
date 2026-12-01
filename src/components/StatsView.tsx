import { useState } from 'react';
import { BarChart3, Calendar, History, Lock, Sparkles, Trophy } from 'lucide-react';
import type { Habit, Language } from '../types';
import { getText } from '../data/i18n';
import {
  DAY_MS,
  buildCalendarHeatmap,
  buildMonthlyChart,
  buildWeeklyChart,
  calculateHabitStats,
  evaluateTrophies,
  extractTriggerInsights,
  formatCurrency,
  formatDurationCompact,
} from '../utils/calculations';
import { HabitIcon, TrophyIcon } from './CategoryIcon';

interface StatsViewProps {
  habits: Habit[];
  activeHabit: Habit | null;
  nowMs: number;
  lang: Language;
  onSelectHabit: (id: string) => void;
}

export function StatsView({
  habits,
  activeHabit,
  nowMs,
  lang,
  onSelectHabit,
}: StatsViewProps) {
  const t = getText(lang);
  const [chartMode, setChartMode] = useState<'weekly' | 'monthly'>('weekly');

  if (!activeHabit) {
    return (
      <div className="glass-strong rounded-3xl p-8 text-center">
        <p className="text-sm text-[var(--text-muted)]">
          {lang === 'bn' ? 'পরিসংখ্যান দেখতে একটি অভ্যাস যোগ করুন।' : 'Add a habit to view recovery statistics.'}
        </p>
      </div>
    );
  }

  const stats = calculateHabitStats(activeHabit, nowMs);
  const trophies = evaluateTrophies(activeHabit, nowMs);
  const heatmap = buildCalendarHeatmap(activeHabit, 84, nowMs);
  const chartData =
    chartMode === 'weekly' ? buildWeeklyChart(activeHabit, nowMs) : buildMonthlyChart(activeHabit, nowMs);
  const maxChartVal = Math.max(1, ...chartData.map((d) => d.cleanHours));
  const triggerInsights = extractTriggerInsights(habits);

  return (
    <div className="space-y-5">
      {/* Header + Habit Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="font-display text-2xl font-bold">{t.stats.title}</h1>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {habits.map((h) => (
            <button
              key={h.id}
              type="button"
              onClick={() => onSelectHabit(h.id)}
              className={`min-h-[44px] px-3.5 rounded-2xl text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 ${
                h.id === activeHabit.id
                  ? 'accent-gradient text-white'
                  : 'glass-card text-[var(--text-secondary)]'
              }`}
            >
              <HabitIcon name={h.icon} className="w-4 h-4" />
              <span>{h.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="glass-card rounded-2xl p-4">
          <p className="text-xs text-[var(--text-muted)]">{t.stats.currentStreak}</p>
          <p className="mt-1 font-mono-num text-2xl font-bold">
            {stats.currentStreakDays}
            <span className="text-xs font-normal text-[var(--text-muted)] ml-1">{t.home.daysShort}</span>
          </p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <p className="text-xs text-[var(--text-muted)]">{t.stats.longestStreak}</p>
          <p className="mt-1 font-mono-num text-2xl font-bold">
            {stats.longestStreakDays}
            <span className="text-xs font-normal text-[var(--text-muted)] ml-1">{t.home.daysShort}</span>
          </p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <p className="text-xs text-[var(--text-muted)]">{t.stats.averageStreak}</p>
          <p className="mt-1 font-mono-num text-2xl font-bold">
            {stats.averageStreakDays}
            <span className="text-xs font-normal text-[var(--text-muted)] ml-1">{t.home.daysShort}</span>
          </p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <p className="text-xs text-[var(--text-muted)]">{t.stats.restarts}</p>
          <p className="mt-1 font-mono-num text-2xl font-bold">{stats.restartsCount}</p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <p className="text-xs text-[var(--text-muted)]">{t.stats.totalMoney}</p>
          <p className="mt-1 font-mono-num text-xl font-bold">
            {formatCurrency(stats.moneySavedAllTime, activeHabit.currency)}
          </p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <p className="text-xs text-[var(--text-muted)]">{t.stats.totalTime}</p>
          <p className="mt-1 font-mono-num text-xl font-bold">
            {formatDurationCompact(stats.timeSavedMinutes, lang)}
          </p>
        </div>
      </div>

      {/* Charts + Heatmap */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Weekly / Monthly Bar Chart */}
        <section className="lg:col-span-6 glass-strong rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-5">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[var(--accent-solid)]" />
              <h2 className="font-display font-bold text-base">{t.stats.chartTitle}</h2>
            </div>

            <div className="flex items-center gap-1 p-1 rounded-xl glass-card">
              <button
                type="button"
                onClick={() => setChartMode('weekly')}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors ${
                  chartMode === 'weekly' ? 'accent-gradient text-white' : 'text-[var(--text-muted)]'
                }`}
              >
                {t.stats.weekly}
              </button>
              <button
                type="button"
                onClick={() => setChartMode('monthly')}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors ${
                  chartMode === 'monthly' ? 'accent-gradient text-white' : 'text-[var(--text-muted)]'
                }`}
              >
                {t.stats.monthly}
              </button>
            </div>
          </div>

          <div className="h-44 flex items-end gap-2.5 pt-4">
            {chartData.map((pt) => {
              const pct = Math.max(6, Math.round((pt.cleanHours / maxChartVal) * 100));
              return (
                <div key={pt.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
                    {pt.cleanHours}h
                  </span>
                  <div className="w-full max-w-[38px] h-28 rounded-xl bg-slate-500/15 flex items-end overflow-hidden">
                    <div
                      className="w-full rounded-xl accent-gradient transition-all duration-500"
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-[var(--text-secondary)]">{pt.label}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* 12-Week Calendar Heatmap */}
        <section className="lg:col-span-6 glass-strong rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[var(--accent-solid)]" />
              <h2 className="font-display font-bold text-base">{t.stats.heatmapTitle}</h2>
            </div>
            <span className="text-xs text-[var(--text-muted)]">84 {t.home.days}</span>
          </div>

          <div className="grid grid-cols-12 gap-1.5">
            {heatmap.map((cell) => {
              let cls = 'bg-slate-500/15';
              if (cell.hadRestart) {
                cls = 'bg-amber-400/70';
              } else if (cell.intensity === 3) {
                cls = 'accent-gradient';
              } else if (cell.intensity === 2) {
                cls = 'bg-emerald-400/60';
              } else if (cell.intensity === 1) {
                cls = 'bg-emerald-400/30';
              }
              return (
                <div
                  key={cell.dateKey}
                  title={`${cell.label}${cell.hadRestart ? ' (Day 1 Again)' : cell.isClean ? ' (Clean)' : ''}`}
                  className={`aspect-square rounded-md ${cls} transition-transform hover:scale-110`}
                />
              );
            })}
          </div>

          <div className="mt-4 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-slate-500/20 inline-block" />
                {lang === 'bn' ? 'পূর্ববর্তী' : 'Before start'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-amber-400/70 inline-block" />
                {lang === 'bn' ? 'পুনঃসূচনা' : 'Day 1 Again'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm accent-gradient inline-block" />
                {lang === 'bn' ? 'সম্পূর্ণ দিন' : 'Clean day'}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Trophies Section */}
      <section className="glass-strong rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            <h2 className="font-display font-bold text-lg">{t.stats.trophiesTitle}</h2>
          </div>
          <p className="text-xs text-[var(--text-muted)]">{t.stats.trophiesNote}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {trophies.map((tr) => (
            <div
              key={tr.id}
              className={`rounded-2xl p-4 transition-all ${
                tr.unlocked ? 'glass-card ring-1 ring-amber-400/35' : 'glass-card opacity-75'
              }`}
            >
              <div className="flex items-center justify-between">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    tr.unlocked ? 'accent-gradient text-white' : 'bg-slate-500/15 text-[var(--text-muted)]'
                  }`}
                >
                  {tr.unlocked ? <TrophyIcon name={tr.icon} className="w-5 h-5" /> : <Lock className="w-4 h-4" />}
                </div>
                <span className="font-mono-num text-[11px] font-semibold text-[var(--text-muted)]">
                  {tr.unlocked
                    ? t.stats.unlocked
                    : lang === 'bn'
                    ? tr.remainingLabelBn
                    : tr.remainingLabelEn}
                </span>
              </div>

              <h3 className="mt-3 font-display font-bold text-sm">
                {lang === 'bn' ? tr.titleBn : tr.titleEn}
              </h3>
              <p className="mt-1 text-xs text-[var(--text-muted)] leading-snug">
                {lang === 'bn' ? tr.descBn : tr.descEn}
              </p>

              {!tr.unlocked && !tr.isComeback && (
                <div className="mt-3 h-1.5 rounded-full bg-slate-500/20 overflow-hidden">
                  <div
                    className="h-full rounded-full accent-gradient"
                    style={{ width: `${Math.max(4, tr.progressPercent)}%` }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Trigger Insights & Attempt History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-5 glass-strong rounded-3xl p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-[var(--accent-solid)]" />
            <h2 className="font-display font-bold text-base">{t.stats.triggersTitle}</h2>
          </div>

          {triggerInsights.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">{t.stats.noTriggers}</p>
          ) : (
            <div className="space-y-3">
              {triggerInsights.map((ins) => (
                <div key={ins.keyword} className="glass-card rounded-2xl p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm">{ins.keyword}</span>
                    <span className="font-mono-num text-xs text-[var(--text-muted)]">
                      {ins.count}×
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    “{ins.notes[ins.notes.length - 1]}”
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-7 glass-strong rounded-3xl p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-4">
            <History className="w-5 h-5 text-[var(--accent-solid)]" />
            <h2 className="font-display font-bold text-base">{t.stats.historyTitle}</h2>
          </div>

          <div className="space-y-2.5">
            <div className="glass-card rounded-2xl p-4 flex items-center justify-between">
              <div>
                <p className="font-semibold text-sm">
                  {t.home.attempt} #{activeHabit.attemptNumber} ·{' '}
                  {lang === 'bn' ? 'চলমান' : 'Active now'}
                </p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  {new Date(activeHabit.quitDate).toLocaleDateString()}
                </p>
              </div>
              <span className="font-mono-num text-sm font-bold text-emerald-400">
                {t.home.dayLabel} {stats.currentStreakDays + 1}
              </span>
            </div>

            {activeHabit.attempts.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] pt-1">{t.stats.noHistory}</p>
            ) : (
              [...activeHabit.attempts].reverse().map((att) => {
                const days = Math.floor(att.durationMs / DAY_MS);
                const hrs = Math.floor((att.durationMs % DAY_MS) / (1000 * 60 * 60));
                return (
                  <div key={att.id} className="glass-card rounded-2xl p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm">
                        {t.home.attempt} #{att.attemptNumber}
                      </span>
                      <span className="font-mono-num text-xs font-semibold text-[var(--text-secondary)]">
                        {days}d {hrs}h
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      {new Date(att.startDate).toLocaleDateString()} —{' '}
                      {new Date(att.endDate).toLocaleDateString()}
                    </p>
                    {att.note && (
                      <p className="mt-2 text-xs text-[var(--text-secondary)] italic">
                        “{att.note}”
                      </p>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
