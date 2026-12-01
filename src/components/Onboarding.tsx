import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Heart, ShieldCheck, Sunrise } from 'lucide-react';
import type { Language } from '../types';
import { getText } from '../data/i18n';
import { AppIconBadge } from './AppIconBadge';

interface OnboardingProps {
  lang: Language;
  onToggleLanguage: () => void;
  onComplete: () => void;
}

export function Onboarding({ lang, onToggleLanguage, onComplete }: OnboardingProps) {
  const [step, setStep] = useState(0);
  const t = getText(lang);
  const slides = t.onboarding.slides;
  const icons = [Sunrise, Heart, ShieldCheck];
  const SlideIcon = icons[step] ?? Sunrise;

  const handleNext = () => {
    if (step < slides.length - 1) {
      setStep((s) => s + 1);
    } else {
      onComplete();
    }
  };

  return (
    <div className="min-h-dvh flex flex-col justify-between px-6 py-8 max-w-2xl mx-auto relative">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <AppIconBadge className="w-8 h-8 rounded-xl" alt="" />
          <span className="font-display font-bold text-lg tracking-tight">{t.brand}</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleLanguage}
            className="min-h-[44px] px-3 rounded-xl glass-card text-xs font-medium hover:opacity-90 transition-opacity"
          >
            {lang === 'en' ? 'বাংলা' : 'English'}
          </button>
          <button
            type="button"
            onClick={onComplete}
            className="min-h-[44px] px-3 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
          >
            {t.onboarding.skip}
          </button>
        </div>
      </div>

      {/* Main Slide Card */}
      <div className="my-auto py-8">
        <motion.div
          key={`${lang}-${step}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="glass-strong rounded-3xl p-8 sm:p-10 text-center flex flex-col items-center"
        >
          {step === 0 ? (
            <AppIconBadge className="w-20 h-20 rounded-2xl shadow-lg mb-7" alt="Day 1 Again icon" />
          ) : (
            <div className="w-20 h-20 rounded-2xl accent-gradient flex items-center justify-center text-white shadow-lg mb-7">
              <SlideIcon className="w-10 h-10" />
            </div>
          )}

            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-balance">
              {slides[step].title}
            </h1>

            <p className="mt-4 text-base text-[var(--text-secondary)] leading-relaxed max-w-md">
              {slides[step].body}
            </p>
          </motion.div>

        {/* Progress dots */}
        <div className="flex items-center justify-center gap-2 mt-6">
          {slides.map((_, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Slide ${idx + 1}`}
              onClick={() => setStep(idx)}
              className={`h-2 rounded-full transition-all min-w-[16px] ${
                idx === step ? 'w-8 accent-gradient' : 'w-2 bg-slate-500/30'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="pb-safe">
        <button
          type="button"
          onClick={handleNext}
          className="w-full min-h-[52px] rounded-2xl accent-gradient text-white font-semibold text-base flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition-transform"
        >
          <span>{step === slides.length - 1 ? t.onboarding.start : t.onboarding.next}</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
