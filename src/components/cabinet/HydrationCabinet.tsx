import type { PropsWithChildren } from 'react';
import CabinetBackground from './CabinetBackground';
import CabinetEffects from './CabinetEffects';
import CabinetFrame from './CabinetFrame';

type HydrationCabinetProps = PropsWithChildren<{ label?: string; className?: string }>;

export default function HydrationCabinet({
  children,
  label = 'Armário de recipientes',
  className,
}: HydrationCabinetProps) {
  const classes = ['container-cabinet', className].filter(Boolean).join(' ');

  return (
    <div className={classes} role="group" aria-label={label}>
      <CabinetBackground />
      <div className="container-cabinet-content">{children}</div>
      <CabinetFrame />
      <CabinetEffects />
    </div>
  );
}
