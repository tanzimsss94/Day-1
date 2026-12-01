import { motion } from 'motion/react';
import type { Language } from '../types';
import type { StreakBreakdown } from '../utils/calculations';
import { getText } from '../data/i18n';

interface HabitRingProps {
  breakdown: StreakBreakdown;
  habitName: string;
  attemptNumber: number;
  bestStreakDays: number;
  lang: Language;
  nextMilestoneLabel?: string;
}

export function HabitRing({
  breakdown,
  habitName,
  attemptNumber,
  bestStreakDays,
  lang,
  nextMilestoneLabel,
}: HabitRingProps) {
  const t = getText(lang);
  const size = 248;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedProgress = Math.min(1, Math.max(0.03, breakdown.dayProgress));
  const strokeDashoffset = circumference * (1 - clampedProgress);

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative flex items-center justify-center w-[248px] h-[248px]">
        {/* Ambient soft glow behind ring */}
        <div
          aria-hidden="true"
          className="absolute inset-5 rounded-full opacity-35 blur-2xl accent-gradient"
        />

        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90 relative z-10"
          role="img"
          aria-label={`${habitName}: ${t.home.dayLabel} ${breakdown.dayNumber}`}
        >
          <defs>
            <linearGradient id="day1RingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--accent-from)" />
              <stop offset="50%" stopColor="var(--accent-via)" />
              <stop offset="100%" stopColor="var(--accent-to)" />
            </linearGradient>
          </defs>

          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeOpacity={0.12}
            strokeWidth={strokeWidth}
          />

          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="url(#day1RingGradient)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          />
        </svg>

        {/* Inner glossy core */}
        <div className="absolute inset-[26px] rounded-full glass-strong flex flex-col items-center justify-center text-center px-4 z-20">
          <span className="text-xs font-medium text-[var(--text-muted)] tracking-wide">
            {t.home.attempt} #{attemptNumber} · {t.home.bestStreak} {bestStreakDays}{t.home.daysShort}
          </span>

          <motion.div
            key={breakdown.dayNumber}
            initial={{ scale: 0.94, opacity: 0.7 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.25 }}
            className="mt-1 flex items-baseline gap-1.5"
          >
            <span className="font-display text-4xl sm:text-5xl font-bold tracking-tight tabular-nums">
              {t.home.dayLabel} {breakdown.dayNumber}
            </span>
          </motion.div>

          <div className="mt-2 font-mono-num text-sm font-medium text-[var(--text-secondary)] flex items-center gap-1.5">
            <span>{pad(breakdown.hours)}h</span>
            <span aria-hidden="true" className="opacity-40">:</span>
            <span>{pad(breakdown.minutes)}m</span>
            <span aria-hidden="true" className="opacity-40">:</span>
            <span>{pad(breakdown.seconds)}s</span>
          </div>

          {nextMilestoneLabel && (
            <span className="mt-2 text-[11px] text-[var(--text-muted)] truncate max-w-[160px]">
              {nextMilestoneLabel}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
