export const APP_ICON_SRC = '/pwa-512x512.png';

interface AppIconBadgeProps {
  className?: string;
  alt?: string;
}

export function AppIconBadge({ className = 'w-8 h-8 rounded-xl', alt = 'Day 1 Again app icon' }: AppIconBadgeProps) {
  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden bg-[#131629] border border-white/15 shrink-0 ${className}`}
    >
      <img
        src={APP_ICON_SRC}
        alt={alt}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover"
      />
    </span>
  );
}
