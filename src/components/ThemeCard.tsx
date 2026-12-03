import WaterGlass from './WaterGlass';
import { THEME_CONFIG, type ThemeName } from '../theme/themeConfig';

interface ThemeCardProps {
  themeName: ThemeName;
  themeIndex: number;
  offset: -2 | -1 | 0 | 1 | 2;
  isActive: boolean;
  onClick: () => void;
}

function toRomanNumeral(value: number): string {
  const numerals: [number, string][] = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
    [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
    [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ];
  let remaining = value;
  return numerals.reduce((result, [amount, numeral]) => {
    while (remaining >= amount) {
      result += numeral;
      remaining -= amount;
    }
    return result;
  }, '');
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
    <button
      type="button"
      className={`auth-theme-option auth-theme-option--level-${level}${isActive ? ' is-active' : ''}`}
      data-theme-option={themeName}
      aria-label={isActive
        ? `Confirmar tema ${THEME_CONFIG[themeName].selectorLabel}`
        : offset < 0 ? 'Mover para o tema anterior' : 'Mover para o próximo tema'}
      aria-pressed={isActive}
      style={{
        transform: `translate(-50%, -50%) translate(${offset * 110}px, ${(level - 1) * 25}px) scale(${scale})`,
        zIndex: 10 - level,
      }}
      onClick={onClick}
    >
      <span className="auth-theme-roman auth-theme-roman--top">{roman}</span>
      <span className="auth-theme-vessel">
        <WaterGlass progress={50} consumedMl={50} goalMl={100} themeOverride={themeName} />
      </span>
      <span className="auth-theme-option-name">{THEME_CONFIG[themeName].selectorLabel}</span>
      <span className="auth-theme-roman auth-theme-roman--bottom">{roman}</span>
    </button>
  );
}
