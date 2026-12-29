import { useMemo } from 'react';
import { ResilientImage } from './ResilientImage';

export type DottedAvatarTone = 'stone' | 'mint' | 'teal' | 'sand';

interface DottedAvatarProps {
  name: string;
  photoUrl?: string;
  alt: string;
  tone?: DottedAvatarTone;
  className?: string;
}

const TONE_STYLES: Record<
  DottedAvatarTone,
  { bg: string; dotPrimary: string; dotSecondary: string; ring: string; badgeBg: string; badgeText: string }
> = {
  stone: {
    bg: '#F4F3EE',
    dotPrimary: '#111111',
    dotSecondary: '#A8A29E',
    ring: '#D9D6D2',
    badgeBg: '#FFFFFF',
    badgeText: '#111111',
  },
  mint: {
    bg: '#E9FFED',
    dotPrimary: '#0B3B3E',
    dotSecondary: '#5DB89E',
    ring: '#B7E7C4',
    badgeBg: '#FFFFFF',
    badgeText: '#0B3B3E',
  },
  teal: {
    bg: '#E8F6F7',
    dotPrimary: '#074B4F',
    dotSecondary: '#66B7BC',
    ring: '#BFE2E4',
    badgeBg: '#FFFFFF',
    badgeText: '#074B4F',
  },
  sand: {
    bg: '#FAF6F0',
    dotPrimary: '#201F1F',
    dotSecondary: '#C8BFA8',
    ring: '#E6DEC8',
    badgeBg: '#FFFFFF',
    badgeText: '#201F1F',
  },
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'OL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Editorial halftone dotted portrait avatar placeholder.
 * Renders a real headshot if `photoUrl` is provided; otherwise draws a calm
 * dotted silhouette bust + initials so team cards never display unrelated stock photos.
 */
export function DottedAvatar({
  name,
  photoUrl,
  alt,
  tone = 'stone',
  className = '',
}: DottedAvatarProps) {
  const palette = TONE_STYLES[tone];
  const initials = getInitials(name);

  const dots = useMemo(() => {
    const seed = hashSeed(name);
    const shiftX = ((seed % 7) - 3) * 0.9; // tiny organic variation per person
    const headR = 23 + (seed % 3); // subtle head scale variation
    const cols = 19;
    const rows = 20;
    const stepX = 100 / (cols + 1);
    const stepY = 105 / (rows + 1);

    const list: Array<{ x: number; y: number; r: number; primary: boolean; opacity: number }> = [];

    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        const x = (col + 1) * stepX;
        const y = (row + 1) * stepY;

        // Head ellipse
        const hx = (x - (50 + shiftX * 0.35)) / headR;
        const hy = (y - 36) / (headR * 1.12);
        const headDist = hx * hx + hy * hy;

        // Neck
        const inNeck = y >= 55 && y <= 68 && Math.abs(x - (50 + shiftX * 0.2)) <= 8.5;

        // Shoulders dome
        const sx = (x - 50) / 40;
        const sy = (y - 102) / 36;
        const shoulderDist = sx * sx + sy * sy;
        const inShoulders = y >= 66 && shoulderDist <= 1;

        const inside = headDist <= 1 || inNeck || inShoulders;

        if (inside) {
          // Halftone shading: denser/larger dots toward the lower-right side for gentle depth
          const shade = Math.min(1, Math.max(0.2, ((x - 28) * 0.008 + (y - 22) * 0.009)));
          const r = 1.45 + shade * 0.95;
          list.push({
            x,
            y,
            r,
            primary: true,
            opacity: 0.72 + shade * 0.26,
          });
        } else {
          // Very light background dot grid for editorial texture
          const outerDist = Math.min(Math.sqrt(headDist), Math.sqrt(shoulderDist));
          const fade = Math.max(0.18, 0.5 - (outerDist - 1) * 0.18);
          list.push({
            x,
            y,
            r: 0.72,
            primary: false,
            opacity: fade,
          });
        }
      }
    }
    return list;
  }, [name]);

  if (photoUrl) {
    return (
      <div className={`aspect-[4/4.2] rounded-xl overflow-hidden bg-[#EFEEEA] ${className}`}>
        <ResilientImage
          src={photoUrl}
          alt={alt}
          className="w-full h-full object-cover object-top"
        />
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className={`aspect-[4/4.2] rounded-xl overflow-hidden relative border select-none ${className}`}
      style={{ backgroundColor: palette.bg, borderColor: palette.ring }}
    >
      <svg viewBox="0 0 100 105" className="w-full h-full block" aria-hidden="true">
        {dots.map((d, i) => (
          <circle
            key={i}
            cx={d.x}
            cy={d.y}
            r={d.r}
            fill={d.primary ? palette.dotPrimary : palette.dotSecondary}
            fillOpacity={d.opacity}
          />
        ))}
      </svg>

      {/* Subtle corner initials stamp */}
      <span
        className="absolute top-3 left-3 w-8 h-8 rounded-full border text-[11px] font-display font-extrabold tracking-tight flex items-center justify-center shadow-2xs"
        style={{
          backgroundColor: palette.badgeBg,
          borderColor: palette.ring,
          color: palette.badgeText,
        }}
      >
        {initials}
      </span>

      <span
        className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-full text-[9px] font-semibold uppercase tracking-[0.1em] border bg-white/85 backdrop-blur-xs"
        style={{ borderColor: palette.ring, color: palette.badgeText }}
      >
        Portrait pending
      </span>
    </div>
  );
}
