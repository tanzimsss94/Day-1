import {
  Award,
  Clock,
  Coins,
  Hourglass,
  Pin,
  Quote,
  Target,
  Wind,
} from 'lucide-react';
import type {
  AccentPalette,
  Habit,
  Language,
  MotivationReason,
  WidgetBgStyle,
  WidgetConfig,
} from '../types';
import { getDailyQuote } from '../data/quotes';
import {
  buildCalendarHeatmap,
  buildWeeklyChart,
  calculateHabitStats,
  calculateMoneySaved,
  calculateTimeSavedMinutes,
  formatCurrency,
  formatDurationCompact,
  getNextMilestone,
  getStreakBreakdown,
} from '../utils/calculations';
import { HabitIcon, TrophyIcon } from './CategoryIcon';

interface WidgetRendererProps {
  config: WidgetConfig;
  habits: Habit[];
  reasons: MotivationReason[];
  nowMs: number;
  lang: Language;
  onTriggerSOS?: () => void;
}

const ACCENT_VARS: Record<AccentPalette, { from: string; via: string; to: string; solid: string }> = {
  aurora: { from: '#06b6d4', via: '#6366f1', to: '#10b981', solid: '#0ea5e9' },
  midnight: { from: '#2563eb', via: '#3b82f6', to: '#38bdf8', solid: '#3b82f6' },
  sunset: { from: '#f97316', via: '#fb7185', to: '#f59e0b', solid: '#f97316' },
  emerald: { from: '#10b981', via: '#059669', to: '#34d399', solid: '#10b981' },
  rosegold: { from: '#e11d48', via: '#f472b6', to: '#fbbf24', solid: '#ec4899' },
  neonpurple: { from: '#8b5cf6', via: '#c026d3', to: '#6366f1', solid: '#a855f7' },
};

function getSurfaceStyle(bgStyle: WidgetBgStyle, accent: AccentPalette): React.CSSProperties {
  const pal = ACCENT_VARS[accent];
  if (bgStyle === 'gradient') {
    return {
      backgroundImage: `linear-gradient(135deg, ${pal.from}, ${pal.via}, ${pal.to})`,
      color: '#ffffff',
      border: '1px solid rgba(255,255,255,0.28)',
      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.35), 0 12px 26px -10px rgba(0,0,0,0.4)',
    };
  }
  if (bgStyle === 'solid') {
    return {
      backgroundColor: '#111827',
      color: '#f8fafc',
      border: `1px solid ${pal.solid}55`,
      boxShadow: '0 10px 24px -10px rgba(0,0,0,0.45)',
    };
  }
  if (bgStyle === 'minimal') {
    return {
      backgroundColor: 'rgba(255,255,255,0.92)',
      color: '#0f172a',
      border: '1px solid rgba(15,23,42,0.1)',
      boxShadow: '0 8px 20px -10px rgba(15,23,42,0.2)',
    };
  }
  // glass
  return {
    background: 'rgba(255, 255, 255, 0.14)',
    backdropFilter: 'blur(20px) saturate(160%)',
    WebkitBackdropFilter: 'blur(20px) saturate(160%)',
    color: '#ffffff',
    border: '1px solid rgba(255, 255, 255, 0.24)',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.28), 0 12px 28px -12px rgba(0,0,0,0.45)',
  };
}

