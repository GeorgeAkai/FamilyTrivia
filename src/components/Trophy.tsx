/** Gold (or silver/bronze) trophy drawn in SVG, with a glossy shine sweep clipped to its shape. */
const TONES = {
  gold: ["#fff3a3", "#ffd23f", "#e8a200", "#b77800"],
  silver: ["#ffffff", "#dfe5f0", "#aab4c8", "#7b869c"],
  bronze: ["#ffd9b0", "#e9a265", "#b8692e", "#87461a"],
} as const;

const CUP = "M28 16 H92 V40 c0 20 -14 34 -32 34 S28 60 28 40 Z";
const FOOT = "M40 87 H80 l4 10 H36 Z";

export function Trophy({ tone = "gold", size = 160, className = "" }: { tone?: keyof typeof TONES; size?: number; className?: string }) {
  const [hi, mid, low, dark] = TONES[tone];
  const id = `tr-${tone}`;
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className={className} aria-label={`${tone} trophy`} role="img">
      <defs>
        <linearGradient id={`${id}-cup`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={hi} />
          <stop offset="0.45" stopColor={mid} />
          <stop offset="1" stopColor={low} />
        </linearGradient>
        <linearGradient id={`${id}-base`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={low} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
        <clipPath id={`${id}-clip`}>
          <path d={CUP} />
          <path d={FOOT} />
          <rect x="32" y="97" width="56" height="12" rx="3" />
        </clipPath>
      </defs>
      {/* handles */}
      <path d="M30 26 H16 a4 4 0 0 0 -4 4 c0 16 10 26 24 28" fill="none" stroke={low} strokeWidth="7" strokeLinecap="round" />
      <path d="M90 26 H104 a4 4 0 0 1 4 4 c0 16 -10 26 -24 28" fill="none" stroke={low} strokeWidth="7" strokeLinecap="round" />
      {/* cup */}
      <path d={CUP} fill={`url(#${id}-cup)`} />
      <ellipse cx="60" cy="16" rx="32" ry="5" fill={hi} opacity="0.9" />
      {/* star */}
      <path d="M60 28 l4.7 9.6 10.6 1.5 -7.7 7.4 1.8 10.5 -9.4 -5 -9.4 5 1.8 -10.5 -7.7 -7.4 10.6 -1.5 Z" fill={hi} opacity="0.95" />
      {/* stem + base */}
      <rect x="53" y="73" width="14" height="14" fill={`url(#${id}-base)`} />
      <path d={FOOT} fill={`url(#${id}-cup)`} />
      <rect x="32" y="97" width="56" height="12" rx="3" fill={`url(#${id}-base)`} />
      {/* shine */}
      <g clipPath={`url(#${id}-clip)`}>
        <rect className="trophy-shine" x="0" y="0" width="16" height="120" fill="white" opacity="0.55" />
      </g>
    </svg>
  );
}
