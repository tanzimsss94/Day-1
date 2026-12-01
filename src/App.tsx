import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { BarChart3, Gift, Home, LayoutGrid, Settings, Wind } from 'lucide-react';
import type {
  AccentPalette,
  AppSettings,
  Habit,
  HabitCategory,
  Language,
  ThemeMode,
  WidgetConfig,
} from './types';
import { getText } from './data/i18n';
import { restartHabitAsDayOne, syncAutoRewards } from './utils/calculations';
import {
  clearAllPersistedData,
  createBackupJson,
  loadPersistedState,
  parseImportedBackup,
  savePersistedState,
  type PersistedAppState,
} from './utils/storage';
import { subscribeWidgetDeepLinks, syncStateToNativeWidgets } from './utils/widgetBridge';
import { AddHabitModal } from './components/AddHabitModal';
import { AppIconBadge } from './components/AppIconBadge';
import { ConfettiBurst } from './components/ConfettiBurst';
import { CravingSOSModal } from './components/CravingSOSModal';
import { HomeView } from './components/HomeView';
import { Onboarding } from './components/Onboarding';
import { PinLockScreen } from './components/PinLockScreen';
import { RestartModal } from './components/RestartModal';
import { RewardsView } from './components/RewardsView';
import { SettingsView } from './components/SettingsView';
import { StatsView } from './components/StatsView';
import { SupportModal } from './components/SupportModal';
import { WidgetsView } from './components/WidgetsView';

type TabId = 'home' | 'stats' | 'widgets' | 'rewards' | 'settings';

