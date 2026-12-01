import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  Clock,
  Coins,
  Edit3,
  HeartHandshake,
  Pin,
  Plus,
  Quote,
  RefreshCw,
  Share2,
  Trophy,
  Wind,
} from 'lucide-react';
import type { Habit, Language, MotivationReason } from '../types';
import { getText } from '../data/i18n';
import { getDailyQuote } from '../data/quotes';
import {
  calculateHabitStats,
  calculateMoneySaved,
  calculateTimeSavedMinutes,
  formatCurrency,
  formatDurationCompact,
  getNextMilestone,
  getStreakBreakdown,
} from '../utils/calculations';
import { HabitIcon, TrophyIcon } from './CategoryIcon';
import { HabitRing } from './HabitRing';

interface HomeViewProps {
  habits: Habit[];
  activeHabit: Habit | null;
  reasons: MotivationReason[];
  nowMs: number;
  lang: Language;
  onSelectHabit: (id: string) => void;
  onOpenAddHabit: () => void;
  onOpenEditHabit: (habit: Habit) => void;
  onOpenRestart: () => void;
  onOpenSOS: () => void;
  onGoToMotivation: () => void;
  onGoToStats: () => void;
  onOpenSupport: () => void;
}

export function HomeView({
  habits,
  activeHabit,
  reasons,
  nowMs,
  lang,
  onSelectHabit,
  onOpenAddHabit,
  onOpenEditHabit,
  onOpenRestart,
  onOpenSOS,
  onGoToMotivation,
  onGoToStats,
  onOpenSupport,
}: HomeViewProps) {
  const t = getText(lang);
  const [copied, setCopied] = useState(false);
  const quote = getDailyQuote(new Date(nowMs));
  const quoteText = lang === 'bn' ? quote.bn : quote.en;

  const pinnedReason =
    reasons.find((r) => r.pinned) ?? [...reasons].sort((a, b) => a.order - b.order)[0] ?? null;

  const handleShareQuote = async () => {
    const shareBody = `"${quoteText}" — Day 1 Again (${t.tagline})`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Day 1 Again', text: shareBody });
        return;
      }
    } catch {
      // fall through to clipboard
    }
    try {
      await navigator.clipboard.writeText(shareBody);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!activeHabit) {
    return (
      <div className="py-12">
        <div className="glass-strong rounded-3xl p-8 text-center max-w-md mx-auto">
          <h2 className="font-display text-2xl font-bold">{t.brand}</h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            {lang === 'bn'
              ? 'আপনার প্রথম অভ্যাস যোগ করে আজই নতুন যাত্রা শুরু করুন।'
              : 'Add your first habit to begin tracking your clean days, savings, and milestones.'}
          </p>
          <button
            type="button"
            onClick={onOpenAddHabit}
            className="mt-6 min-h-[48px] px-6 rounded-2xl accent-gradient text-white font-semibold text-sm inline-flex items-center gap-2 shadow-lg"
          >
            <Plus className="w-5 h-5" />
            <span>{t.home.addHabit}</span>
          </button>
        </div>
      </div>
    );
  }

  const breakdown = getStreakBreakdown(activeHabit.quitDate, nowMs);
  const stats = calculateHabitStats(activeHabit, nowMs);
  const moneySaved = calculateMoneySaved(activeHabit, nowMs);
  const timeSavedMins = calculateTimeSavedMinutes(activeHabit, nowMs);
  const nextMilestone = getNextMilestone(activeHabit, nowMs);

  return (
    <div className="space-y-5">
      {/* Habit Switcher Row */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
          {habits.map((h) => {
            const active = h.id === activeHabit.id;
            const d = getStreakBreakdown(h.quitDate, nowMs).dayNumber;
            return (
              <button
                key={h.id}
                type="button"
                onClick={() => onSelectHabit(h.id)}
                className={`min-h-[44px] px-3.5 rounded-2xl text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition-all ${
                  active
                    ? 'accent-gradient text-white shadow-md'
                    : 'glass-card text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <HabitIcon name={h.icon} className="w-4 h-4 shrink-0" />
                <span>{h.name}</span>
                <span className="opacity-80 font-mono-num">
                  {t.home.dayLabel} {d}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onOpenEditHabit(activeHabit)}
            aria-label={`${t.home.editHabit} ${activeHabit.name}`}
            className="min-h-[44px] px-3.5 rounded-2xl glass-card text-xs font-medium flex items-center gap-1.5 hover:opacity-90"
          >
            <Edit3 className="w-4 h-4" />
            <span>{t.home.editHabit}</span>
          </button>
          <button
            type="button"
            onClick={onOpenAddHabit}
            className="min-h-[44px] px-3.5 rounded-2xl accent-gradient text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>{t.home.addHabit}</span>
          </button>
        </div>
      </div>

      {/* Main Responsive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Hero Counter Card */}
        <motion.section
          key={activeHabit.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="lg:col-span-7 glass-strong rounded-3xl p-6 sm:p-8 flex flex-col items-center"
        >
          <div className="w-full flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-xl accent-gradient flex items-center justify-center text-white shrink-0">
                <HabitIcon name={activeHabit.icon} className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h1 className="font-display text-lg sm:text-xl font-bold truncate">
                  {activeHabit.name}
                </h1>
                <p className="text-xs text-[var(--text-muted)]">
                  {t.home.attempt} #{activeHabit.attemptNumber} · {t.home.bestStreak}:{' '}
                  {stats.longestStreakDays} {t.home.days}
                </p>
              </div>
            </div>
          </div>

          <HabitRing
            breakdown={breakdown}
            habitName={activeHabit.name}
            attemptNumber={activeHabit.attemptNumber}
            bestStreakDays={stats.longestStreakDays}
            lang={lang}
            nextMilestoneLabel={
              nextMilestone
                ? `${lang === 'bn' ? nextMilestone.titleBn : nextMilestone.titleEn} · ${
                    lang === 'bn' ? nextMilestone.remainingLabelBn : nextMilestone.remainingLabelEn
                  }`
                : undefined
            }
          />

          {/* Live Money & Time Saved */}
          <div className="w-full grid grid-cols-2 gap-3 mt-7">
            <div className="glass-card rounded-2xl p-4">
              <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-medium text-[var(--text-muted)]">
                <Coins className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="truncate whitespace-nowrap">{t.home.moneySaved}</span>
              </div>
              <p className="mt-1.5 font-mono-num text-xl sm:text-2xl font-bold">
                {formatCurrency(moneySaved, activeHabit.currency)}
              </p>
            </div>

            <div className="glass-card rounded-2xl p-4">
              <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-medium text-[var(--text-muted)]">
                <Clock className="w-4 h-4 text-sky-400 shrink-0" />
                <span className="truncate whitespace-nowrap">{t.home.timeSaved}</span>
              </div>
              <p className="mt-1.5 font-mono-num text-xl sm:text-2xl font-bold">
                {formatDurationCompact(timeSavedMins, lang)}
              </p>
            </div>
          </div>

          {/* Primary Actions: Craving SOS + Day 1 Again */}
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
            <button
              type="button"
              onClick={onOpenSOS}
              className="min-h-[50px] px-5 rounded-2xl accent-gradient text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition-transform"
            >
              <Wind className="w-5 h-5" />
              <span>{t.home.sosBtn}</span>
            </button>

            <button
              type="button"
              onClick={onOpenRestart}
              className="min-h-[50px] px-5 rounded-2xl glass-card font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-transform"
            >
              <RefreshCw className="w-4 h-4" />
              <span>{t.home.restartBtn}</span>
            </button>
          </div>
        </motion.section>

        {/* Right Context Column */}
        <div className="lg:col-span-5 space-y-4">
          {/* Next Milestone Card */}
          {nextMilestone && (
            <button
              type="button"
              onClick={onGoToStats}
              className="w-full text-left glass-card rounded-3xl p-5 hover:opacity-95 transition-opacity block"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0">
                    <TrophyIcon name={nextMilestone.icon} className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[var(--text-muted)]">
                      {t.home.nextMilestone}
                    </p>
                    <p className="font-display font-bold text-base truncate">
                      {lang === 'bn' ? nextMilestone.titleBn : nextMilestone.titleEn}
                    </p>
                  </div>
                </div>
                <span className="font-mono-num text-xs font-semibold text-[var(--text-secondary)] shrink-0">
                  {Math.round(nextMilestone.progressPercent)}%
                </span>
              </div>

              <div className="mt-3.5 h-2 rounded-full bg-slate-500/20 overflow-hidden">
                <div
                  className="h-full rounded-full accent-gradient transition-all duration-500"
                  style={{ width: `${Math.max(4, nextMilestone.progressPercent)}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-[var(--text-muted)] flex items-center justify-between">
                <span>{lang === 'bn' ? nextMilestone.descBn : nextMilestone.descEn}</span>
                <span className="font-mono-num shrink-0 ml-2">
                  {lang === 'bn' ? nextMilestone.remainingLabelBn : nextMilestone.remainingLabelEn}
                </span>
              </p>
            </button>
          )}

          {/* Daily Quote Card */}
          <div className="glass-card rounded-3xl p-5">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-muted)]">
                <Quote className="w-4 h-4 text-[var(--accent-solid)]" />
                <span>{t.home.dailyQuote}</span>
              </div>
              <button
                type="button"
                onClick={handleShareQuote}
                className="min-h-[36px] px-3 rounded-xl glass-strong text-xs font-medium flex items-center gap-1.5 hover:opacity-90"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
                <span>{copied ? t.home.copiedQuote : t.home.shareQuote}</span>
              </button>
            </div>
            <p className="text-sm sm:text-base font-medium leading-relaxed text-[var(--text-primary)]">
              “{quoteText}”
            </p>
          </div>

          {/* Anchor Motivation Reason */}
          <div className="glass-card rounded-3xl p-5">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-muted)]">
                <Pin className="w-4 h-4 text-[var(--accent-solid)]" />
                <span>{t.home.pinnedReason}</span>
              </div>
              <button
                type="button"
                onClick={onGoToMotivation}
                className="min-h-[36px] px-2.5 text-xs font-semibold text-[var(--accent-solid)] hover:underline"
              >
                {t.home.manageReasons}
              </button>
            </div>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {pinnedReason ? pinnedReason.text : t.home.noReasons}
            </p>
          </div>

          {/* Gentle Support Card */}
          <button
            type="button"
            onClick={onOpenSupport}
            className="w-full glass-card rounded-2xl px-4 py-3.5 flex items-center justify-between text-left hover:opacity-90 transition-opacity"
          >
            <div className="flex items-center gap-3">
              <HeartHandshake className="w-5 h-5 text-rose-400 shrink-0" />
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                {lang === 'bn'
                  ? 'কঠিন সময়ের মধ্য দিয়ে যাচ্ছেন? সহায়ক পরামর্শ দেখুন'
                  : 'Going through a heavy moment? Trusted human support helps.'}
              </span>
            </div>
            <span className="text-xs font-semibold text-[var(--accent-solid)] shrink-0 ml-2">
              {t.home.needSupport}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
