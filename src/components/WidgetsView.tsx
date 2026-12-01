import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
  Battery,
  Check,
  Plus,
  Save,
  Smartphone,
  Trash2,
  Wifi,
  X,
} from 'lucide-react';
import type {
  AccentPalette,
  Habit,
  Language,
  MotivationReason,
  WidgetBgStyle,
  WidgetConfig,
  WidgetSize,
  WidgetType,
} from '../types';
import { ACCENT_PALETTES, WIDGET_CATALOG, getText } from '../data/i18n';
import { AppIconBadge } from './AppIconBadge';
import { WidgetRenderer } from './WidgetRenderer';

interface WidgetsViewProps {
  habits: Habit[];
  reasons: MotivationReason[];
  widgets: WidgetConfig[];
  nowMs: number;
  lang: Language;
  defaultAccent: AccentPalette;
  onSaveLayout: (widgets: WidgetConfig[]) => void;
  onTriggerSOS: () => void;
}

const SIZES: WidgetSize[] = ['2x2', '4x2', '4x4'];
const BG_STYLES: Array<{ id: WidgetBgStyle; label: string }> = [
  { id: 'glass', label: 'Glass' },
  { id: 'gradient', label: 'Gradient' },
  { id: 'solid', label: 'Solid' },
  { id: 'minimal', label: 'Minimal' },
];

