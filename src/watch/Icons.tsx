// Basit vektör pikto'lar (4K'da keskin kalsın diye SVG).
import type { StatId } from "../storyboard";

type P = { size: number; color: string };

const Baby: React.FC<P> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
    <circle cx="50" cy="34" r="20" fill={color} />
    <path d="M22 92c0-18 12-32 28-32s28 14 28 32z" fill={color} />
    <circle cx="50" cy="14" r="5" fill={color} />
  </svg>
);

const Bolt: React.FC<P> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M58 4 18 56h26l-8 40 46-56H54z" fill={color} />
  </svg>
);

const Earth: React.FC<P> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
    <circle cx="50" cy="50" r="26" fill={color} />
    <ellipse cx="50" cy="50" rx="46" ry="16" stroke={color} strokeWidth="5" transform="rotate(-20 50 50)" />
  </svg>
);

const Search: React.FC<P> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
    <circle cx="42" cy="42" r="26" stroke={color} strokeWidth="11" />
    <path d="M62 62 88 88" stroke={color} strokeWidth="13" strokeLinecap="round" />
  </svg>
);

export const Heart: React.FC<P> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path
      d="M50 88C20 66 6 50 6 32 6 18 17 8 30 8c9 0 16 5 20 12 4-7 11-12 20-12 13 0 24 10 24 24 0 18-14 34-44 56z"
      fill={color}
    />
  </svg>
);

export const StatIcon: React.FC<P & { id: StatId }> = ({ id, ...p }) => {
  if (id === "babies") return <Baby {...p} />;
  if (id === "lightning") return <Bolt {...p} />;
  if (id === "earth") return <Earth {...p} />;
  return <Search {...p} />;
};
