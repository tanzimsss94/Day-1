import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Pause, Play, RotateCcw, Wind, X } from 'lucide-react';
import type { Language, MotivationReason } from '../types';
import { getText } from '../data/i18n';

interface CravingSOSModalProps {
  lang: Language;
  reasons: MotivationReason[];
  onClose: () => void;
}

const TEN_MINUTES = 10 * 60;

export function CravingSOSModal({ lang, reasons, onClose }: CravingSOSModalProps) {
  const t = getText(lang);
  const [secondsLeft, setSecondsLeft] = useState(TEN_MINUTES);
  const [running, setRunning] = useState(true);
  const [breathTick, setBreathTick] = useState(0); // 14s cycle: 0..3 inhale, 4..7 hold, 8..13 exhale

  useEffect(() => {
    const breathInterval = setInterval(() => {
      setBreathTick((prev) => (prev + 1) % 14);
    }, 1000);
    return () => clearInterval(breathInterval);
  }, []);

  useEffect(() => {
    if (!running || secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [running, secondsLeft]);

  const phase = breathTick < 4 ? 'inhale' : breathTick < 8 ? 'hold' : 'exhale';
  const phaseLabel =
    phase === 'inhale' ? t.sos.inhale : phase === 'hold' ? t.sos.hold : t.sos.exhale;
  const orbScale = phase === 'inhale' ? 1.24 : phase === 'hold' ? 1.24 : 0.88;

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const topReasons = [...reasons]
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || a.order - b.order)
    .slice(0, 3);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-md p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sos-modal-title"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 24 }}
        className="w-full sm:max-w-lg glass-strong rounded-t-3xl sm:rounded-3xl p-6 max-h-[92dvh] overflow-y-auto"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl accent-gradient flex items-center justify-center text-white">
              <Wind className="w-5 h-5" />
            </div>
            <div>
              <h2 id="sos-modal-title" className="font-display text-lg font-bold">
                {t.sos.title}
              </h2>
              <p className="text-xs text-[var(--text-muted)]">{t.sos.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Craving SOS"
            className="min-w-[44px] min-h-[44px] rounded-xl glass-card flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Breathing Guide Orb */}
        <div className="my-7 flex flex-col items-center justify-center">
          <div className="relative w-44 h-44 flex items-center justify-center">
            <motion.div
              animate={{ scale: orbScale }}
              transition={{ duration: 3.6, ease: 'easeInOut' }}
              className="w-32 h-32 rounded-full accent-gradient opacity-30 blur-md absolute"
            />
            <motion.div
              animate={{ scale: orbScale }}
              transition={{ duration: 3.6, ease: 'easeInOut' }}
              className="w-28 h-28 rounded-full glass-strong border border-white/25 flex items-center justify-center relative z-10 shadow-xl"
            >
              <span className="text-xs font-semibold text-center px-3 leading-snug">
                {phaseLabel}
              </span>
            </motion.div>
          </div>
        </div>

        {/* 10-Minute Urge Timer */}
        <div className="glass-card rounded-2xl p-4 text-center">
          <p className="text-xs font-medium text-[var(--text-muted)]">{t.sos.timerLabel}</p>
          <div className="mt-1 font-mono-num text-4xl font-bold tracking-tight">
            {mins}:{secs}
          </div>

          {secondsLeft === 0 && (
            <p className="mt-2 text-xs font-medium text-emerald-400">{t.sos.doneMsg}</p>
          )}

          <div className="mt-4 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="min-h-[44px] px-5 rounded-xl accent-gradient text-white text-sm font-semibold flex items-center gap-2"
            >
              {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{running ? t.sos.pauseTimer : t.sos.startTimer}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSecondsLeft(TEN_MINUTES);
                setRunning(true);
              }}
              className="min-h-[44px] px-4 rounded-xl glass-card text-sm font-medium flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.sos.resetTimer}</span>
            </button>
          </div>
        </div>

        {/* Top Reasons Reminder */}
        {topReasons.length > 0 && (
          <div className="mt-5">
            <h3 className="text-xs font-semibold text-[var(--text-muted)] mb-2">
              {t.sos.yourReasons}
            </h3>
            <ul className="space-y-2">
              {topReasons.map((r) => (
                <li
                  key={r.id}
                  className="p-3 rounded-2xl glass-card text-sm text-[var(--text-primary)] leading-snug"
                >
                  {r.text}
                </li>
              ))}
            </ul>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full min-h-[48px] rounded-2xl glass-card text-sm font-semibold"
        >
          {t.sos.close}
        </button>
      </motion.div>
    </div>
  );
}
