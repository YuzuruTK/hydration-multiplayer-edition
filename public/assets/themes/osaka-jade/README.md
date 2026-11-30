# osaka-jade theme assets

Theme-specific SVG overrides belong here:

- `brand.svg`: optional compact brand mark.
- `watermark.svg`: optional large background emblem.
- `icons/*.svg`: optional interface icon overrides (home, ranking, activity, goal, containerGlass, containerBottle, containerCup).

Register the paths in `src/theme/themeConfig.ts`. Missing overrides fall back to the shared Hydra mark or the Lucide icon registered for that theme.