export default function App() {
  const [state, setState] = useState<PersistedAppState>(() => loadPersistedState());
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [unlocked, setUnlocked] = useState<boolean>(() => !state.settings.security.pinHash);
  const [autostartSkipped] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  });

  // Modals & celebration
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [showRestartModal, setShowRestartModal] = useState(false);
  const [showSOSModal, setShowSOSModal] = useState(false);
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);
  const [inAppToast, setInAppToast] = useState<string | null>(null);

  // Live 1-second tick for counters
  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  // Persist state on change & sync native Android home screen widgets
  useEffect(() => {
    savePersistedState(state);
    void syncStateToNativeWidgets(state);
  }, [state]);

  // Refresh widget bridge when returning to foreground & subscribe to widget deep links
  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === 'visible') {
        void syncStateToNativeWidgets(state);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [state]);

  useEffect(() => {
    return subscribeWidgetDeepLinks(({ screen, habitId }) => {
      if (habitId) {
        setState((prev) =>
          prev.habits.some((h) => h.id === habitId)
            ? { ...prev, activeHabitId: habitId }
            : prev
        );
      }
      if (screen === 'sos') {
        setActiveTab('home');
        setShowSOSModal(true);
      } else if (screen === 'stats' || screen === 'widgets' || screen === 'rewards' || screen === 'settings') {
        setShowSOSModal(false);
        setActiveTab(screen);
      } else {
        setShowSOSModal(false);
        setActiveTab('home');
      }
    });
  }, []);

  // Apply theme mode, accent palette, and html lang attribute
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'light', 'amoled');
    root.classList.add(state.settings.theme);
    root.setAttribute('data-accent', state.settings.accent);
    root.setAttribute('lang', state.settings.language);
  }, [state.settings.theme, state.settings.accent, state.settings.language]);

  // Gentle in-app daily encouragement check
  useEffect(() => {
    if (!state.settings.reminders.enabled) return;
    const todayKey = new Date().toISOString().slice(0, 10);
    if (state.settings.reminders.lastTriggeredDate === todayKey) return;
    const [targetH, targetM] = state.settings.reminders.dailyCheckInTime.split(':').map(Number);
    const now = new Date();
    if (
      Number.isFinite(targetH) &&
      Number.isFinite(targetM) &&
      (now.getHours() > targetH || (now.getHours() === targetH && now.getMinutes() >= targetM))
    ) {
      setInAppToast(
        state.settings.language === 'bn'
          ? 'আজকের চেক-ইন: নিজের প্রতি সদয় থাকুন—আপনি দারুণ করছেন।'
          : 'Daily Check-In: Stay gentle with yourself today—every hour forward matters.'
      );
      setState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          reminders: { ...prev.settings.reminders, lastTriggeredDate: todayKey },
        },
      }));
    }
  }, [nowMs, state.settings.reminders, state.settings.language]);

  const lang = state.settings.language;
  const t = getText(lang);
  const activeHabit =
    state.habits.find((h) => h.id === state.activeHabitId) ?? state.habits[0] ?? null;

  const triggerConfetti = () => setConfettiKey((k) => k + 1);

  if (state.settings.security.pinHash && !unlocked) {
    return (
      <PinLockScreen
        pinHash={state.settings.security.pinHash}
        recoveryCodeHash={state.settings.security.recoveryCodeHash}
        lang={lang}
        onUnlock={() => setUnlocked(true)}
        onResetPinWithRecovery={() =>
          setState((prev) => ({
            ...prev,
            settings: {
              ...prev.settings,
              security: { pinHash: null, recoveryCodeHash: null },
            },
          }))
        }
      />
    );
  }

  if (!state.settings.onboardingCompleted && !autostartSkipped) {
    return (
      <Onboarding
        lang={lang}
        onToggleLanguage={() =>
          setState((prev) => ({
            ...prev,
            settings: { ...prev.settings, language: prev.settings.language === 'en' ? 'bn' : 'en' },
          }))
        }
        onComplete={() =>
          setState((prev) => ({
            ...prev,
            settings: { ...prev.settings, onboardingCompleted: true },
          }))
        }
      />
    );
  }

  const handleSaveHabit = (data: {
    id?: string;
    name: string;
    category: HabitCategory;
    icon: string;
    quitDate: string;
    weeklySpending: number;
    currency: string;
    goalDays: number;
    minutesSavedPerDay: number;
  }) => {
    setState((prev) => {
      if (data.id) {
        const updated = prev.habits.map((h) =>
          h.id === data.id ? { ...h, ...data } : h
        );
        return {
          ...prev,
          habits: updated,
          rewards: syncAutoRewards(prev.rewards, data.currency),
        };
      }
      const created: Habit = {
        id: `habit-${Date.now()}`,
        name: data.name,
        category: data.category,
        icon: data.icon,
        quitDate: data.quitDate,
        weeklySpending: data.weeklySpending,
        currency: data.currency,
        goalDays: data.goalDays,
        minutesSavedPerDay: data.minutesSavedPerDay,
        attemptNumber: 1,
        attempts: [],
        createdAt: new Date().toISOString(),
      };
      return {
        ...prev,
        habits: [created, ...prev.habits],
        activeHabitId: created.id,
        rewards: syncAutoRewards(prev.rewards, data.currency),
      };
    });
    setShowAddModal(false);
    setEditingHabit(null);
    triggerConfetti();
  };

  const handleDeleteHabit = (id: string) => {
    setState((prev) => {
      const remaining = prev.habits.filter((h) => h.id !== id);
      return {
        ...prev,
        habits: remaining,
        activeHabitId: remaining[0]?.id ?? '',
      };
    });
    setShowAddModal(false);
    setEditingHabit(null);
  };

  const handleConfirmRestart = (note?: string) => {
    if (!activeHabit) return;
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) =>
        h.id === activeHabit.id ? restartHabitAsDayOne(h, note, Date.now()) : h
      ),
    }));
    setShowRestartModal(false);
    triggerConfetti();
    setInAppToast(
      lang === 'bn'
        ? 'সাহসের সাথে আবার প্রথম দিন শুরু করেছেন।'
        : 'Welcome to a fresh Day 1. You showed up with honesty.'
    );
  };

  const navItems: Array<{ id: TabId; label: string; icon: typeof Home }> = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'stats', label: t.nav.stats, icon: BarChart3 },
    { id: 'widgets', label: t.nav.widgets, icon: LayoutGrid },
    { id: 'rewards', label: t.nav.rewards, icon: Gift },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ];

  return (
    <div className="min-h-dvh flex flex-col relative pb-24 lg:pb-10">
      <ConfettiBurst triggerKey={confettiKey} />

      {/* Subtle Ambient Background Mesh */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none opacity-30 -z-10"
        style={{
          background:
            'radial-gradient(circle at 12% 10%, var(--accent-glow), transparent 42%), radial-gradient(circle at 88% 85%, var(--accent-soft), transparent 45%)',
        }}
      />

      {/* Compact Sticky Top Bar (<= 54px so mobile top+bottom stay under 15% cap) */}
      <header className="sticky top-0 z-30 h-[54px] backdrop-blur-xl bg-[var(--bg-canvas)]/75 border-b border-[var(--border-glass)]">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2.5 font-display font-bold text-base sm:text-lg tracking-tight whitespace-nowrap shrink-0"
          >
            <AppIconBadge className="w-8 h-8 rounded-xl shadow-sm" alt="" />
            <span>{t.brand}</span>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary Navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition-all ${
                    active
                      ? 'accent-gradient text-white shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Single Primary Header Action: Craving SOS */}
          <button
            type="button"
            onClick={() => setShowSOSModal(true)}
            className="min-h-[40px] px-3.5 rounded-xl glass-card text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 hover:opacity-90"
          >
            <Wind className="w-4 h-4 text-[var(--accent-solid)]" />
            <span>{t.home.sosBtn}</span>
          </button>
        </div>
      </header>

      {/* In-App Encouragement Toast */}
      {inAppToast && (
        <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 pt-3">
          <div className="glass-card rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
            <span className="text-[var(--text-primary)]">{inAppToast}</span>
            <button
              type="button"
              onClick={() => setInAppToast(null)}
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)] font-semibold shrink-0"
            >
              {lang === 'bn' ? 'বন্ধ' : 'Dismiss'}
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-7">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16 }}
        >
            {activeTab === 'home' && (
              <HomeView
                habits={state.habits}
                activeHabit={activeHabit}
                reasons={state.reasons}
                nowMs={nowMs}
                lang={lang}
                onSelectHabit={(id) => setState((prev) => ({ ...prev, activeHabitId: id }))}
                onOpenAddHabit={() => {
                  setEditingHabit(null);
                  setShowAddModal(true);
                }}
                onOpenEditHabit={(h) => {
                  setEditingHabit(h);
                  setShowAddModal(true);
                }}
                onOpenRestart={() => setShowRestartModal(true)}
                onOpenSOS={() => setShowSOSModal(true)}
                onGoToMotivation={() => setActiveTab('rewards')}
                onGoToStats={() => setActiveTab('stats')}
                onOpenSupport={() => setShowSupportModal(true)}
              />
            )}

            {activeTab === 'stats' && (
              <StatsView
                habits={state.habits}
                activeHabit={activeHabit}
                nowMs={nowMs}
                lang={lang}
                onSelectHabit={(id) => setState((prev) => ({ ...prev, activeHabitId: id }))}
              />
            )}

            {activeTab === 'widgets' && (
              <WidgetsView
                habits={state.habits}
                reasons={state.reasons}
                widgets={state.widgets}
                nowMs={nowMs}
                lang={lang}
                defaultAccent={state.settings.accent}
                onSaveLayout={(widgets: WidgetConfig[]) =>
                  setState((prev) => ({ ...prev, widgets }))
                }
                onTriggerSOS={() => setShowSOSModal(true)}
              />
            )}

            {activeTab === 'rewards' && (
              <RewardsView
                habits={state.habits}
                rewards={state.rewards}
                reasons={state.reasons}
                nowMs={nowMs}
                lang={lang}
                onToggleClaimReward={(id) => {
                  const target = state.rewards.find((r) => r.id === id);
                  if (target && !target.claimed) triggerConfetti();
                  setState((prev) => ({
                    ...prev,
                    rewards: prev.rewards.map((r) =>
                      r.id === id
                        ? {
                            ...r,
                            claimed: !r.claimed,
                            claimedAt: !r.claimed ? new Date().toISOString() : undefined,
                          }
                        : r
                    ),
                  }));
                }}
                onAddManualReward={(title, cost, currency) =>
                  setState((prev) => ({
                    ...prev,
                    rewards: [
                      ...prev.rewards,
                      {
                        id: `manual-${Date.now()}`,
                        title,
                        cost,
                        currency,
                        isAuto: false,
                        claimed: false,
                      },
                    ],
                  }))
                }
                onDeleteReward={(id) =>
                  setState((prev) => ({
                    ...prev,
                    rewards: prev.rewards.filter((r) => r.id !== id),
                  }))
                }
                onAddReason={(text) =>
                  setState((prev) => ({
                    ...prev,
                    reasons: [
                      ...prev.reasons,
                      {
                        id: `reason-${Date.now()}`,
                        text,
                        pinned: prev.reasons.length === 0,
                        order: prev.reasons.length,
                        createdAt: new Date().toISOString(),
                      },
                    ],
                  }))
                }
                onPinReason={(id) =>
                  setState((prev) => ({
                    ...prev,
                    reasons: prev.reasons.map((r) => ({ ...r, pinned: r.id === id })),
                  }))
                }
                onMoveReason={(id, dir) =>
                  setState((prev) => {
                    const sorted = [...prev.reasons].sort((a, b) => a.order - b.order);
                    const idx = sorted.findIndex((r) => r.id === id);
                    const swap = dir === 'up' ? idx - 1 : idx + 1;
                    if (idx < 0 || swap < 0 || swap >= sorted.length) return prev;
                    [sorted[idx], sorted[swap]] = [sorted[swap], sorted[idx]];
                    return {
                      ...prev,
                      reasons: sorted.map((r, i) => ({ ...r, order: i })),
                    };
                  })
                }
                onDeleteReason={(id) =>
                  setState((prev) => ({
                    ...prev,
                    reasons: prev.reasons
                      .filter((r) => r.id !== id)
                      .map((r, i) => ({ ...r, order: i })),
                  }))
                }
              />
            )}

            {activeTab === 'settings' && (
              <SettingsView
                settings={state.settings}
                lang={lang}
                onUpdateTheme={(theme: ThemeMode) =>
                  setState((prev) => ({ ...prev, settings: { ...prev.settings, theme } }))
                }
                onUpdateAccent={(accent: AccentPalette) =>
                  setState((prev) => ({ ...prev, settings: { ...prev.settings, accent } }))
                }
                onUpdateLanguage={(language: Language) =>
                  setState((prev) => ({ ...prev, settings: { ...prev.settings, language } }))
                }
                onUpdateReminders={(reminders: AppSettings['reminders']) =>
                  setState((prev) => ({ ...prev, settings: { ...prev.settings, reminders } }))
                }
                onSetPin={(pinHash, recoveryCodeHash) =>
                  setState((prev) => ({
                    ...prev,
                    settings: {
                      ...prev.settings,
                      security: { pinHash, recoveryCodeHash },
                    },
                  }))
                }
                onDisablePin={() =>
                  setState((prev) => ({
                    ...prev,
                    settings: {
                      ...prev.settings,
                      security: { pinHash: null, recoveryCodeHash: null },
                    },
                  }))
                }
                onExportJson={() => {
                  const json = createBackupJson(state);
                  const blob = new Blob([json], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `day1-again-backup-${new Date().toISOString().slice(0, 10)}.json`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                onImportJson={(txt) => {
                  const imported = parseImportedBackup(txt, state.settings.security);
                  if (!imported) return false;
                  setState(imported);
                  return true;
                }}
                onDeleteAllData={() => {
                  const wiped = clearAllPersistedData();
                  setState(wiped);
                  setActiveTab('home');
                }}
                onOpenSupport={() => setShowSupportModal(true)}
              />
            )}
        </motion.div>
      </main>

      {/* Mobile Bottom Tab Bar (Fixed 62px height + safe area) */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-[62px] pb-safe backdrop-blur-xl bg-[var(--bg-surface-strong)] border-t border-[var(--border-glass)] grid grid-cols-5 items-center"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                active ? 'text-[var(--accent-solid)]' : 'text-[var(--text-muted)]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Modals */}
      {showAddModal && (
        <AddHabitModal
          lang={lang}
          initialHabit={editingHabit}
          onClose={() => {
            setShowAddModal(false);
            setEditingHabit(null);
          }}
          onSave={handleSaveHabit}
          onDeleteHabit={handleDeleteHabit}
        />
      )}

      {showRestartModal && activeHabit && (
        <RestartModal
          habit={activeHabit}
          lang={lang}
          onClose={() => setShowRestartModal(false)}
          onConfirmRestart={handleConfirmRestart}
        />
      )}

      {showSOSModal && (
        <CravingSOSModal
          lang={lang}
          reasons={state.reasons}
          onClose={() => setShowSOSModal(false)}
        />
      )}

      {showSupportModal && (
        <SupportModal lang={lang} onClose={() => setShowSupportModal(false)} />
      )}
    </div>
  );
}
