import { useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Palette } from 'lucide-react';
import { useTheme } from '../theme/ThemeProvider';
import { THEME_CONFIG, THEME_NAMES } from '../theme/themeConfig';
import ThemeCoverflow from './ThemeCoverflow';

interface ThemePickerProps {
  triggerClassName?: string;
  title?: string;
}

export default function ThemePicker({
  triggerClassName = '',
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
            <ThemeCoverflow
              theme={theme}
              onThemeChange={setTheme}
              onConfirm={() => setIsOpen(false)}
            />
          </section>
        </div>
      )}
    </>
  );
}
