import type { AppDataBackup, AppSettings, Habit, MotivationReason, RewardItem, WidgetConfig } from '../types';
import { createSeedData } from '../data/seed';
import { fallbackHashString, validateBackupPayload } from './calculations';

const STORAGE_KEY = 'day1again_state_v1';
const DB_NAME = 'day1again_db';
const DB_STORE = 'state';

export interface PersistedAppState {
  habits: Habit[];
  activeHabitId: string;
  rewards: RewardItem[];
  reasons: MotivationReason[];
  widgets: WidgetConfig[];
  settings: AppSettings;
}

export async function hashSecret(value: string): Promise<string> {
  const normalized = value.trim().toUpperCase();
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const encoded = new TextEncoder().encode(`day1again:${normalized}`);
      const digest = await crypto.subtle.digest('SHA-256', encoded);
      const bytes = Array.from(new Uint8Array(digest));
      return 'sha256_' + bytes.map((b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {
    // fallback below
  }
  return fallbackHashString(`day1again:${normalized}`);
}

export function generateRecoveryCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const part = (len: number) =>
    Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `D1A-${part(4)}-${part(4)}`;
}

function saveToIndexedDB(state: PersistedAppState): void {
  if (typeof indexedDB === 'undefined') return;
  try {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(DB_STORE)) {
        db.createObjectStore(DB_STORE);
      }
    };
    req.onsuccess = () => {
      try {
        const db = req.result;
        const tx = db.transaction(DB_STORE, 'readwrite');
        tx.objectStore(DB_STORE).put(state, 'latest');
        tx.oncomplete = () => db.close();
      } catch {
        // ignore quota or closed errors
      }
    };
  } catch {
    // ignore
  }
}

export function loadPersistedState(): PersistedAppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedAppState>;
      if (parsed && Array.isArray(parsed.habits) && parsed.habits.length > 0) {
        const seed = createSeedData();
        return {
          habits: parsed.habits,
          activeHabitId:
            parsed.activeHabitId && parsed.habits.some((h) => h.id === parsed.activeHabitId)
              ? parsed.activeHabitId
              : parsed.habits[0].id,
          rewards: Array.isArray(parsed.rewards) ? parsed.rewards : seed.rewards,
          reasons: Array.isArray(parsed.reasons) ? parsed.reasons : seed.reasons,
          widgets: Array.isArray(parsed.widgets) && parsed.widgets.length > 0 ? parsed.widgets : seed.widgets,
          settings: {
            ...seed.settings,
            ...(parsed.settings ?? {}),
            reminders: {
              ...seed.settings.reminders,
              ...(parsed.settings?.reminders ?? {}),
            },
            security: {
              ...seed.settings.security,
              ...(parsed.settings?.security ?? {}),
            },
          },
        };
      }
    }
  } catch {
    // corrupted localStorage falls back to fresh seed
  }
  const initial = createSeedData();
  savePersistedState(initial);
  return initial;
}

export function savePersistedState(state: PersistedAppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota
  }
  saveToIndexedDB(state);
}

export function clearAllPersistedData(): PersistedAppState {
  try {
    localStorage.removeItem(STORAGE_KEY);
    if (typeof indexedDB !== 'undefined') {
      indexedDB.deleteDatabase(DB_NAME);
    }
  } catch {
    // ignore
  }
  const fresh = createSeedData();
  // When user explicitly deletes all data, give them a clean slate with 1 fresh starter habit or empty?
  // Let's keep onboardingCompleted true and empty habits list? Or a fresh Day 1 starter?
  // Providing an empty habits state that prompts "+ Add Habit" cleanly demonstrates empty state too!
  const wiped: PersistedAppState = {
    habits: [],
    activeHabitId: '',
    rewards: [],
    reasons: [],
    widgets: [],
    settings: {
      ...fresh.settings,
      onboardingCompleted: true,
    },
  };
  savePersistedState(wiped);
  return wiped;
}

export function createBackupJson(state: PersistedAppState): string {
  const { security: _sec, ...safeSettings } = state.settings;
  const payload: AppDataBackup = {
    version: 1,
    exportedAt: new Date().toISOString(),
    habits: state.habits,
    activeHabitId: state.activeHabitId,
    rewards: state.rewards,
    reasons: state.reasons,
    widgets: state.widgets,
    settings: safeSettings,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseImportedBackup(
  jsonText: string,
  currentSecurity: AppSettings['security']
): PersistedAppState | null {
  try {
    const raw = JSON.parse(jsonText);
    if (!validateBackupPayload(raw)) return null;
    const seed = createSeedData();
    return {
      habits: raw.habits,
      activeHabitId:
        raw.activeHabitId && raw.habits.some((h) => h.id === raw.activeHabitId)
          ? raw.activeHabitId
          : raw.habits[0].id,
      rewards: Array.isArray(raw.rewards) ? raw.rewards : seed.rewards,
      reasons: Array.isArray(raw.reasons) ? raw.reasons : seed.reasons,
      widgets: Array.isArray(raw.widgets) && raw.widgets.length > 0 ? raw.widgets : seed.widgets,
      settings: {
        ...seed.settings,
        ...(raw.settings ?? {}),
        onboardingCompleted: true,
        security: currentSecurity,
      },
    };
  } catch {
    return null;
  }
}
