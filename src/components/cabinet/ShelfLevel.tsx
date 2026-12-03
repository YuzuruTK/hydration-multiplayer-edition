import type { PropsWithChildren } from 'react';

interface ShelfLevelProps extends PropsWithChildren {
  shelfNumber?: number;
  label?: string;
  className?: string;
}

export default function ShelfLevel({
  children,
  shelfNumber,
  label,
  className,
}: ShelfLevelProps) {
  const classes = ['container-shelf', className].filter(Boolean).join(' ');

  return (
    <section
      className={classes}
      aria-label={label ?? (shelfNumber ? 'Prateleira ' + shelfNumber : undefined)}
    >
      {children}
    </section>
  );
}