export function WidgetsView({
  habits,
  reasons,
  widgets,
  nowMs,
  lang,
  defaultAccent,
  onSaveLayout,
  onTriggerSOS,
}: WidgetsViewProps) {
  const t = getText(lang);
  const [selectedType, setSelectedType] = useState<WidgetType>('streak-ring');
  const [size, setSize] = useState<WidgetSize>('2x2');
  const [habitId, setHabitId] = useState<string>(habits[0]?.id ?? '');
  const [accent, setAccent] = useState<AccentPalette>(defaultAccent);
  const [bgStyle, setBgStyle] = useState<WidgetBgStyle>('glass');
  const [layoutSavedFlag, setLayoutSavedFlag] = useState(false);
  const [showAddHomeModal, setShowAddHomeModal] = useState(false);

  const previewConfig: WidgetConfig = {
    id: 'preview-active',
    type: selectedType,
    size,
    habitId: habitId || habits[0]?.id || '',
    accent,
    bgStyle,
  };

  const handleAddWidgetToPhone = () => {
    const newWidget: WidgetConfig = {
      ...previewConfig,
      id: `w-${Date.now()}`,
    };
    onSaveLayout([...widgets, newWidget]);
  };

  const handleMoveWidget = (id: string, dir: 'up' | 'down') => {
    const idx = widgets.findIndex((w) => w.id === id);
    if (idx < 0) return;
    const swapIdx = dir === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= widgets.length) return;
    const copy = [...widgets];
    [copy[idx], copy[swapIdx]] = [copy[swapIdx], copy[idx]];
    onSaveLayout(copy);
  };

  const handleRemoveWidget = (id: string) => {
    onSaveLayout(widgets.filter((w) => w.id !== id));
  };

  const handleSaveExplicit = () => {
    onSaveLayout(widgets);
    setLayoutSavedFlag(true);
    setTimeout(() => setLayoutSavedFlag(false), 1800);
  };

  const clockStr = new Date(nowMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">{t.widgets.title}</h1>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">{t.widgets.subtitle}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSaveExplicit}
            className="min-h-[44px] px-4 rounded-2xl glass-card text-xs font-semibold flex items-center gap-1.5"
          >
            {layoutSavedFlag ? <Check className="w-4 h-4 text-emerald-400" /> : <Save className="w-4 h-4" />}
            <span>{layoutSavedFlag ? t.widgets.layoutSaved : t.widgets.saveLayout}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAddHomeModal(true)}
            className="min-h-[44px] px-4 rounded-2xl accent-gradient text-white text-xs font-semibold flex items-center gap-1.5 shadow-md"
          >
            <Smartphone className="w-4 h-4" />
            <span>{t.widgets.addToHome}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Widget Designer + 13 Designs Catalog */}
        <div className="lg:col-span-7 space-y-5">
          {/* Live Configurator */}
          <section className="glass-strong rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display font-bold text-base">{t.widgets.customize}</h2>
              <button
                type="button"
                onClick={handleAddWidgetToPhone}
                className="min-h-[40px] px-3.5 rounded-xl accent-gradient text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>{t.widgets.addToMockup}</span>
              </button>
            </div>

            {/* Live isolated preview */}
            <div className="rounded-3xl p-5 bg-gradient-to-br from-slate-900 via-indigo-950/90 to-slate-900 border border-white/10">
              <div className="grid grid-cols-4 gap-3 max-w-md mx-auto">
                <WidgetRenderer
                  config={previewConfig}
                  habits={habits}
                  reasons={reasons}
                  nowMs={nowMs}
                  lang={lang}
                  onTriggerSOS={onTriggerSOS}
                />
              </div>
            </div>

            {/* Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <span className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                  {t.widgets.size}
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {SIZES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSize(s)}
                      className={`min-h-[40px] rounded-xl text-xs font-mono-num font-semibold ${
                        size === s ? 'accent-gradient text-white' : 'glass-card text-[var(--text-secondary)]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                  {t.widgets.habit}
                  <select
                    value={habitId}
                    onChange={(e) => setHabitId(e.target.value)}
                    className="mt-1.5 w-full min-h-[40px] px-3 rounded-xl glass-card text-xs font-medium"
                  >
                    {habits.map((h) => (
                      <option key={h.id} value={h.id} className="bg-slate-900 text-white">
                        {h.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div>
                <span className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                  {t.widgets.bgStyle}
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {BG_STYLES.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setBgStyle(st.id)}
                      className={`min-h-[40px] rounded-xl text-[11px] font-semibold ${
                        bgStyle === st.id ? 'accent-gradient text-white' : 'glass-card text-[var(--text-secondary)]'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                  {t.widgets.accent}
                </span>
                <div className="flex items-center gap-2 pt-1">
                  {ACCENT_PALETTES.map((pal) => (
                    <button
                      key={pal.id}
                      type="button"
                      aria-label={pal.nameEn}
                      onClick={() => setAccent(pal.id)}
                      className={`w-8 h-8 rounded-full transition-transform ${
                        accent === pal.id ? 'scale-115 ring-2 ring-white' : 'opacity-75 hover:opacity-100'
                      }`}
                      style={{ background: pal.swatch }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 13 Designs Catalog */}
          <section className="glass-strong rounded-3xl p-5 sm:p-6">
            <h2 className="font-display font-bold text-base mb-3.5">{t.widgets.chooseDesign}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {WIDGET_CATALOG.map((item) => {
                const active = selectedType === item.type;
                return (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => setSelectedType(item.type)}
                    className={`min-h-[58px] p-3.5 rounded-2xl text-left transition-all ${
                      active
                        ? 'accent-gradient text-white shadow-md'
                        : 'glass-card hover:opacity-95'
                    }`}
                  >
                    <p className="font-display font-bold text-sm">
                      {lang === 'bn' ? item.nameBn : item.nameEn}
                    </p>
                    <p className={`text-xs mt-0.5 ${active ? 'text-white/85' : 'text-[var(--text-muted)]'}`}>
                      {lang === 'bn' ? item.descBn : item.descEn}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right: Realistic Phone Home-Screen Mockup */}
        <section className="lg:col-span-5 flex flex-col items-center">
          <h2 className="font-display font-bold text-base mb-3 self-start lg:self-center">
            {t.widgets.phonePreview}
          </h2>

          {/* Phone Frame */}
          <div className="w-full max-w-[360px] rounded-[46px] p-3 bg-slate-950 border-[3px] border-white/15 shadow-2xl relative overflow-hidden">
            {/* Wallpaper gradient */}
            <div
              className="rounded-[36px] min-h-[620px] p-4 flex flex-col justify-between relative overflow-hidden"
              style={{
                background:
                  'radial-gradient(circle at 18% 15%, rgba(56,189,248,0.34), transparent 45%), radial-gradient(circle at 85% 75%, rgba(168,85,247,0.28), transparent 48%), #0b1120',
              }}
            >
              {/* Status Bar */}
              <div className="flex items-center justify-between text-white text-xs font-semibold px-2 pt-1 pb-3">
                <span className="font-mono-num">{clockStr}</span>
                <div className="w-20 h-5 rounded-full bg-black/85" aria-hidden="true" />
                <div className="flex items-center gap-1.5">
                  <Wifi className="w-3.5 h-3.5" />
                  <Battery className="w-4 h-4" />
                </div>
              </div>

              {/* Widget Grid inside Phone */}
              <div className="flex-1 overflow-y-auto space-y-3 py-1">
                {widgets.length === 0 ? (
                  <div className="h-48 rounded-3xl border border-dashed border-white/25 flex items-center justify-center text-xs text-white/65 text-center px-4">
                    Select any widget design on the left and tap “Pin to Phone Preview”.
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-2.5">
                    {widgets.map((w, idx) => (
                      <div
                        key={w.id}
                        className={`${
                          w.size === '2x2' ? 'col-span-2' : 'col-span-4'
                        } relative group`}
                      >
                        <div className="grid grid-cols-4">
                          <WidgetRenderer
                            config={w}
                            habits={habits}
                            reasons={reasons}
                            nowMs={nowMs}
                            lang={lang}
                            onTriggerSOS={onTriggerSOS}
                          />
                        </div>

                        {/* Reorder / Remove Overlay Controls */}
                        <div className="mt-1 flex items-center justify-end gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => handleMoveWidget(w.id, 'up')}
                            aria-label="Move widget earlier"
                            className="w-7 h-7 rounded-lg bg-black/50 text-white flex items-center justify-center disabled:opacity-30"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === widgets.length - 1}
                            onClick={() => handleMoveWidget(w.id, 'down')}
                            aria-label="Move widget later"
                            className="w-7 h-7 rounded-lg bg-black/50 text-white flex items-center justify-center disabled:opacity-30"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveWidget(w.id)}
                            aria-label={t.widgets.removeFromMockup}
                            className="w-7 h-7 rounded-lg bg-rose-500/70 text-white flex items-center justify-center"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Simulated OS Dock */}
              <div className="mt-3 rounded-3xl bg-white/12 backdrop-blur-md p-2.5 grid grid-cols-4 gap-2 items-center">
                <AppIconBadge className="h-10 w-10 rounded-2xl mx-auto shadow-md" alt="Day 1 Again" />
                {['#34d399', '#818cf8', '#fb7185'].map((c, i) => (
                  <div
                    key={i}
                    className="h-10 rounded-2xl mx-auto w-10 opacity-85"
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Add to Home Screen Simulated Modal */}
      {showAddHomeModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full sm:max-w-md glass-strong rounded-t-3xl sm:rounded-3xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">{t.widgets.nativeNoteTitle}</h2>
              <button
                type="button"
                onClick={() => setShowAddHomeModal(false)}
                aria-label="Close preview notice"
                className="min-w-[44px] min-h-[44px] rounded-xl glass-card flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-3xl p-4 bg-slate-950/70 border border-white/10">
              <div className="grid grid-cols-4">
                <WidgetRenderer
                  config={previewConfig}
                  habits={habits}
                  reasons={reasons}
                  nowMs={nowMs}
                  lang={lang}
                  onTriggerSOS={onTriggerSOS}
                />
              </div>
            </div>

            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              {lang === 'bn'
                ? 'Android অ্যাপে ৯টি রিয়েল হোম-স্ক্রিন উইজেট অন্তর্ভুক্ত আছে। ফোনের হোম স্ক্রিনে চেপে ধরে (Long-press) → Widgets → "Day 1 Again" থেকে আপনার পছন্দের উইজেট যোগ করুন এবং থিম/রং কাস্টমাইজ করুন।'
                : '9 real Android home-screen widgets are included in the APK! Long-press your Android home screen → Widgets → "Day 1 Again" to place Streak Ring, Money Saved, Time Reclaimed, Next Trophy, Daily Quote, Anchor Reason, Craving SOS, Multi-Habit, or Weekly Chart widgets.'}
            </p>

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => {
                  handleAddWidgetToPhone();
                  setShowAddHomeModal(false);
                }}
                className="flex-1 min-h-[46px] rounded-2xl accent-gradient text-white text-xs font-semibold"
              >
                {t.widgets.addToMockup}
              </button>
              <button
                type="button"
                onClick={() => setShowAddHomeModal(false)}
                className="min-h-[46px] px-4 rounded-2xl glass-card text-xs font-semibold"
              >
                {lang === 'bn' ? 'বন্ধ করুন' : 'Close'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
