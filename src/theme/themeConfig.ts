import {
  Crown,
  CupSoda,
  Droplets,
  Flame,
  FlaskConical,
  GlassWater,
  Leaf,
  Moon,
  MoonStar,
  Sprout,
  Trophy,
  Waves,
  Wine,
  type LucideIcon,
} from 'lucide-react';

export type VesselStyle = 'droplet' | 'rocks-glass' | 'potion' | 'chalice' | 'fireball-bottle';

export interface VesselConfig {
  style: VesselStyle;
  viewBox: string;
  shapePath: string;
  fillArea: {
    x: number;
    width: number;
    emptyY: number;
    fullY: number;
    bottom: number;
  };
  artwork?: {
    vesselAsset?: string;
    mascotAsset?: string;
    mascotPlacement?: { x: number; y: number; width: number; height: number };
  };
}

export type ThemeIconName = 'brand' | 'home' | 'ranking' | 'activity' | 'goal' | 'containerGlass' | 'containerBottle' | 'containerCup';

export interface CabinetAssets {
  /** SVG mask that defines the cabinet frame silhouette. */
  frame: string;
  /** SVG mask that defines the repeated horizontal shelf surface. */
  shelfSurface: string;
  /** Optional monochrome SVG mask used as a repeatable background texture. */
  backgroundTexture?: string;
  /** Optional monochrome SVG mask for theme-specific cabinet decoration. */
  decoration?: string;
}

export interface ThemeAssets {
  brand: string;
  /** Theme-specific SVG texture used behind tarot card content. */
  cardTexture: string;
  watermark: string;
  /** Optional theme SVG overrides. Container files can live under /assets/themes/<theme>/icons/container-{glass,bottle,cup}.svg; missing entries use the existing Lucide icons. */
  icons?: Partial<Record<ThemeIconName, string>>;
  cabinet: CabinetAssets;
}

const SHARED_CABINET_ASSETS: CabinetAssets = {
  frame: '/assets/themes/shared/cabinet/frame.svg',
  shelfSurface: '/assets/themes/shared/cabinet/shelf-surface.svg',
};

export interface ThemeConfig {
  name: string;
  selectorLabel: string;
  colorScheme: 'light' | 'dark';
  vessel: VesselConfig;
  iconStrokeWidth: number;
  fillBrandIcon: boolean;
  icons: {
    brand: LucideIcon;
    home: LucideIcon;
    ranking: LucideIcon;
    activity: LucideIcon;
    goal: LucideIcon;
    containerGlass: LucideIcon;
    containerBottle: LucideIcon;
    containerCup: LucideIcon;
  };
  visual: {
    iconTreatment: 'fluid' | 'minimal' | 'botanical' | 'gothic' | 'bold';
    surfaceTreatment: 'clear-glass' | 'smoked-glass' | 'potion-glass' | 'gothic-glass' | 'monochrome-line-art';
    vesselMotion: 'float' | 'still' | 'bubbles';
    motifs: readonly string[];
  };
  assets: ThemeAssets;
}

/**
 * Visual identity registry.
 *
 * Keep palette values in themes.css; this registry controls the visual language
 * used by React components: iconography, vessel artwork, ornaments and motion.
 */
