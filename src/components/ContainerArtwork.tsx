import type { LucideIcon } from 'lucide-react';
import type { ContainerKind } from '../types';
import { useTheme } from '../theme/ThemeProvider';

interface ContainerArtworkProps {
  kind: ContainerKind;
}

export default function ContainerArtwork({ kind }: ContainerArtworkProps) {
  const { config } = useTheme();
  const assetName = kind === 'bottle'
    ? 'containerBottle'
    : kind === 'cup'
      ? 'containerCup'
      : 'containerGlass';
  const customAsset = config.assets.icons?.[assetName];
  const FallbackIcon: LucideIcon = kind === 'bottle'
    ? config.icons.containerBottle
    : kind === 'cup'
      ? config.icons.containerCup
      : config.icons.containerGlass;

  return (
    <span className="container-tarot-artwork" aria-hidden="true">
      {customAsset ? (
        <img src={customAsset} alt="" draggable={false} />
      ) : (
        <FallbackIcon size={58} strokeWidth={config.iconStrokeWidth} />
      )}
    </span>
  );
}