export function WidgetRenderer({
  config,
  habits,
  reasons,
  nowMs,
  lang,
  onTriggerSOS,
}: WidgetRendererProps) {
  const habit = habits.find((h) => h.id === config.habitId) ?? habits[0];
  const pal = ACCENT_VARS[config.accent];
  const isLight = config.bgStyle === 'minimal';
  const mutedCls = isLight ? 'text-slate-500' : 'text-white/75';
  const subtleBg = isLight ? 'bg-slate-900/10' : 'bg-white/15';

  const sizeCls =
    config.size === '2x2'
      ? 'col-span-2 aspect-square p-3'
      : config.size === '4x2'
      ? 'col-span-4 min-h-[132px] p-4'
      : 'col-span-4 min-h-[244px] p-5';

  if (!habit) {
    return (
      <div
        style={getSurfaceStyle(config.bgStyle, config.accent)}
        className={`${sizeCls} rounded-3xl flex items-center justify-center text-xs`}
      >
        Add a habit to preview
      </div>
    );
  }

  const breakdown = getStreakBreakdown(habit.quitDate, nowMs);
  const stats = calculateHabitStats(habit, nowMs);
  const moneySaved = calculateMoneySaved(habit, nowMs);
  const timeMins = calculateTimeSavedMinutes(habit, nowMs);
  const nextMilestone = getNextMilestone(habit, nowMs);
  const quote = getDailyQuote(new Date(nowMs));
  const pinnedReason =
    reasons.find((r) => r.pinned) ?? [...reasons].sort((a, b) => a.order - b.order)[0];

  const renderInner = () => {
    switch (config.type) {
      case 'streak-ring': {
        const pct = Math.max(8, Math.round(breakdown.dayProgress * 100));
        const r = config.size === '2x2' ? 25 : 38;
        const c = 2 * Math.PI * r;
        const offset = c * (1 - pct / 100);
        return (
          <div className="h-full flex flex-col justify-between">
            <div className="flex items-center justify-between gap-1.5">
              <span className={`text-[10px] font-semibold truncate ${mutedCls}`}>{habit.name}</span>
              <HabitIcon name={habit.icon} className="w-3.5 h-3.5 shrink-0" />
            </div>
            <div className={`flex items-center ${config.size === '2x2' ? 'justify-center my-auto' : 'gap-4 my-auto'}`}>
              <div className="relative flex items-center justify-center">
                <svg width={r * 2 + 12} height={r * 2 + 12} className="-rotate-90">
                  <circle
                    cx={r + 6}
                    cy={r + 6}
                    r={r}
                    fill="none"
                    stroke="currentColor"
                    strokeOpacity={0.18}
                    strokeWidth={6}
                  />
                  <circle
                    cx={r + 6}
                    cy={r + 6}
                    r={r}
                    fill="none"
                    stroke={config.bgStyle === 'gradient' ? '#ffffff' : pal.solid}
                    strokeWidth={6}
                    strokeLinecap="round"
                    strokeDasharray={c}
                    strokeDashoffset={offset}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-display font-bold text-lg leading-none tabular-nums">
                    {breakdown.dayNumber}
                  </span>
                  <span className={`text-[9px] uppercase ${mutedCls}`}>Day</span>
                </div>
              </div>
              {config.size !== '2x2' && (
                <div>
                  <p className="font-display font-bold text-xl">
                    {lang === 'bn' ? `দিন ${breakdown.dayNumber}` : `Day ${breakdown.dayNumber}`}
                  </p>
                  <p className={`font-mono-num text-xs ${mutedCls}`}>
                    {String(breakdown.hours).padStart(2, '0')}h : {String(breakdown.minutes).padStart(2, '0')}m
                  </p>
                  <p className={`text-[11px] mt-1 ${mutedCls}`}>
                    Attempt #{habit.attemptNumber}
                  </p>
                </div>
              )}
            </div>
            {config.size === '4x4' && (
              <div className={`rounded-2xl ${subtleBg} p-3 flex items-center justify-between text-xs`}>
                <span>{formatCurrency(moneySaved, habit.currency)} saved</span>
                <span>Best: {stats.longestStreakDays}d</span>
              </div>
            )}
          </div>
        );
      }

      case 'flip-clock': {
        const digits = String(breakdown.dayNumber).padStart(2, '0');
        return (
          <div className="h-full flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className={`text-[11px] font-semibold truncate ${mutedCls}`}>{habit.name}</span>
              <span className={`text-[10px] font-mono-num ${mutedCls}`}>#{habit.attemptNumber}</span>
            </div>
            <div className="my-auto flex items-center justify-center gap-2">
              {digits.split('').map((ch, i) => (
                <div
                  key={i}
                  className={`relative w-12 h-14 rounded-xl ${subtleBg} flex items-center justify-center font-mono-num text-3xl font-bold shadow-inner overflow-hidden`}
                >
                  <span>{ch}</span>
                  <span className="absolute inset-x-0 top-1/2 h-[1px] bg-black/25" />
                </div>
              ))}
            </div>
            <p className={`text-center text-[11px] font-medium ${mutedCls}`}>
              {lang === 'bn' ? 'দিন চলমান' : 'Days Moving Forward'}
            </p>
          </div>
        );
      }

      case 'coin-stack': {
        return (
          <div className="h-full flex flex-col justify-between">
            <div className="flex items-center justify-between gap-1">
              <span className={`text-[10px] font-semibold whitespace-nowrap truncate ${mutedCls}`}>
                {lang === 'bn' ? 'সঞ্চিত অর্থ' : 'Money Saved'}
              </span>
              <Coins className="w-3.5 h-3.5 shrink-0" />
            </div>
            <div className="my-auto">
              <p
                className={`font-mono-num font-bold tracking-tight truncate ${
                  config.size === '2x2' ? 'text-[15px]' : 'text-2xl sm:text-3xl'
                }`}
              >
                {formatCurrency(moneySaved, habit.currency)}
              </p>
              <div className="mt-1.5 flex items-end gap-1 h-3.5" aria-hidden="true">
                {[40, 65, 85, 100, 75].map((h, i) => (
                  <span
                    key={i}
                    className="flex-1 rounded-t-sm"
                    style={{
                      height: `${h}%`,
                      backgroundColor: config.bgStyle === 'gradient' ? 'rgba(255,255,255,0.65)' : pal.solid,
                    }}
                  />
                ))}
              </div>
            </div>
            <p className={`text-[10px] truncate ${mutedCls}`}>
              {habit.currency}{habit.weeklySpending}/wk · {habit.name}
            </p>
          </div>
        );
      }

      case 'hourglass': {
        return (
          <div className="h-full flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className={`text-[11px] font-semibold ${mutedCls}`}>
                {lang === 'bn' ? 'বাঁচানো সময়' : 'Time Reclaimed'}
              </span>
              <Hourglass className="w-4 h-4" />
            </div>
            <div className="my-auto">
              <p className="font-mono-num text-2xl font-bold">
                {formatDurationCompact(timeMins, lang)}
              </p>
              <p className={`text-[11px] mt-1 ${mutedCls}`}>
                {lang === 'bn' ? 'আপনার নিজের জন্য ফিরে পাওয়া' : 'Returned to your life'}
              </p>
            </div>
            <div className={`text-[10px] font-mono-num ${mutedCls} flex items-center gap-1`}>
              <Clock className="w-3 h-3" />
              <span>{habit.name}</span>
            </div>
          </div>
        );
      }

      case 'next-trophy': {
        const pct = nextMilestone ? Math.round(nextMilestone.progressPercent) : 100;
        return (
          <div className="h-full flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <span className={`text-[11px] font-semibold ${mutedCls}`}>
                {lang === 'bn' ? 'পরবর্তী ট্রফি' : 'Next Trophy'}
              </span>
              {nextMilestone && <TrophyIcon name={nextMilestone.icon} className="w-4 h-4" />}
            </div>
            <div className="my-auto">
              <p className="font-display font-bold text-sm sm:text-base truncate">
                {nextMilestone
                  ? lang === 'bn'
                    ? nextMilestone.titleBn
                    : nextMilestone.titleEn
                  : 'All Milestones Unlocked'}
              </p>
              <div className={`mt-2 h-2 rounded-full ${subtleBg} overflow-hidden`}>
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.max(6, pct)}%`,
                    backgroundColor: config.bgStyle === 'gradient' ? '#ffffff' : pal.solid,
                  }}
                />
              </div>
            </div>
            <div className={`flex items-center justify-between text-[11px] font-mono-num ${mutedCls}`}>
              <span>{pct}%</span>
              <span>
                {nextMilestone
                  ? lang === 'bn'
                    ? nextMilestone.remainingLabelBn
                    : nextMilestone.remainingLabelEn
                  : '365d+'}
              </span>
            </div>
          </div>
        );
      }

      case 'daily-quote': {
        const txt = lang === 'bn' ? quote.bn : quote.en;
        return (
          <div className="h-full flex flex-col justify-between">
            <div className="flex items-center gap-1.5">
              <Quote className="w-3.5 h-3.5" />
              <span className={`text-[11px] font-semibold ${mutedCls}`}>Day 1 Again</span>
            </div>
            <p className={`my-auto font-medium leading-snug ${config.size === '2x2' ? 'text-[11px] line-clamp-4' : 'text-xs sm:text-sm'}`}>
              “{txt}”
            </p>
            <span className={`text-[10px] ${mutedCls}`}>Daily Reflection</span>
          </div>
        );
      }

      case 'motivation-card': {
        return (
          <div className="h-full flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className={`text-[11px] font-semibold ${mutedCls}`}>
                {lang === 'bn' ? 'আমার মূল কারণ' : 'Anchor Reason'}
              </span>
              <Pin className="w-3.5 h-3.5" />
            </div>
            <p className={`my-auto font-medium leading-snug ${config.size === '2x2' ? 'text-xs line-clamp-4' : 'text-sm'}`}>
              {pinnedReason ? pinnedReason.text : 'Choose your reason in the Rewards tab.'}
            </p>
            <span className={`text-[10px] ${mutedCls}`}>{habit.name}</span>
          </div>
        );
      }

      case 'craving-sos': {
        return (
          <div className="h-full flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold">Craving SOS</span>
              <Wind className="w-4 h-4" />
            </div>
            <p className={`text-xs ${mutedCls} my-auto`}>
              {lang === 'bn' ? '১০ মিনিট শান্ত শ্বাস-প্রশ্বাস' : '10-min breathing & urge wave'}
            </p>
            <button
              type="button"
              onClick={onTriggerSOS}
              className="w-full min-h-[34px] rounded-xl text-xs font-semibold text-white"
              style={{ backgroundColor: pal.solid }}
            >
              {lang === 'bn' ? 'এখনই শুরু করুন' : 'Open Calm SOS'}
            </button>
          </div>
        );
      }

      case 'mini-heatmap': {
        const cells = buildCalendarHeatmap(habit, 28, nowMs);
        return (
          <div className="h-full flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className={`text-[11px] font-semibold ${mutedCls}`}>28-Day Map</span>
              <span className={`text-[10px] font-mono-num ${mutedCls}`}>{habit.name}</span>
            </div>
            <div className="grid grid-cols-7 gap-1 my-auto">
              {cells.map((c) => (
                <div
                  key={c.dateKey}
                  className="aspect-square rounded-[4px]"
                  style={{
                    backgroundColor: c.hadRestart
                      ? '#fbbf24'
                      : c.intensity > 0
                      ? config.bgStyle === 'gradient'
                        ? 'rgba(255,255,255,0.85)'
                        : pal.solid
                      : isLight
                      ? 'rgba(15,23,42,0.12)'
                      : 'rgba(255,255,255,0.14)',
                    opacity: c.intensity === 1 ? 0.5 : c.intensity === 2 ? 0.78 : 1,
                  }}
                />
              ))}
            </div>
            <span className={`text-[10px] ${mutedCls}`}>Day {breakdown.dayNumber}</span>
          </div>
        );
      }

      case 'weekly-chart': {
        const pts = buildWeeklyChart(habit, nowMs);
        const max = Math.max(1, ...pts.map((p) => p.cleanHours));
        return (
          <div className="h-full flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className={`text-[11px] font-semibold ${mutedCls}`}>Weekly Rhythm</span>
              <span className={`text-[10px] truncate max-w-[100px] ${mutedCls}`}>{habit.name}</span>
            </div>
            <div className="h-16 flex items-end gap-1.5 my-auto">
              {pts.map((pt, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                  <div className={`w-full rounded-t-md ${subtleBg} h-12 flex items-end overflow-hidden`}>
                    <div
                      className="w-full rounded-t-md"
                      style={{
                        height: `${Math.max(10, Math.round((pt.cleanHours / max) * 100))}%`,
                        backgroundColor: config.bgStyle === 'gradient' ? '#ffffff' : pal.solid,
                      }}
                    />
                  </div>
                  <span className={`text-[9px] ${mutedCls}`}>{pt.label[0]}</span>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'multi-habit': {
        return (
          <div className="h-full flex flex-col justify-between">
            <span className={`text-[11px] font-semibold ${mutedCls}`}>
              {lang === 'bn' ? 'সকল অভ্যাস' : 'All Habits'}
            </span>
            <div className="space-y-1.5 my-auto">
              {habits.slice(0, config.size === '4x4' ? 4 : 2).map((h) => {
                const d = getStreakBreakdown(h.quitDate, nowMs).dayNumber;
                return (
                  <div key={h.id} className={`rounded-xl ${subtleBg} px-2.5 py-1.5 flex items-center justify-between text-xs`}>
                    <span className="truncate font-medium">{h.name}</span>
                    <span className="font-mono-num font-bold shrink-0 ml-2">Day {d}</span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      }

      case 'level-xp': {
        const xpPct = Math.min(100, Math.round((stats.xp / stats.nextLevelXp) * 100));
        return (
          <div className="h-full flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className={`text-[11px] font-semibold ${mutedCls}`}>Resilience Rank</span>
              <Award className="w-4 h-4" />
            </div>
            <div className="my-auto">
              <p className="font-display text-2xl font-bold">Level {stats.level}</p>
              <div className={`mt-2 h-2 rounded-full ${subtleBg} overflow-hidden`}>
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.max(8, xpPct)}%`,
                    backgroundColor: config.bgStyle === 'gradient' ? '#ffffff' : pal.solid,
                  }}
                />
              </div>
            </div>
            <span className={`font-mono-num text-[10px] ${mutedCls}`}>
              {stats.xp} / {stats.nextLevelXp} XP
            </span>
          </div>
        );
      }

      case 'goal-countdown': {
        const goal = habit.goalDays ?? 30;
        const left = Math.max(0, goal - breakdown.days);
        return (
          <div className="h-full flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className={`text-[11px] font-semibold ${mutedCls}`}>Goal Horizon</span>
              <Target className="w-4 h-4" />
            </div>
            <div className="my-auto">
              <p className="font-mono-num text-2xl font-bold">
                {left === 0 ? 'Reached!' : `${left}d left`}
              </p>
              <p className={`text-[11px] mt-0.5 ${mutedCls}`}>
                Target: {goal} days · {habit.name}
              </p>
            </div>
            <span className={`text-[10px] font-mono-num ${mutedCls}`}>
              {Math.min(100, Math.round((breakdown.days / goal) * 100))}% complete
            </span>
          </div>
        );
      }
    }
  };

  return (
    <div
      style={getSurfaceStyle(config.bgStyle, config.accent)}
      className={`${sizeCls} rounded-3xl transition-all overflow-hidden relative`}
    >
      {renderInner()}
    </div>
  );
}