export const THEME_CONFIG = {
  ocean: {
    name: 'Ocean',
    selectorLabel: 'Ocean',
    colorScheme: 'light',
    vessel: {
      style: 'droplet',
      viewBox: '0 0 140 200',
      shapePath: 'M70 8 C60 27 23 66 23 105 C23 139 43 161 70 161 C97 161 117 139 117 105 C117 66 80 27 70 8 Z',
      fillArea: { x: 18, width: 104, emptyY: 161, fullY: 26, bottom: 165 },
    },
    iconStrokeWidth: 1.8,
    fillBrandIcon: true,
    icons: {
      brand: Droplets,
      home: GlassWater,
      ranking: Trophy,
      activity: Droplets,
      goal: Waves,
      containerGlass: GlassWater,
      containerBottle: CupSoda,
      containerCup: Waves,
    },
    assets: { brand: '/assets/themes/shared/hydra-mark.svg', watermark: '/assets/themes/shared/hydra-mark.svg', cardTexture: '/assets/themes/shared/cards/ocean-ripples.svg', cabinet: SHARED_CABINET_ASSETS },
    visual: {
      iconTreatment: 'fluid',
      surfaceTreatment: 'clear-glass',
      vesselMotion: 'float',
      motifs: ['water droplets', 'waves', 'soft reflections'],
    },
  },
  midnight: {
    name: 'Midnight',
    selectorLabel: 'Midnight',
    colorScheme: 'dark',
    vessel: {
      style: 'rocks-glass',
      viewBox: '0 0 140 200',
      shapePath: 'M28 34 H112 L106 153 Q105 164 94 164 H46 Q35 164 34 153 Z',
      fillArea: { x: 18, width: 104, emptyY: 153, fullY: 48, bottom: 165 },
    },
    iconStrokeWidth: 1.85,
    fillBrandIcon: false,
    icons: {
      brand: Moon,
      home: GlassWater,
      ranking: Trophy,
      activity: Wine,
      goal: Moon,
      containerGlass: GlassWater,
      containerBottle: CupSoda,
      containerCup: Wine,
    },
    assets: { brand: '/assets/themes/shared/hydra-mark.svg', watermark: '/assets/themes/shared/hydra-mark.svg', cardTexture: '/assets/themes/shared/cabinet/textures/stone-pattern.svg', cabinet: { ...SHARED_CABINET_ASSETS, backgroundTexture: '/assets/themes/shared/cabinet/textures/stone-pattern.svg' } },
    visual: {
      iconTreatment: 'minimal',
      surfaceTreatment: 'smoked-glass',
      vesselMotion: 'still',
      motifs: ['lowball glass', 'ice', 'night ambience'],
    },
  },
  'ocean-green': {
    name: 'Ocean Green',
    selectorLabel: 'Osaka Jade',
    colorScheme: 'dark',
    vessel: {
      style: 'potion',
      viewBox: '0 0 140 200',
      shapePath: 'M55 18 H85 V57 C107 66 120 86 120 111 C120 140 98 162 70 162 C42 162 20 140 20 111 C20 86 33 66 55 57 Z',
      fillArea: { x: 18, width: 104, emptyY: 151, fullY: 69, bottom: 166 },
    },
    iconStrokeWidth: 1.8,
    fillBrandIcon: false,
    icons: {
      brand: FlaskConical,
      home: FlaskConical,
      ranking: Sprout,
      activity: Leaf,
      goal: Sprout,
      containerGlass: FlaskConical,
      containerBottle: FlaskConical,
      containerCup: CupSoda,
    },
    assets: { brand: '/assets/themes/shared/hydra-mark.svg', watermark: '/assets/themes/shared/hydra-mark.svg', cardTexture: '/assets/themes/shared/cabinet/textures/wood-grain.svg', cabinet: { ...SHARED_CABINET_ASSETS, backgroundTexture: '/assets/themes/shared/cabinet/textures/wood-grain.svg' } },
    visual: {
      iconTreatment: 'botanical',
      surfaceTreatment: 'potion-glass',
      vesselMotion: 'bubbles',
      motifs: ['forest leaves', 'jade', 'alchemy', 'potion bubbles'],
    },
  },
  dracula: {
    name: 'Dracula',
    selectorLabel: 'Dracula',
    colorScheme: 'dark',
    vessel: {
      style: 'chalice',
      viewBox: '0 0 140 200',
      shapePath: 'M31 35 H109 C108 65 101 91 83 107 L77 112 V151 H91 Q101 151 101 161 V166 H39 V161 Q39 151 49 151 H63 V112 L57 107 C39 91 32 65 31 35 Z',
      fillArea: { x: 18, width: 104, emptyY: 103, fullY: 39, bottom: 170 },
    },
    iconStrokeWidth: 1.9,
    fillBrandIcon: false,
    icons: {
      brand: MoonStar,
      home: Wine,
      ranking: Crown,
      activity: Moon,
      goal: Crown,
      containerGlass: Wine,
      containerBottle: Wine,
      containerCup: Wine,
    },
    assets: { brand: '/assets/themes/shared/hydra-mark.svg', watermark: '/assets/themes/shared/hydra-mark.svg', cardTexture: '/assets/themes/shared/cards/dracula-ornament.svg', cabinet: { ...SHARED_CABINET_ASSETS, backgroundTexture: '/assets/themes/shared/cabinet/textures/stone-pattern.svg' } },
    visual: {
      iconTreatment: 'gothic',
      surfaceTreatment: 'gothic-glass',
      vesselMotion: 'still',
      motifs: ['gothic arches', 'chalice', 'moonlight', 'crimson accents'],
    },
  },
  dragonade: {
    name: 'Dragonade',
    selectorLabel: 'Dragonade',
    colorScheme: 'dark',
    vessel: {
      style: 'fireball-bottle',
      viewBox: '-32 -85 832 2218',
      shapePath: 'M292 165 H476 L471 350 Q470 392 495 421 L535 466 Q556 488 582 507 L665 568 Q735 620 744 700 V1847 Q744 1940 660 1952 Q384 1985 108 1952 Q24 1940 24 1847 V700 Q33 620 103 568 L186 507 Q212 488 233 466 L273 421 Q298 392 297 350 Z',
      fillArea: { x: 24, width: 720, emptyY: 1952, fullY: 700, bottom: 1956 },
      artwork: { vesselAsset: '/assets/dragonade-bottle.svg', mascotAsset: '/assets/fireball-devil.svg', mascotPlacement: { x: 134, y: 1010, width: 500, height: 500 } },
    },
    iconStrokeWidth: 2,
    fillBrandIcon: false,
    icons: {
      brand: Flame,
      home: Flame,
      ranking: Trophy,
      activity: Flame,
      goal: Flame,
      containerGlass: CupSoda,
      containerBottle: CupSoda,
      containerCup: GlassWater,
    },
    assets: { brand: '/assets/themes/shared/hydra-mark.svg', watermark: '/assets/themes/shared/hydra-mark.svg', cardTexture: '/assets/themes/shared/cards/dragonade-embers.svg', cabinet: SHARED_CABINET_ASSETS },
    visual: {
      iconTreatment: 'bold',
      surfaceTreatment: 'monochrome-line-art',
      vesselMotion: 'still',
      motifs: ['Fireball bottle', 'flame', 'cinnamon whisky', 'original devil mascot'],
    },
  },
} satisfies Record<string, ThemeConfig>;

export type ThemeName = keyof typeof THEME_CONFIG;
export const THEME_NAMES = Object.keys(THEME_CONFIG) as ThemeName[];

export function isThemeName(value: unknown): value is ThemeName {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(THEME_CONFIG, value);
}
