import { useState } from 'react';
import { motion } from 'motion/react';
import { Heart, Sunrise, X } from 'lucide-react';
import type { Habit, Language } from '../types';
import { getText } from '../data/i18n';

interface RestartModalProps {
  habit: Habit;
  lang: Language;
  onClose: () => void;
  onConfirmRestart: (note?: string) => void;
}

export function RestartModal({ habit, lang, onClose, onConfirmRestart }: RestartModalProps) {
  const [note, setNote] = useState('');
  const t = getText(lang);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirmRestart(note);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="restart-modal-title"
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24 }}
        className="w-full sm:max-w-md glass-strong rounded-t-3xl sm:rounded-3xl p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="w-12 h-12 rounded-2xl accent-gradient flex items-center justify-center text-white shrink-0">
            <Sunrise className="w-6 h-6" />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close restart dialog"
            className="min-w-[44px] min-h-[44px] rounded-xl glass-card flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <h2 id="restart-modal-title" className="font-display text-2xl font-bold mt-4 text-balance">
          {t.restart.title}
        </h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
          {t.restart.subtitle}
        </p>

        <div className="mt-4 p-3.5 rounded-2xl glass-card flex items-center gap-3">
          <Heart className="w-5 h-5 text-rose-400 shrink-0" />
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            {t.restart.affirmation}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="restart-trigger-note" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              {t.restart.noteLabel}
            </label>
            <textarea
              id="restart-trigger-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.restart.notePlaceholder}
              className="w-full p-3.5 rounded-2xl glass-card text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[var(--accent-solid)]"
            />
            <p className="mt-1.5 text-[11px] text-[var(--text-muted)]">
              {t.home.attempt} #{habit.attemptNumber} → #{habit.attemptNumber + 1} · {t.restart.historyNotice}
            </p>
          </div>

          <div className="flex flex-col gap-2.5 pt-1">
            <button
              type="submit"
              className="w-full min-h-[48px] rounded-2xl accent-gradient text-white font-semibold text-sm shadow-lg active:scale-[0.98] transition-transform"
            >
              {t.restart.confirmBtn}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[44px] rounded-2xl glass-card text-sm font-medium text-[var(--text-secondary)]"
            >
              {t.restart.cancelBtn}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
