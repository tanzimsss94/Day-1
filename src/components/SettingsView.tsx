import { useRef, useState } from 'react';
import {
  Bell,
  Download,
  Globe,
  HeartHandshake,
  KeyRound,
  Lock,
  Palette,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import type { AccentPalette, AppSettings, Language, ThemeMode } from '../types';
import { ACCENT_PALETTES, THEME_OPTIONS, getText } from '../data/i18n';
import { generateRecoveryCode, hashSecret } from '../utils/storage';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsViewProps {
  settings: AppSettings;
  lang: Language;
  onUpdateTheme: (theme: ThemeMode) => void;
  onUpdateAccent: (accent: AccentPalette) => void;
  onUpdateLanguage: (lang: Language) => void;
  onUpdateReminders: (reminders: AppSettings['reminders']) => void;
  onSetPin: (pinHash: string, recoveryCodeHash: string) => void;
  onDisablePin: () => void;
  onExportJson: () => void;
  onImportJson: (text: string) => boolean;
  onDeleteAllData: () => void;
  onOpenSupport: () => void;
}

export function SettingsView({
  settings,
  lang,
  onUpdateTheme,
  onUpdateAccent,
  onUpdateLanguage,
  onUpdateReminders,
  onSetPin,
  onDisablePin,
  onExportJson,
  onImportJson,
  onDeleteAllData,
  onOpenSupport,
}: SettingsViewProps) {
  const t = getText(lang);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [newPin, setNewPin] = useState('');
  const [generatedRecovery, setGeneratedRecovery] = useState<string | null>(null);
  const [pinMsg, setPinMsg] = useState('');
  const [notifyMsg, setNotifyMsg] = useState('');
  const [importMsg, setImportMsg] = useState('');
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);

  const handleSavePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4}$/.test(newPin)) {
      setPinMsg(lang === 'bn' ? 'সঠিক ৪-সংখ্যার পিন দিন।' : 'Please enter exactly 4 digits.');
      return;
    }
    const recovery = generateRecoveryCode();
    const pHash = await hashSecret(newPin);
    const rHash = await hashSecret(recovery);
    onSetPin(pHash, rHash);
    setGeneratedRecovery(recovery);
    setNewPin('');
    setPinMsg(lang === 'bn' ? 'পিন চালু হয়েছে!' : 'PIN lock enabled.');
  };

  const handleTestBrowserNotify = async () => {
    if (typeof Notification === 'undefined') {
      setNotifyMsg(
        lang === 'bn'
          ? 'এই ব্রাউজারে নোটিফিকেশন সমর্থিত নয়—অ্যাপের ভেতরের রিমাইন্ডার সক্রিয় আছে।'
          : 'Browser notifications unavailable here—in-app reminders remain active.'
      );
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      if (perm === 'granted') {
        new Notification('Day 1 Again', {
          body:
            lang === 'bn'
              ? 'একটি শান্ত মুহূর্ত নিন—আজকের দিনটি কেবল আপনার।'
              : 'Take a gentle breath—today belongs to you.',
        });
        setNotifyMsg(lang === 'bn' ? 'টেস্ট নোটিফিকেশন পাঠানো হয়েছে।' : 'Test notification sent.');
      } else {
        setNotifyMsg(
          lang === 'bn'
            ? 'অনুমতি দেওয়া হয়নি। অ্যাপের ভেতরের রিমাইন্ডার চালু থাকবে।'
            : 'Permission not granted. In-app reminders will still appear.'
        );
      }
    } catch {
      setNotifyMsg('In-app reminders active.');
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const txt = await file.text();
    const ok = onImportJson(txt);
    setImportMsg(
      ok
        ? lang === 'bn'
          ? 'ব্যাকআপ সফলভাবে ইমপোর্ট হয়েছে!'
          : 'Backup imported successfully.'
        : lang === 'bn'
        ? 'ভুল ব্যাকআপ ফাইল।'
        : 'Invalid backup file format.'
    );
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold">{t.settings.title}</h1>
        <p className="mt-1 text-xs text-[var(--text-muted)] flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{t.settings.localNote}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Theme & Accent Palette */}
        <section className="lg:col-span-6 glass-strong rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-[var(--accent-solid)]" />
            <h2 className="font-display font-bold text-base">{t.settings.appearance}</h2>
          </div>

          <div>
            <span className="block text-xs font-medium text-[var(--text-muted)] mb-2">
              {t.settings.themeMode}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {THEME_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateTheme(opt.id)}
                  className={`min-h-[44px] px-3 rounded-2xl text-xs font-semibold transition-all ${
                    settings.theme === opt.id
                      ? 'accent-gradient text-white shadow-md'
                      : 'glass-card text-[var(--text-secondary)]'
                  }`}
                >
                  {lang === 'bn' ? opt.bn : opt.en}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-[var(--text-muted)] mb-2">
              {t.settings.accentPalette}
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {ACCENT_PALETTES.map((pal) => {
                const active = settings.accent === pal.id;
                return (
                  <button
                    key={pal.id}
                    type="button"
                    onClick={() => onUpdateAccent(pal.id)}
                    className={`min-h-[48px] px-3 rounded-2xl glass-card flex items-center gap-2.5 text-left transition-all ${
                      active ? 'ring-2 ring-[var(--accent-solid)]' : ''
                    }`}
                  >
                    <span
                      className="w-6 h-6 rounded-full shrink-0"
                      style={{ background: pal.swatch }}
                    />
                    <span className="text-xs font-semibold truncate">
                      {lang === 'bn' ? pal.nameBn : pal.nameEn}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Language Toggle */}
          <div className="pt-2 border-t border-[var(--border-glass)]">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-[var(--accent-solid)]" />
                <span className="text-sm font-semibold">{t.settings.language}</span>
              </div>
              <div className="flex items-center gap-1 p-1 rounded-xl glass-card">
                <button
                  type="button"
                  onClick={() => onUpdateLanguage('en')}
                  className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold ${
                    lang === 'en' ? 'accent-gradient text-white' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateLanguage('bn')}
                  className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold ${
                    lang === 'bn' ? 'accent-gradient text-white' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  বাংলা
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Reminders & PIN Lock */}
        <section className="lg:col-span-6 space-y-5">
          {/* Reminders */}
          <div className="glass-strong rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-[var(--accent-solid)]" />
              <h2 className="font-display font-bold text-base">{t.settings.reminders}</h2>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-sm">{t.settings.enableReminders}</span>
              <button
                type="button"
                role="switch"
                aria-checked={settings.reminders.enabled}
                onClick={() =>
                  onUpdateReminders({
                    ...settings.reminders,
                    enabled: !settings.reminders.enabled,
                  })
                }
                className={`w-12 h-7 rounded-full p-1 transition-colors ${
                  settings.reminders.enabled ? 'accent-gradient' : 'bg-slate-500/30'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                    settings.reminders.enabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between gap-3">
              <label htmlFor="checkin-time" className="text-sm text-[var(--text-secondary)]">
                {t.settings.reminderTime}
              </label>
              <input
                id="checkin-time"
                type="time"
                value={settings.reminders.dailyCheckInTime}
                onChange={(e) =>
                  onUpdateReminders({ ...settings.reminders, dailyCheckInTime: e.target.value })
                }
                className="min-h-[40px] px-3 rounded-xl glass-card text-sm font-mono-num"
              />
            </div>

            <button
              type="button"
              onClick={handleTestBrowserNotify}
              className="min-h-[44px] w-full rounded-xl glass-card text-xs font-semibold hover:opacity-90"
            >
              {t.settings.browserNotify}
            </button>
            {notifyMsg && <p className="text-xs text-[var(--text-muted)]">{notifyMsg}</p>}
          </div>

          {/* PIN Lock */}
          <div className="glass-strong rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-[var(--accent-solid)]" />
              <h2 className="font-display font-bold text-base">{t.settings.pinLock}</h2>
            </div>

            {!settings.security.pinHash ? (
              <form onSubmit={handleSavePin} className="flex gap-2">
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="4-digit PIN"
                  className="flex-1 min-h-[44px] px-3.5 rounded-xl glass-card text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-[var(--accent-solid)]"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-4 rounded-xl accent-gradient text-white text-xs font-semibold"
                >
                  {t.settings.setPin}
                </button>
              </form>
            ) : (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => {
                    onDisablePin();
                    setGeneratedRecovery(null);
                    setPinMsg('');
                  }}
                  className="min-h-[44px] w-full rounded-xl glass-card text-xs font-semibold text-rose-400"
                >
                  {t.settings.removePin}
                </button>
              </div>
            )}

            {pinMsg && <p className="text-xs text-emerald-400">{pinMsg}</p>}

            {generatedRecovery && (
              <div className="p-3.5 rounded-2xl glass-card space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                  <KeyRound className="w-4 h-4" />
                  <span>{t.settings.recoveryNote}</span>
                </div>
                <p className="font-mono-num text-base font-bold tracking-wider select-all">
                  {generatedRecovery}
                </p>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Backup & Support Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 glass-strong rounded-3xl p-5 sm:p-6 space-y-4">
          <h2 className="font-display font-bold text-base">{t.settings.backup}</h2>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onExportJson}
              className="min-h-[44px] px-4 rounded-2xl accent-gradient text-white text-xs font-semibold flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>{t.settings.exportJson}</span>
            </button>

            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="min-h-[44px] px-4 rounded-2xl glass-card text-xs font-semibold flex items-center gap-2"
            >
              <Upload className="w-4 h-4" />
              <span>{t.settings.importJson}</span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => {
                if (!confirmDeleteAll) {
                  setConfirmDeleteAll(true);
                } else {
                  onDeleteAllData();
                  setConfirmDeleteAll(false);
                }
              }}
              className="min-h-[44px] px-4 rounded-2xl glass-card text-xs font-semibold text-rose-400 flex items-center gap-2 hover:bg-rose-500/10"
            >
              <Trash2 className="w-4 h-4" />
              <span>{confirmDeleteAll ? t.settings.deleteConfirm : t.settings.deleteAll}</span>
            </button>
            <PWAInstallButton lang={lang} />
          </div>

          {importMsg && <p className="text-xs text-[var(--accent-solid)]">{importMsg}</p>}
        </section>

        <section className="lg:col-span-5 glass-strong rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex items-start gap-3">
            <HeartHandshake className="w-6 h-6 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display font-bold text-base">{t.settings.supportTitle}</h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                {t.settings.supportBody}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenSupport}
            className="min-h-[44px] w-full rounded-2xl glass-card text-xs font-semibold text-[var(--accent-solid)]"
          >
            {t.settings.openSupport}
          </button>
        </section>
      </div>
    </div>
  );
}
