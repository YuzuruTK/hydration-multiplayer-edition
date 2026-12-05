import { useId } from 'react';

interface ArcaneSpringProps {
  progress: number;
  themeName: string;
}

function hashSeed(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export default function ArcaneSpring({ progress, themeName }: ArcaneSpringProps) {
  const id = useId();
  const level = Math.min(Math.max(progress, 0), 100) / 100;
  const dateKey = new Intl.DateTimeFormat('en-CA').format(new Date());
  const variant = hashSeed(dateKey + ':' + themeName) % 3;
  const waterY = 438 - level * 112;
  const sourceGlow = 0.22 + level * 0.68;
  const circleGlow = 0.16 + level * 0.84;

  return (
    <div
      className="arcane-spring"
      data-progress-tier={level >= 1 ? 'complete' : level >= .75 ? 'high' : level >= .5 ? 'mid' : level >= .25 ? 'low' : 'start'}
      role="img"
      aria-label={`Nascente arcana: ${Math.round(level * 100)}% da meta diária`}
    >
      <svg className="arcane-spring-art" viewBox="0 0 900 500" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}-water`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-water-start)" />
            <stop offset="48%" stopColor="var(--color-water-mid)" />
            <stop offset="100%" stopColor="var(--color-water-end)" />
          </linearGradient>
          <linearGradient id={`${id}-channel`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-primary)" stopOpacity=".08" />
            <stop offset="100%" stopColor="var(--color-water-mid)" stopOpacity=".9" />
          </linearGradient>
          <radialGradient id={`${id}-glow`}>
            <stop offset="0%" stopColor="var(--color-primary)" stopOpacity=".32" />
            <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0" />
          </radialGradient>
          <clipPath id={`${id}-basin`}>
            <path d="M84 350 Q450 322 816 350 L790 456 Q450 485 110 456 Z" />
          </clipPath>
        </defs>

        {/* Atmosphere and daily variation: only decorative details change per day/theme. */}
        <ellipse cx="450" cy="180" rx={variant === 1 ? 210 : 185} ry="160" fill={`url(#${id}-glow)`} opacity={circleGlow} />
        <g className="arcane-spring-stars" opacity={.3 + level * .5}>
          <path d={variant === 0 ? 'M145 105 l7 16 16 7 -16 7 -7 16 -7 -16 -16 -7 16 -7z M748 94 l5 12 12 5 -12 5 -5 12 -5 -12 -12 -5 12 -5z' : variant === 1 ? 'M125 156 l6 13 13 6 -13 6 -6 13 -6 -13 -13 -6 13 -6z M775 135 l7 15 15 7 -15 7 -7 15 -7 -15 -15 -7 15 -7z' : 'M160 80 l5 11 11 5 -11 5 -5 11 -5 -11 -11 -5 11 -5z M735 165 l6 13 13 6 -13 6 -6 13 -6 -13 -13 -6 13 -6z'} />
          <circle cx="250" cy="85" r="3" /><circle cx="650" cy="75" r="2.5" /><circle cx="450" cy="36" r="3" />
        </g>

        {/* The magic circle remains above the reservoir. Its light follows progress. */}
        <g className="arcane-circle" transform={`translate(450 142) scale(${variant === 2 ? 1.04 : 1})`} opacity={.55 + level * .45}>
          <circle r="91" className="arcane-circle-glow" opacity={circleGlow} />
          <circle r="76" className="arcane-line" />
          <circle r="64" className="arcane-line arcane-line-inner" />
          <circle r="48" className="arcane-line arcane-line-faint" />
          <path className="arcane-line" d="M0 -86 L75 43 H-75 Z M0 86 L-75 -43 H75 Z" />
          <path className="arcane-line arcane-line-faint" d="M0 -64 V64 M-64 0 H64 M-45 -45 L45 45 M45 -45 L-45 45" />
          <path className="arcane-runes" d="M0 -105 l7 12 -7 12 -7 -12z M105 0 l-12 7 -12 -7 12 -7z M0 105 l7 -12 -7 -12 -7 12z M-105 0 l12 7 12 -7 -12 -7z" />
          <circle r="12" className="arcane-core" />
          <circle r="4" className="arcane-core-dot" />
        </g>

        {/* Twin elevated springs. */}
        <g className="arcane-source arcane-source-left" opacity={sourceGlow}>
          <path className="arcane-source-halo" d="M138 255 Q180 190 225 255 Q270 190 312 255" />
          <path className="arcane-source-rock" d="M125 276 Q144 238 172 244 L190 225 215 246 238 218 263 246 292 238 318 276Z" />
          <path className="arcane-source-water" d="M159 264 Q181 245 202 263 T246 263 T290 263 L278 286 H171Z" />
          <path className="arcane-source-spark" d="M222 215 l5 11 11 5 -11 5 -5 11 -5 -11 -11 -5 11 -5z" />
        </g>
        <g className="arcane-source arcane-source-right" opacity={sourceGlow}>
          <path className="arcane-source-halo" d="M588 255 Q630 190 675 255 Q720 190 762 255" />
          <path className="arcane-source-rock" d="M582 276 Q608 238 637 246 L662 218 685 246 710 225 733 244 Q761 238 775 276Z" />
          <path className="arcane-source-water" d="M610 263 Q654 245 676 263 T720 263 T764 263 L751 286 H622Z" />
          <path className="arcane-source-spark" d="M678 215 l5 11 11 5 -11 5 -5 11 -5 -11 -11 -5 11 -5z" />
        </g>

        {/* Waterways descend from both sources into the lower basin. */}
        <path className="arcane-channel-bed" d="M220 278 C220 310 270 310 315 340 L365 368 M680 278 C680 310 630 310 585 340 L535 368" />
        <path className="arcane-channel-flow" d="M220 278 C220 310 270 310 315 340 L365 368 M680 278 C680 310 630 310 585 340 L535 368" />
        <path className="arcane-channel-highlight" d="M220 281 C222 309 276 319 319 345 M680 281 C678 309 624 319 581 345" />

        {/* The basin is physically below both springs and the circle. Water is clipped to it. */}
        <path className="arcane-basin-outline" d="M84 350 Q450 322 816 350 L790 456 Q450 485 110 456 Z" />
        <g clipPath={`url(#${id}-basin)`}>
          <rect className="arcane-basin-water" x="80" y={waterY} width="740" height={460 - waterY} fill={`url(#${id}-water)`} />
          <path className="arcane-water-surface" d={`M80 ${waterY} Q170 ${waterY - 8} 260 ${waterY} T440 ${waterY} T620 ${waterY} T800 ${waterY}`} />
          <path className="arcane-water-ripple" d={`M170 ${waterY + 22} Q250 ${waterY + 15} 330 ${waterY + 22} M555 ${waterY + 36} Q625 ${waterY + 29} 695 ${waterY + 36}`} opacity={level} />
          <g className="arcane-water-shimmer" opacity={level * .7}>
            <circle cx="260" cy={waterY + 44} r="3" /><circle cx="650" cy={waterY + 58} r="2" /><circle cx="470" cy={waterY + 31} r="2.5" />
          </g>
        </g>
        <path className="arcane-basin-rim" d="M84 350 Q450 322 816 350" />
        <path className="arcane-basin-base" d="M110 456 Q450 485 790 456" />
      </svg>
    </div>
  );
}
