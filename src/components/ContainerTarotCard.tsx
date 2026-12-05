import type { CSSProperties } from 'react';
import type { WaterContainer } from '../types';
import ContainerArtwork from './ContainerArtwork';
import TarotCard from './TarotCard';
import { toRomanNumeral } from '../lib/numerals';

type ContainerCardIntent = 'use' | 'edit';

interface ContainerTarotCardProps {
  container: WaterContainer;
  number: number;
  formatMl: (amount: number) => string;
  intent: ContainerCardIntent;
  onClick: (container: WaterContainer) => void;
  style?: CSSProperties;
}

export default function ContainerTarotCard({
  container,
  number,
  formatMl,
  intent,
  onClick,
  style,
}: ContainerTarotCardProps) {
  const actionLabel = intent === 'use' ? 'Registrar consumo com' : 'Editar';

  return (
    <div className="container-card-slot" style={style}>
      <TarotCard
        className="container-card container-tarot-card"
        topMark={toRomanNumeral(number)}
        bottomMark={toRomanNumeral(number)}
        ariaLabel={actionLabel + ' ' + container.name + ', ' + formatMl(container.amountMl)}
        title={container.name}
        onClick={() => onClick(container)}
      >
        <ContainerArtwork kind={container.kind} />
        <span className="container-tarot-capacity">+{formatMl(container.amountMl)}</span>
      </TarotCard>
    </div>
  );
}
