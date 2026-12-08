// A sad little gondola cabin: the GoneDownLa mascot
export default function Logo({
  size = 36,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="Frowning gondola logo"
    >
      <path
        d="M2 15 L62 7"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <rect x="28.5" y="8" width="7" height="6" rx="2" fill="currentColor" />
      <path
        d="M32 13 V21 M22 24 L32 19 L42 24"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <rect x="12" y="23" width="40" height="36" rx="9" fill="#FF5E00" />
      <rect x="17" y="28" width="30" height="14" rx="4" fill="#FFFFFF" />
      <circle cx="26" cy="35" r="2.6" fill="#271A57" />
      <circle cx="38" cy="35" r="2.6" fill="#271A57" />
      <path
        d="M24.5 53 Q32 46 39.5 53"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}
