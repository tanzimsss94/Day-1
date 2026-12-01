import { motion } from 'motion/react';
import { HeartHandshake, PhoneCall, Users, X } from 'lucide-react';
import type { Language } from '../types';

interface SupportModalProps {
  lang: Language;
  onClose: () => void;
}

export function SupportModal({ lang, onClose }: SupportModalProps) {
  const isBn = lang === 'bn';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="support-modal-title"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        className="w-full sm:max-w-md glass-strong rounded-t-3xl sm:rounded-3xl p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl accent-gradient flex items-center justify-center text-white">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <h2 id="support-modal-title" className="font-display text-lg font-bold">
              {isBn ? 'আপনি একা নন' : 'You Don’t Have to Carry This Alone'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close support dialog"
            className="min-w-[44px] min-h-[44px] rounded-xl glass-card flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          {isBn
            ? 'এই অ্যাপটি আপনার দৈনন্দিন যাত্রায় সহায়ক, তবে গুরুতর আসক্তি বা মানসিক কষ্টের জন্য চিকিৎসক, কাউন্সেলর অথবা আপনার বিশ্বস্ত কোনো মানুষের সাহায্য নেওয়া সবসময়ই সবচেয়ে নিরাপদ পদক্ষেপ।'
            : 'Self-tracking tools are great companions, and serious addictions or heavy withdrawal deserve real human care. Speaking with a doctor, counselor, or someone you trust is a sign of strength.'}
        </p>

        <div className="mt-4 space-y-3">
          <div className="p-3.5 rounded-2xl glass-card flex items-start gap-3">
            <Users className="w-5 h-5 text-[var(--accent-solid)] shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed text-[var(--text-secondary)]">
              <p className="font-semibold text-[var(--text-primary)]">
                {isBn ? 'বিশ্বস্ত মানুষের সাথে কথা বলুন' : 'Reach Out to Someone You Trust'}
              </p>
              <p className="mt-0.5">
                {isBn
                  ? 'পরিবারের সদস্য, ঘনিষ্ঠ বন্ধু বা স্থানীয় সাপোর্ট গ্রুপের সাথে মন খুলে কথা বলুন।'
                  : 'Share how today feels with a trusted friend, family member, or peer recovery group.'}
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl glass-card flex items-start gap-3">
            <PhoneCall className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed text-[var(--text-secondary)]">
              <p className="font-semibold text-[var(--text-primary)]">
                {isBn ? 'পেশাদার হেল্পলাইন ও চিকিৎসা সহায়তা' : 'Professional & Helpline Resources'}
              </p>
              <p className="mt-1">
                {isBn
                  ? 'জরুরি মানসিক সহায়তার জন্য আপনার দেশের হেল্পলাইন (বাংলাদেশ: ৯৯৯ বা কান পেতে রই: ০১৭৭৯-৫৫৪৩৯১) অথবা যুক্তরাষ্ট্র/কানাডা: ৯৮৮ বা ১-৮০০-৬৬২-৪৩৫৭, যুক্তরাজ্য: ১১১-এ যোগাযোগ করুন।'
                  : 'US/Canada: Call or text 988, or SAMHSA 1-800-662-4357 · UK: NHS 111 · Bangladesh: 999 or Kaan Pete Roi 01779-554391 · International: findahelpline.com'}
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full min-h-[48px] rounded-2xl accent-gradient text-white font-semibold text-sm"
        >
          {isBn ? 'ঠিক আছে' : 'Got It'}
        </button>
      </motion.div>
    </div>
  );
}
