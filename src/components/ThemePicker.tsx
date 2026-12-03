import { useState } from 'react';
import type { KeyboardEvent } from 'react';
import { ArrowLeft, ArrowRight, Palette } from 'lucide-react';
import { useTheme } from '../theme/ThemeProvider';
import { THEME_CONFIG, THEME_NAMES, type ThemeName } from '../theme/themeConfig';
import WaterGlass from './WaterGlass';

interface ThemePickerProps {
  triggerClassName?: string;
  title?: string;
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

export default function ThemePicker({
  triggerClassName = 'auth-theme-trigger',
  title = 'Escolha seu tema',
}: ThemePickerProps) {
  const { theme, setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const currentIndex = THEME_NAMES.indexOf(theme);

  function moveTheme(direction: -1 | 1) {
    const nextIndex = Math.max(0, Math.min(THEME_NAMES.length - 1, currentIndex + direction));
    setTheme(THEME_NAMES[nextIndex]);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape') setIsOpen(false);
    if (event.key === 'ArrowLeft') moveTheme(-1);
    if (event.key === 'ArrowRight') moveTheme(1);
  }

  return (
    <>
      <button
        type="button"
        className={`auth-theme-trigger theme-picker-trigger ${triggerClassName}`}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(true)}
      >
        <Palette size={15} aria-hidden="true" />
        <span>Tema: {THEME_CONFIG[theme].selectorLabel}</span>
        <span className="auth-theme-trigger-dot" aria-hidden="true" />
      </button>

      {isOpen && (
        <div className="auth-theme-overlay" onClick={() => setIsOpen(false)}>
          <section
            className="auth-theme-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="theme-picker-dialog-title"
            onClick={(event) => event.stopPropagation()}
            onKeyDown={handleKeyDown}
            tabIndex={-1}
          >
            <h2 id="theme-picker-dialog-title" className="auth-theme-modal-title">{title}</h2>
            <div className="auth-theme-coverflow" role="group" aria-label="Carrossel de temas">
              <button
                type="button"
                className="auth-theme-arrow auth-theme-arrow--previous"
                aria-label="Tema anterior"
                disabled={currentIndex === 0}
                onClick={() => moveTheme(-1)}
              >
                <ArrowLeft size={19} />
              </button>

              <div className="auth-theme-stage">
                {([-2, -1, 0, 1, 2] as const).map((offset) => {
                  const themeIndex = currentIndex + offset;
                  if (themeIndex < 0 || themeIndex >= THEME_NAMES.length) return null;

                  const themeName: ThemeName = THEME_NAMES[themeIndex];
                  const level = Math.abs(offset) + 1;
                  const scale = level === 1 ? 1 : level === 2 ? 0.86 : 0.72;
                  const roman = toRomanNumeral(themeIndex + 1);

                  return (
                    <button
                      key={themeName}
                      type="button"
                      className={`auth-theme-option auth-theme-option--level-${level}${offset === 0 ? ' is-active' : ''}`}
                      data-theme-option={themeName}
                      aria-label={offset === 0
                        ? `Confirmar tema ${THEME_CONFIG[themeName].selectorLabel}`
                        : offset < 0 ? 'Mover para o tema anterior' : 'Mover para o próximo tema'}
                      aria-pressed={theme === themeName}
                      style={{
                        transform: `translate(-50%, -50%) translate(${offset * 110}px, ${(level - 1) * 25}px) scale(${scale})`,
                        zIndex: 10 - level,
                      }}
                      onClick={() => {
                        if (offset === 0) {
                          setIsOpen(false);
                          return;
                        }
                        moveTheme(offset < 0 ? -1 : 1);
                      }}
                    >
                      <span className="auth-theme-roman auth-theme-roman--top">{roman}</span>
                      <span className="auth-theme-vessel">
                        <WaterGlass progress={50} consumedMl={50} goalMl={100} themeOverride={themeName} />
                      </span>
                      <span className="auth-theme-option-name">{THEME_CONFIG[themeName].selectorLabel}</span>
                      <span className="auth-theme-roman auth-theme-roman--bottom">{roman}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                className="auth-theme-arrow auth-theme-arrow--next"
                aria-label="Próximo tema"
                disabled={currentIndex === THEME_NAMES.length - 1}
                onClick={() => moveTheme(1)}
              >
                <ArrowRight size={19} />
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
