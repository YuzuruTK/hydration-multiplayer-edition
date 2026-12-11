import WaterGlass from './WaterGlass';
import TarotCard from './TarotCard';
import { toRomanNumeral } from '../lib/numerals';
import { THEME_CONFIG, type ThemeName } from '../theme/themeConfig';

interface ThemeCardProps {
  themeName: ThemeName;
  themeIndex: number;
  offset: -2 | -1 | 0 | 1 | 2;
  isActive: boolean;
  onClick: () => void;
}

export default function ThemeCard({
  themeName,
  themeIndex,
  offset,
  isActive,
  onClick,
}: ThemeCardProps) {
  const level = Math.abs(offset) + 1;
  const scale = level === 1 ? 1 : level === 2 ? 0.86 : 0.72;
  const roman = toRomanNumeral(themeIndex + 1);

  return (
    <TarotCard
      className={`auth-theme-option auth-theme-option--level-${level}${isActive ? ' is-active' : ''}`}
      dataThemeOption={themeName}
      ariaLabel={isActive
        ? `Confirmar tema ${THEME_CONFIG[themeName].selectorLabel}`
        : offset < 0 ? 'Mover para o tema anterior' : 'Mover para o próximo tema'}
      ariaPressed={isActive}
      topMark={roman}
      bottomMark={roman}
      style={{
        transform: `translate(-50%, -50%) translate(${offset * 110}px, ${(level - 1) * 25}px) scale(${scale})`,
        zIndex: 10 - level,
      }}
      onClick={onClick}
    >
      <span className="auth-theme-vessel">
        <WaterGlass progress={50} consumedMl={50} goalMl={100} themeOverride={themeName} />
      </span>
      <span className="auth-theme-option-name">{THEME_CONFIG[themeName].selectorLabel}</span>
    </TarotCard>
  );
}
