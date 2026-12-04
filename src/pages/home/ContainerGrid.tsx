import type { WaterContainer } from '../../types';
import ContainerShelf from './ContainerShelf';

interface ContainerGridProps {
  containers: WaterContainer[];
  formatMl: (amount: number) => string;
  onUse: (container: WaterContainer) => void;
}

const CONTAINERS_PER_SHELF = 4;

export default function ContainerGrid({ containers, formatMl, onUse }: ContainerGridProps) {
  const shelfCount = Math.max(1, Math.ceil(containers.length / CONTAINERS_PER_SHELF));

  return (
    <>
      {Array.from({ length: shelfCount }, (_, shelfIndex) => {
        const start = shelfIndex * CONTAINERS_PER_SHELF;
        const shelfContainers = containers.slice(start, start + CONTAINERS_PER_SHELF);

        return (
          <ContainerShelf
            key={shelfContainers[0]?.id ?? 'container-shelf-' + shelfIndex}
            containers={shelfContainers}
            shelfNumber={shelfIndex + 1}
            firstContainerNumber={start + 1}
            formatMl={formatMl}
            onUse={onUse}
          />
        );
      })}
    </>
  );
}
