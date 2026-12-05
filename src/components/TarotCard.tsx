import type { CSSProperties, MouseEventHandler, ReactNode } from 'react';

interface TarotCardProps {
  children: ReactNode;
  className?: string;
  topMark?: ReactNode;
  bottomMark?: ReactNode;
  ariaLabel: string;
  ariaPressed?: boolean;
  title?: string;
  dataThemeOption?: string;
  style?: CSSProperties;
  onClick: MouseEventHandler<HTMLButtonElement>;
}

export default function TarotCard({
  children,
  className = '',
  topMark,
  bottomMark,
  ariaLabel,
  ariaPressed,
  title,
  dataThemeOption,
  style,
  onClick,
}: TarotCardProps) {
  const classes = ['tarot-card', className].filter(Boolean).join(' ');

  return (
    <button
      type="button"
      className={classes}
      aria-label={ariaLabel}
      aria-pressed={ariaPressed}
      title={title}
      data-theme-option={dataThemeOption}
      style={style}
      onClick={onClick}
    >
      <span className="tarot-card-texture" aria-hidden="true" />
      {topMark !== undefined && (
        <span className="tarot-card-mark tarot-card-mark--top">{topMark}</span>
      )}
      {children}
      {bottomMark !== undefined && (
        <span className="tarot-card-mark tarot-card-mark--bottom">{bottomMark}</span>
      )}
    </button>
  );
}
