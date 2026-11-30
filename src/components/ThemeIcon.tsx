import type { LucideIcon } from 'lucide-react';
import { useTheme, type ThemeIconName } from '../theme/ThemeProvider';

interface ThemeIconProps {
  name: ThemeIconName;
  fallback: LucideIcon;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export default function ThemeIcon({ name, fallback: Fallback, size = 20, strokeWidth, className }: ThemeIconProps) {
  const { config } = useTheme();
  const asset = config.assets.icons?.[name];

  if (asset) {
    return <img className={className ? `theme-icon ${className}` : 'theme-icon'} src={asset} width={size} height={size} alt="" aria-hidden="true" />;
  }

  return <Fallback size={size} strokeWidth={strokeWidth} className={className} aria-hidden="true" />;
}
