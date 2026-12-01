import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';
import { getDailyQuote } from '../data/quotes';
import { calculateHabitStats, DEFAULT_MINUTES_PER_DAY } from './calculations';
import type { PersistedAppState } from './storage';

export interface WidgetDeepLinkPayload {
  screen: string;
  habitId?: string;
}

interface Day1WidgetBridgePlugin {
  syncWidgetData(options: { snapshotJson: string }): Promise<{ updated: boolean; activeWidgets: number }>;
  getLaunchAction(): Promise<WidgetDeepLinkPayload | Record<string, never>>;
  addListener(
    eventName: 'widgetDeepLink',
    listenerFunc: (payload: WidgetDeepLinkPayload) => void
  ): Promise<PluginListenerHandle>;
}

const Day1WidgetBridge = registerPlugin<Day1WidgetBridgePlugin>('Day1WidgetBridge');

export interface NativeWidgetSnapshot {
  habits: Array<{
    id: string;
    name: string;
    category: string;
    icon: string;
    quitStartMs: number;
    weeklySpending: number;
    currency: string;
    minutesSavedPerDay: number;
    goalDays: number;
    attemptNumber: number;
    bestStreakDays: number;
    attempts: Array<{ startMs: number; endMs: number }>;
  }>;
  activeHabitId: string;
  pinnedReason: string;
  quoteText: string;
  theme: string;
  accent: string;
  language: string;
  updatedAtMs: number;
}

export function buildWidgetSnapshot(
  state: PersistedAppState,
  nowMs: number = Date.now()
): NativeWidgetSnapshot {
  const lang = state.settings.language;
  const quote = getDailyQuote(new Date(nowMs));
  const sortedReasons = [...state.reasons].sort((a, b) => a.order - b.order);
  const pinned = sortedReasons.find((r) => r.pinned) ?? sortedReasons[0];

  return {
    habits: state.habits.map((h) => {
      const stats = calculateHabitStats(h, nowMs);
      const parsedStart = new Date(h.quitDate).getTime();
      return {
        id: h.id,
        name: h.name,
        category: h.category,
        icon: h.icon,
        quitStartMs: Number.isFinite(parsedStart) ? parsedStart : nowMs,
        weeklySpending: h.weeklySpending,
        currency: h.currency,
        minutesSavedPerDay: h.minutesSavedPerDay ?? DEFAULT_MINUTES_PER_DAY[h.category] ?? 30,
        goalDays: h.goalDays ?? 30,
        attemptNumber: h.attemptNumber,
        bestStreakDays: stats.longestStreakDays,
        attempts: h.attempts
          .map((a) => ({
            startMs: new Date(a.startDate).getTime(),
            endMs: new Date(a.endDate).getTime(),
          }))
          .filter((a) => Number.isFinite(a.startMs) && Number.isFinite(a.endMs) && a.endMs > a.startMs),
      };
    }),
    activeHabitId: state.activeHabitId,
    pinnedReason: pinned?.text ?? '',
    quoteText: lang === 'bn' ? quote.bn : quote.en,
    theme: state.settings.theme,
    accent: state.settings.accent,
    language: lang,
    updatedAtMs: nowMs,
  };
}

export async function syncStateToNativeWidgets(
  state: PersistedAppState
): Promise<{ updated: boolean; activeWidgets: number }> {
  const snapshot = buildWidgetSnapshot(state, Date.now());
  const snapshotJson = JSON.stringify(snapshot);

  if (!Capacitor.isNativePlatform()) {
    return { updated: false, activeWidgets: 0 };
  }

  try {
    return await Day1WidgetBridge.syncWidgetData({ snapshotJson });
  } catch {
    return { updated: false, activeWidgets: 0 };
  }
}

export function subscribeWidgetDeepLinks(
  onNavigate: (payload: WidgetDeepLinkPayload) => void
): () => void {
  let handle: PluginListenerHandle | null = null;
  let active = true;

  // Support query-string deep link testing in browser as well (?screen=sos&habitId=...)
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const screen = params.get('screen');
    const habitId = params.get('habitId') ?? undefined;
    if (screen) {
      onNavigate({ screen, habitId });
    }
  }

  if (Capacitor.isNativePlatform()) {
    Day1WidgetBridge.getLaunchAction()
      .then((res) => {
        if (active && res && 'screen' in res && res.screen) {
          onNavigate({ screen: res.screen, habitId: res.habitId });
        }
      })
      .catch(() => {});

    Day1WidgetBridge.addListener('widgetDeepLink', (payload) => {
      if (active && payload?.screen) {
        onNavigate(payload);
      }
    })
      .then((h) => {
        if (!active) {
          h.remove().catch(() => {});
        } else {
          handle = h;
        }
      })
      .catch(() => {});
  }

  return () => {
    active = false;
    if (handle) {
      handle.remove().catch(() => {});
    }
  };
}
