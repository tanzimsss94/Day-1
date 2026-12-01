import { useEffect, useState } from 'react';
import { Download, Smartphone } from 'lucide-react';
import type { Language } from '../types';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return { isInstallable: !!deferredPrompt, isInstalled, isIOS, install };
}

export function PWAInstallButton({ lang }: { lang: Language }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const isBn = lang === 'bn';

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="min-h-[44px] px-4 rounded-2xl accent-gradient text-white text-xs font-semibold flex items-center gap-2 shadow-sm"
      >
        <Download className="w-4 h-4" />
        <span>{isBn ? 'অ্যাপ ইনস্টল করুন' : 'Install App'}</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className="min-h-[44px] px-4 rounded-2xl glass-card text-xs font-semibold flex items-center gap-2 hover:opacity-90"
      >
        <Smartphone className="w-4 h-4 text-[var(--accent-solid)]" />
        <span>{isBn ? 'ফোনে ইনস্টল / APK গাইড' : 'Install on Phone / APK'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full sm:max-w-md glass-strong rounded-t-3xl sm:rounded-3xl p-6 space-y-3">
            <h3 className="font-display text-lg font-bold">
              {isBn ? 'ফোনে ইনস্টল ও APK তৈরি' : 'Install on Phone or Build APK'}
            </h3>
            {isIOS ? (
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {isBn
                  ? '১. Safari ব্রাউজারের Share বাটনে ট্যাপ করুন।\n২. "Add to Home Screen" বেছে নিন।'
                  : '1. Tap the Share button in Safari.\n2. Select "Add to Home Screen" to install Day 1 Again.'}
              </p>
            ) : (
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {isBn
                  ? 'Android Chrome থেকে সরাসরি "Add to Home screen / Install app" চাপুন, অথবা প্রোজেক্টের android/ ফোল্ডার বা PWABuilder থেকে APK তৈরি করুন।'
                  : 'Tap Chrome menu → "Install app" on Android for instant app installation, or build an Android APK from the included Capacitor /android project.'}
              </p>
            )}
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[44px] rounded-xl accent-gradient text-white text-xs font-semibold"
            >
              {isBn ? 'বন্ধ করুন' : 'Got It'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
