import type { PropsWithChildren } from 'react';
import CabinetBackground from './CabinetBackground';
import CabinetEffects from './CabinetEffects';
import CabinetFrame from './CabinetFrame';

type HydrationCabinetProps = PropsWithChildren<{ label?: string }>;

export default function HydrationCabinet({
  children,
  label = 'Armário de recipientes',
}: HydrationCabinetProps) {
  return (
    <div className="container-cabinet" role="group" aria-label={label}>
      <CabinetBackground />
      <div className="container-cabinet-content">{children}</div>
      <CabinetFrame />
      <CabinetEffects />
    </div>
  );
}
