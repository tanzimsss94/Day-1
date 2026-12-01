import { useState } from 'react';
import { motion } from 'motion/react';
import { X } from 'lucide-react';
import type { Habit, HabitCategory, Language } from '../types';
import { CATEGORY_OPTIONS } from '../data/i18n';
import { DEFAULT_MINUTES_PER_DAY } from '../utils/calculations';
import { HabitIcon } from './CategoryIcon';

interface AddHabitModalProps {
  lang: Language;
  initialHabit?: Habit | null;
  onClose: () => void;
  onSave: (data: {
    id?: string;
    name: string;
    category: HabitCategory;
    icon: string;
    quitDate: string;
    weeklySpending: number;
    currency: string;
    goalDays: number;
    minutesSavedPerDay: number;
  }) => void;
  onDeleteHabit?: (id: string) => void;
}

const CURRENCIES = ['$', '৳', '€', '£', '₹'];

function toLocalDateTimeInput(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function AddHabitModal({
  lang,
  initialHabit,
  onClose,
  onSave,
  onDeleteHabit,
}: AddHabitModalProps) {
  const [name, setName] = useState(initialHabit?.name ?? '');
  const [category, setCategory] = useState<HabitCategory>(initialHabit?.category ?? 'smoking');
  const [icon, setIcon] = useState(initialHabit?.icon ?? 'cigarette-off');
  const [quitDateInput, setQuitDateInput] = useState(
    initialHabit ? toLocalDateTimeInput(initialHabit.quitDate) : toLocalDateTimeInput(new Date().toISOString())
  );
  const [weeklySpending, setWeeklySpending] = useState(
    initialHabit ? String(initialHabit.weeklySpending) : '25'
  );
  const [currency, setCurrency] = useState(initialHabit?.currency ?? '$');
  const [goalDays, setGoalDays] = useState(initialHabit?.goalDays ? String(initialHabit.goalDays) : '30');
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleCategoryChange = (cat: HabitCategory) => {
    setCategory(cat);
    const found = CATEGORY_OPTIONS.find((c) => c.id === cat);
    if (found) setIcon(found.defaultIcon);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError(lang === 'bn' ? 'অভ্যাসের নাম লিখুন।' : 'Please enter a habit name.');
      return;
    }
    const parsedDate = new Date(quitDateInput);
    if (Number.isNaN(parsedDate.getTime())) {
      setError(lang === 'bn' ? 'সঠিক তারিখ ও সময় নির্বাচন করুন।' : 'Please select a valid date and time.');
      return;
    }
    const spend = Math.max(0, Number(weeklySpending) || 0);
    const goal = Math.max(1, Number(goalDays) || 30);

    onSave({
      id: initialHabit?.id,
      name: trimmed,
      category,
      icon,
      quitDate: parsedDate.toISOString(),
      weeklySpending: spend,
      currency,
      goalDays: goal,
      minutesSavedPerDay: initialHabit?.minutesSavedPerDay ?? DEFAULT_MINUTES_PER_DAY[category],
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="habit-modal-title"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 24 }}
        className="w-full sm:max-w-lg glass-strong rounded-t-3xl sm:rounded-3xl p-6 max-h-[90dvh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-5">
          <h2 id="habit-modal-title" className="font-display text-xl font-bold">
            {initialHabit
              ? lang === 'bn'
                ? 'অভ্যাস সম্পাদনা'
                : 'Edit Habit'
              : lang === 'bn'
              ? 'নতুন যাত্রা শুরু করুন'
              : 'Start a New Journey'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-w-[44px] min-h-[44px] rounded-xl glass-card flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              {lang === 'bn' ? 'অভ্যাসের নাম' : 'Habit Name'}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              placeholder={lang === 'bn' ? 'যেমন: ধূমপান, অতিরিক্ত কফি, মিষ্টি' : 'e.g., Cigarettes, Late-night scrolling'}
              className="w-full min-h-[44px] px-3.5 rounded-xl glass-card text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-solid)]"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              {lang === 'bn' ? 'ক্যাটাগরি' : 'Category'}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORY_OPTIONS.map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategoryChange(cat.id)}
                    className={`min-h-[44px] px-2.5 py-2 rounded-xl text-xs font-medium flex items-center gap-2 transition-all border ${
                      active
                        ? 'accent-gradient text-white border-transparent shadow-sm'
                        : 'glass-card text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <HabitIcon name={cat.defaultIcon} className="w-4 h-4 shrink-0" />
                    <span className="truncate">{lang === 'bn' ? cat.bn : cat.en}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              {lang === 'bn' ? 'আইকন পছন্দ করুন' : 'Habit Icon'}
            </span>
            <div className="flex items-center gap-2 flex-wrap">
              {[
                'cigarette-off',
                'wind',
                'wine-off',
                'utensils',
                'candy-off',
                'coffee',
                'dice-5',
                'smartphone',
                'flame',
                'heart',
                'sparkles',
              ].map((ic) => (
                <button
                  key={ic}
                  type="button"
                  aria-label={`Select icon ${ic}`}
                  onClick={() => setIcon(ic)}
                  className={`min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center transition-all ${
                    icon === ic
                      ? 'accent-gradient text-white shadow-sm'
                      : 'glass-card text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <HabitIcon name={ic} className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                {lang === 'bn' ? 'শুরুর তারিখ ও সময়' : 'Quit Date & Time'}
              </label>
              <input
                type="datetime-local"
                value={quitDateInput}
                onChange={(e) => setQuitDateInput(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl glass-card text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-solid)]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                {lang === 'bn' ? 'লক্ষ্য (দিন)' : 'Target Goal (Days)'}
              </label>
              <input
                type="number"
                min={1}
                max={3650}
                value={goalDays}
                onChange={(e) => setGoalDays(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl glass-card text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-[var(--accent-solid)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                {lang === 'bn' ? 'সাপ্তাহিক খরচ' : 'Weekly Spending'}
              </label>
              <input
                type="number"
                min={0}
                step="0.5"
                value={weeklySpending}
                onChange={(e) => setWeeklySpending(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl glass-card text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-[var(--accent-solid)]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                {lang === 'bn' ? 'মুদ্রা' : 'Currency'}
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl glass-card text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-solid)]"
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c} className="bg-slate-900 text-white">
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && <p className="text-xs text-rose-400">{error}</p>}

          <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
            <button
              type="submit"
              className="flex-1 min-h-[48px] rounded-2xl accent-gradient text-white font-semibold text-sm shadow-lg active:scale-[0.98] transition-transform"
            >
              {initialHabit
                ? lang === 'bn'
                  ? 'পরিবর্তন সেভ করুন'
                  : 'Save Changes'
                : lang === 'bn'
                ? 'দিন ১ শুরু করুন'
                : 'Save & Begin Day 1'}
            </button>

            {initialHabit && onDeleteHabit && (
              <button
                type="button"
                onClick={() => {
                  if (!confirmDelete) {
                    setConfirmDelete(true);
                  } else {
                    onDeleteHabit(initialHabit.id);
                  }
                }}
                className="min-h-[48px] px-4 rounded-2xl glass-card text-xs font-semibold text-rose-400 hover:bg-rose-500/10"
              >
                {confirmDelete
                  ? lang === 'bn'
                    ? 'নিশ্চিত মুছুন'
                    : 'Confirm Remove'
                  : lang === 'bn'
                  ? 'অভ্যাস মুছুন'
                  : 'Remove Habit'}
              </button>
            )}
          </div>
        </form>
      </motion.div>
    </div>
  );
}
