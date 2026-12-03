import { ArrowLeft, ArrowRight } from 'lucide-react';
import { THEME_NAMES, type ThemeName } from '../theme/themeConfig';
import ThemeCard from './ThemeCard';

interface ThemeCoverflowProps {
  theme: ThemeName;
  onThemeChange: (theme: ThemeName) => void;
  onConfirm: () => void;
}

export default function ThemeCoverflow({ theme, onThemeChange, onConfirm }: ThemeCoverflowProps) {
  const currentIndex = THEME_NAMES.indexOf(theme);

  function moveTheme(direction: -1 | 1) {
    const nextIndex = Math.max(0, Math.min(THEME_NAMES.length - 1, currentIndex + direction));
    onThemeChange(THEME_NAMES[nextIndex]);
  }

  return (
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

          const themeName = THEME_NAMES[themeIndex];
          return (
            <ThemeCard
              key={themeName}
              themeName={themeName}
              themeIndex={themeIndex}
              offset={offset}
              isActive={offset === 0}
              onClick={() => {
                if (offset === 0) {
                  onConfirm();
                  return;
                }
                moveTheme(offset < 0 ? -1 : 1);
              }}
            />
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
  );
}
