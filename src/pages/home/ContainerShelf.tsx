import type { WaterContainer } from '../../types';
import ShelfContent from '../../components/cabinet/ShelfContent';
import ShelfLevel from '../../components/cabinet/ShelfLevel';
import ShelfSurface from '../../components/cabinet/ShelfSurface';
import ContainerTarotCard from '../../components/ContainerTarotCard';

interface ContainerShelfProps {
  containers: WaterContainer[];
  shelfNumber: number;
  firstContainerNumber: number;
  formatMl: (amount: number) => string;
  onUse: (container: WaterContainer) => void;
}

export default function ContainerShelf({
  containers,
  shelfNumber,
  firstContainerNumber,
  formatMl,
  onUse,
}: ContainerShelfProps) {
  return (
    <ShelfLevel shelfNumber={shelfNumber}>
      <ShelfContent>
        {containers.map((container, index) => (
          <ContainerTarotCard
            key={container.id}
            container={container}
            number={firstContainerNumber + index}
            formatMl={formatMl}
            intent="use"
            onClick={onUse}
          />
        ))}
      </ShelfContent>
      <ShelfSurface />
    </ShelfLevel>
  );
}
