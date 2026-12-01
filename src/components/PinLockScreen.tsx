import { useState } from 'react';
import { Delete, KeyRound } from 'lucide-react';
import type { Language } from '../types';
import { hashSecret } from '../utils/storage';
import { AppIconBadge } from './AppIconBadge';

interface PinLockScreenProps {
  pinHash: string;
  recoveryCodeHash: string | null;
  lang: Language;
  onUnlock: () => void;
  onResetPinWithRecovery: () => void;
}

export function PinLockScreen({
  pinHash,
  recoveryCodeHash,
  lang,
  onUnlock,
  onResetPinWithRecovery,
}: PinLockScreenProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [recoveryInput, setRecoveryInput] = useState('');

  const handleDigit = async (digit: string) => {
    if (pin.length >= 4) return;
    const next = pin + digit;
    setPin(next);
    setError('');

    if (next.length === 4) {
      const hashed = await hashSecret(next);
      if (hashed === pinHash) {
        onUnlock();
      } else {
        setError(lang === 'bn' ? 'পিন মেলেনি, আবার চেষ্টা করুন।' : 'Incorrect PIN. Please try again.');
        setTimeout(() => setPin(''), 350);
      }
    }
  };

  const handleRecoverySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recoveryCodeHash) return;
    const hashed = await hashSecret(recoveryInput);
    if (hashed === recoveryCodeHash) {
      onResetPinWithRecovery();
      onUnlock();
    } else {
      setError(
        lang === 'bn'
          ? 'রিকভারি কোডটি সঠিক নয়।'
          : 'Recovery code did not match. Check capitalization and dashes.'
      );
    }
  };

  return (
    <div className="min-h-dvh flex items-center justify-center px-6 py-10">
      <div className="w-full max-w-sm glass-strong rounded-3xl p-7 text-center">
        {recoveryMode ? (
          <div className="w-14 h-14 mx-auto rounded-2xl accent-gradient flex items-center justify-center text-white mb-4">
            <KeyRound className="w-7 h-7" />
          </div>
        ) : (
          <div className="mb-4 flex justify-center">
            <AppIconBadge className="w-14 h-14 rounded-2xl shadow-lg" alt="Day 1 Again" />
          </div>
        )}

        <h1 className="font-display text-xl font-bold">
          {recoveryMode
            ? lang === 'bn'
              ? 'রিকভারি কোড ব্যবহার করুন'
              : 'Unlock with Recovery Code'
            : lang === 'bn'
            ? 'Day 1 Again লক করা আছে'
            : 'Day 1 Again is Locked'}
        </h1>

        {!recoveryMode ? (
          <>
            <p className="mt-1.5 text-sm text-[var(--text-muted)]">
              {lang === 'bn' ? 'আপনার ৪-সংখ্যার পিন লিখুন' : 'Enter your 4-digit PIN'}
            </p>

            {/* PIN Dots */}
            <div className="flex items-center justify-center gap-4 my-6" aria-label="PIN progress">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className={`w-4 h-4 rounded-full border transition-all ${
                    idx < pin.length
                      ? 'accent-gradient border-transparent scale-110'
                      : 'border-[var(--border-glass)] bg-white/5'
                  }`}
                />
              ))}
            </div>

            {error && <p className="text-xs text-rose-400 mb-4">{error}</p>}

            {/* Keypad */}
            <div className="grid grid-cols-3 gap-3 max-w-[260px] mx-auto">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => handleDigit(d)}
                  className="h-14 rounded-2xl glass-card font-display text-xl font-semibold hover:opacity-90 active:scale-95 transition-transform"
                >
                  {d}
                </button>
              ))}
              <div />
              <button
                type="button"
                onClick={() => handleDigit('0')}
                className="h-14 rounded-2xl glass-card font-display text-xl font-semibold hover:opacity-90 active:scale-95 transition-transform"
              >
                0
              </button>
              <button
                type="button"
                aria-label="Backspace"
                onClick={() => setPin((p) => p.slice(0, -1))}
                className="h-14 rounded-2xl glass-card flex items-center justify-center hover:opacity-90 active:scale-95 transition-transform"
              >
                <Delete className="w-5 h-5" />
              </button>
            </div>

            {recoveryCodeHash && (
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setRecoveryMode(true);
                }}
                className="mt-6 min-h-[44px] text-xs font-medium text-[var(--accent-solid)] hover:underline"
              >
                {lang === 'bn' ? 'পিন ভুলে গেছেন? রিকভারি কোড ব্যবহার করুন' : 'Forgot PIN? Use recovery code'}
              </button>
            )}
          </>
        ) : (
          <form onSubmit={handleRecoverySubmit} className="mt-5 space-y-4 text-left">
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              {lang === 'bn' ? 'আপনার সেভ করা রিকভারি কোড' : 'Your saved recovery code (e.g. D1A-XXXX-XXXX)'}
              <input
                type="text"
                value={recoveryInput}
                onChange={(e) => setRecoveryInput(e.target.value)}
                placeholder="D1A-XXXX-XXXX"
                className="mt-1.5 w-full min-h-[44px] px-3.5 rounded-xl glass-card text-sm font-mono-num uppercase focus:outline-none focus:ring-2 focus:ring-[var(--accent-solid)]"
                required
              />
            </label>

            {error && <p className="text-xs text-rose-400">{error}</p>}

            <button
              type="submit"
              className="w-full min-h-[46px] rounded-xl accent-gradient text-white font-semibold text-sm"
            >
              {lang === 'bn' ? 'পিন রিসেট ও আনলক করুন' : 'Verify & Disable PIN'}
            </button>

            <button
              type="button"
              onClick={() => {
                setError('');
                setRecoveryMode(false);
              }}
              className="w-full min-h-[44px] text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              {lang === 'bn' ? 'পিনে ফিরে যান' : 'Back to PIN keypad'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
