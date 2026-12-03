import { useId } from 'react';
import { useTheme } from '../theme/ThemeProvider';
import { THEME_CONFIG, type ThemeName } from '../theme/themeConfig';

interface WaterGlassProps {
  progress: number;
  consumedMl: number;
  goalMl: number;
  themeOverride?: ThemeName;
}

export default function WaterGlass({ progress, consumedMl, goalMl, themeOverride }: WaterGlassProps) {
  const { theme: activeTheme, config: activeThemeConfig } = useTheme();
  const theme = themeOverride ?? activeTheme;
  const themeConfig = themeOverride ? THEME_CONFIG[themeOverride] : activeThemeConfig;
  const vessel = themeConfig.vessel;
  const style = vessel.style;
  const fill = Math.max(0, Math.min(progress, 100));
  const clipId = useId();
  const isDrop = style === 'droplet';
  const isPotion = style === 'potion';
  const isChalice = style === 'chalice';
  const isDragonade = style === 'fireball-bottle';
  const waterTop = vessel.fillArea.emptyY - ((vessel.fillArea.emptyY - vessel.fillArea.fullY) * fill / 100);
  const waterHeight = vessel.fillArea.bottom - waterTop + 4;

  return (
    <div
      className={`water-glass-wrap hydration-vessel hydration-vessel--${theme}`}
      data-vessel-motion={themeConfig.visual.vesselMotion}
      aria-label={consumedMl + ' de ' + goalMl + ' mililitros'}
      role="img"
    >
      <svg className="hydration-vessel-art" viewBox={vessel.viewBox} aria-hidden="true">
        <defs>
          <linearGradient id={`${clipId}-water`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-water-start)" />
            <stop offset="55%" stopColor="var(--color-water-mid)" />
            <stop offset="100%" stopColor="var(--color-water-end)" />
          </linearGradient>
          <clipPath id={`${clipId}-shape`}>
            <path d={vessel.shapePath} />
          </clipPath>
        </defs>
        {!isDragonade && <path className="vessel-outline" d={vessel.shapePath} />}
        <g clipPath={`url(#${clipId}-shape)`}>
          <rect
            className="vessel-water"
            x={vessel.fillArea.x}
            y={waterTop}
            width={vessel.fillArea.width}
            height={waterHeight}
            fill={`url(#${clipId}-water)`}
          />
          {!isDragonade && (
            <path
              className="vessel-water-shine"
              d={isDrop ? 'M30 106 Q50 99 70 106 T110 106' : isPotion ? 'M25 112 Q70 103 115 112' : isChalice ? 'M34 65 Q70 59 106 65' : 'M36 86 Q70 79 104 86'}
            />
          )}
        </g>
        {isDrop ? (
          <path className="vessel-highlight" d="M54 47 C42 69 35 88 35 105" />
        ) : isPotion ? (
          <>
            <path className="potion-neck" d="M55 18 H85 V57 C107 66 120 86 120 111 C120 140 98 162 70 162 C42 162 20 140 20 111 C20 86 33 66 55 57 Z" />
            <rect className="potion-cork" x="54" y="7" width="32" height="15" rx="4" />
            <path className="potion-highlight" d="M43 91 C35 107 35 129 40 141 Q43 148 50 149" />
            <circle className="potion-bubble" cx="91" cy="122" r="4" />
            <circle className="potion-bubble" cx="64" cy="137" r="2.8" />
            <circle className="potion-bubble" cx="78" cy="106" r="2" />
          </>
        ) : isChalice ? (
          <>
            <path className="vessel-rim" d="M29 35 H111" />
            <path className="vessel-highlight" d="M43 43 C46 70 53 88 64 98 M73 116 V149" />
            <path className="vessel-highlight" d="M57 108 L70 119 L83 108 M49 160 H91" />
            <path className="vessel-highlight" d="M38 42 H50 M90 42 H102" />
          </>
        ) : isDragonade ? (
          <>
            {vessel.artwork?.vesselAsset && (
              <image href={vessel.artwork.vesselAsset} x="0" y="0" width="768" height="2048" />
            )}
            {vessel.artwork?.mascotAsset && vessel.artwork.mascotPlacement && (
              <image
                href={vessel.artwork.mascotAsset}
                x={vessel.artwork.mascotPlacement.x}
                y={vessel.artwork.mascotPlacement.y}
                width={vessel.artwork.mascotPlacement.width}
                height={vessel.artwork.mascotPlacement.height}
                preserveAspectRatio="xMidYMid meet"
              />
            )}
          </>
        ) : (
          <>
            <path className="vessel-rim" d="M28 34 H112" />
            <path className="vessel-highlight" d="M43 47 L40 139" />
            <path className="drink-garnish" d="M87 35 L103 20 M91 28 L99 32" />
            <circle className="drink-garnish" cx="103" cy="20" r="8" />
          </>
        )}
        {!isDragonade && <ellipse className="vessel-shadow" cx="70" cy="183" rx="42" ry="7" />}
      </svg>
    </div>
  );
}
