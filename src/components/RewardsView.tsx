import { useState } from 'react';
import { ArrowDown, ArrowUp, Check, Gift, Lock, Pin, Plus, Trash2 } from 'lucide-react';
import type { Habit, Language, MotivationReason, RewardItem } from '../types';
import { getText } from '../data/i18n';
import { calculateTotalMoneySavedAllAttempts, formatCurrency } from '../utils/calculations';

interface RewardsViewProps {
  habits: Habit[];
  rewards: RewardItem[];
  reasons: MotivationReason[];
  nowMs: number;
  lang: Language;
  onToggleClaimReward: (id: string) => void;
  onAddManualReward: (title: string, cost: number, currency: string) => void;
  onDeleteReward: (id: string) => void;
  onAddReason: (text: string) => void;
  onPinReason: (id: string) => void;
  onMoveReason: (id: string, dir: 'up' | 'down') => void;
  onDeleteReason: (id: string) => void;
}

export function RewardsView({
  habits,
  rewards,
  reasons,
  nowMs,
  lang,
  onToggleClaimReward,
  onAddManualReward,
  onDeleteReward,
  onAddReason,
  onPinReason,
  onMoveReason,
  onDeleteReason,
}: RewardsViewProps) {
  const t = getText(lang);
  const [subTab, setSubTab] = useState<'rewards' | 'motivation'>('rewards');
  const [rewardTitle, setRewardTitle] = useState('');
  const [rewardCost, setRewardCost] = useState('50');
  const [reasonText, setReasonText] = useState('');

  const primaryCurrency = habits[0]?.currency ?? '$';
  const totalSavedAllHabits = habits.reduce(
    (sum, h) => sum + calculateTotalMoneySavedAllAttempts(h, nowMs),
    0
  );

  const autoRewards = rewards.filter((r) => r.isAuto);
  const manualRewards = rewards.filter((r) => !r.isAuto);
  const sortedReasons = [...reasons].sort((a, b) => a.order - b.order);

  const handleAddRewardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = rewardTitle.trim();
    const costNum = Math.max(1, Number(rewardCost) || 0);
    if (!trimmed) return;
    onAddManualReward(trimmed, costNum, primaryCurrency);
    setRewardTitle('');
    setRewardCost('50');
  };

  const handleAddReasonSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = reasonText.trim();
    if (!trimmed) return;
    onAddReason(trimmed);
    setReasonText('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">{t.rewards.title}</h1>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            {t.home.moneySaved}:{' '}
            <span className="font-mono-num font-semibold text-emerald-400">
              {formatCurrency(totalSavedAllHabits, primaryCurrency)}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-2xl glass-card self-start">
          <button
            type="button"
            onClick={() => setSubTab('rewards')}
            className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold transition-colors ${
              subTab === 'rewards' ? 'accent-gradient text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            {t.rewards.rewardsTab}
          </button>
          <button
            type="button"
            onClick={() => setSubTab('motivation')}
            className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold transition-colors ${
              subTab === 'motivation' ? 'accent-gradient text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            {t.rewards.motivationTab}
          </button>
        </div>
      </div>

      {subTab === 'rewards' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Auto Milestone Rewards */}
          <section className="lg:col-span-7 glass-strong rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Gift className="w-5 h-5 text-[var(--accent-solid)]" />
              <h2 className="font-display font-bold text-base">{t.rewards.autoTitle}</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {autoRewards.map((rw) => {
                const unlocked = totalSavedAllHabits >= rw.cost;
                const pct = Math.min(100, Math.round((totalSavedAllHabits / rw.cost) * 100));
                const remaining = Math.max(0, rw.cost - totalSavedAllHabits);
                const title = lang === 'bn' && rw.titleBn ? rw.titleBn : rw.title;

                return (
                  <div key={rw.id} className="glass-card rounded-2xl p-4 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-num text-sm font-bold text-emerald-400">
                          {formatCurrency(rw.cost, rw.currency)}
                        </span>
                        <span className="text-[11px] font-medium text-[var(--text-muted)]">
                          {rw.claimed
                            ? t.rewards.claimed
                            : unlocked
                            ? t.rewards.readyToClaim
                            : `${t.rewards.lockedPrefix} ${formatCurrency(remaining, rw.currency)} ${t.rewards.moreToUnlock}`}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display font-bold text-sm">{title}</h3>
                      <div className="mt-3 h-1.5 rounded-full bg-slate-500/20 overflow-hidden">
                        <div
                          className="h-full rounded-full accent-gradient"
                          style={{ width: `${Math.max(4, pct)}%` }}
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!unlocked}
                      onClick={() => onToggleClaimReward(rw.id)}
                      className={`mt-4 min-h-[40px] w-full rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                        rw.claimed
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : unlocked
                          ? 'accent-gradient text-white shadow-sm'
                          : 'bg-slate-500/15 text-[var(--text-muted)] cursor-not-allowed'
                      }`}
                    >
                      {rw.claimed ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>{t.rewards.claimed}</span>
                        </>
                      ) : unlocked ? (
                        <span>{t.rewards.claim}</span>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          <span>{pct}%</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Manual Personal Rewards */}
          <section className="lg:col-span-5 glass-strong rounded-3xl p-5 sm:p-6 space-y-4">
            <h2 className="font-display font-bold text-base">{t.rewards.manualTitle}</h2>

            <form onSubmit={handleAddRewardSubmit} className="space-y-2.5">
              <input
                type="text"
                value={rewardTitle}
                onChange={(e) => setRewardTitle(e.target.value)}
                placeholder={t.rewards.rewardTitlePlaceholder}
                className="w-full min-h-[44px] px-3.5 rounded-xl glass-card text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-solid)]"
              />
              <div className="flex gap-2">
                <input
                  type="number"
                  min={1}
                  value={rewardCost}
                  onChange={(e) => setRewardCost(e.target.value)}
                  placeholder={t.rewards.rewardCostPlaceholder}
                  className="w-28 min-h-[44px] px-3.5 rounded-xl glass-card text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-[var(--accent-solid)]"
                />
                <button
                  type="submit"
                  className="flex-1 min-h-[44px] rounded-xl accent-gradient text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t.rewards.addReward}</span>
                </button>
              </div>
            </form>

            <div className="space-y-2.5 pt-2">
              {manualRewards.map((rw) => {
                const unlocked = totalSavedAllHabits >= rw.cost;
                return (
                  <div key={rw.id} className="glass-card rounded-2xl p-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate">{rw.title}</p>
                      <p className="text-xs font-mono-num text-[var(--text-muted)]">
                        {formatCurrency(rw.cost, rw.currency)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={!unlocked}
                        onClick={() => onToggleClaimReward(rw.id)}
                        className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold ${
                          rw.claimed
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : unlocked
                            ? 'accent-gradient text-white'
                            : 'bg-slate-500/15 text-[var(--text-muted)] cursor-not-allowed'
                        }`}
                      >
                        {rw.claimed ? t.rewards.claimed : t.rewards.claim}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteReward(rw.id)}
                        aria-label={`Delete ${rw.title}`}
                        className="min-w-[38px] min-h-[38px] rounded-xl glass-card flex items-center justify-center text-[var(--text-muted)] hover:text-rose-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      ) : (
        /* Motivation Tab */
        <section className="glass-strong rounded-3xl p-5 sm:p-6 space-y-4 max-w-3xl">
          <div>
            <h2 className="font-display font-bold text-lg">{t.rewards.reasonsTitle}</h2>
            <p className="text-xs text-[var(--text-muted)] mt-1">{t.rewards.reasonsSubtitle}</p>
          </div>

          <form onSubmit={handleAddReasonSubmit} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={reasonText}
              onChange={(e) => setReasonText(e.target.value)}
              placeholder={t.rewards.addReasonPlaceholder}
              className="flex-1 min-h-[46px] px-4 rounded-2xl glass-card text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-solid)]"
            />
            <button
              type="submit"
              className="min-h-[46px] px-5 rounded-2xl accent-gradient text-white text-sm font-semibold flex items-center justify-center gap-1.5 shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>{t.rewards.addReasonBtn}</span>
            </button>
          </form>

          <div className="space-y-2.5 pt-2">
            {sortedReasons.map((r, idx) => (
              <div
                key={r.id}
                className={`glass-card rounded-2xl p-4 flex items-center justify-between gap-3 ${
                  r.pinned ? 'ring-1 ring-[var(--accent-solid)]' : ''
                }`}
              >
                <p className="text-sm text-[var(--text-primary)] leading-snug flex-1">{r.text}</p>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onPinReason(r.id)}
                    aria-label={r.pinned ? t.rewards.pinned : t.rewards.pin}
                    className={`min-h-[38px] px-2.5 rounded-xl text-xs font-semibold flex items-center gap-1 ${
                      r.pinned ? 'accent-gradient text-white' : 'glass-strong text-[var(--text-muted)]'
                    }`}
                  >
                    <Pin className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{r.pinned ? t.rewards.pinned : t.rewards.pin}</span>
                  </button>
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => onMoveReason(r.id, 'up')}
                    aria-label="Move reason up"
                    className="min-w-[38px] min-h-[38px] rounded-xl glass-strong flex items-center justify-center disabled:opacity-30"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === sortedReasons.length - 1}
                    onClick={() => onMoveReason(r.id, 'down')}
                    aria-label="Move reason down"
                    className="min-w-[38px] min-h-[38px] rounded-xl glass-strong flex items-center justify-center disabled:opacity-30"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteReason(r.id)}
                    aria-label="Delete reason"
                    className="min-w-[38px] min-h-[38px] rounded-xl glass-strong flex items-center justify-center text-[var(--text-muted)] hover:text-rose-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
