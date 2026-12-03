import type { LucideIcon } from 'lucide-react';
import type { ContainerKind, WaterContainer } from '../../types';
import HydrationCabinet from '../../components/cabinet/HydrationCabinet';
import ShelfList from '../../components/cabinet/ShelfList';
import ContainerShelf from './ContainerShelf';

interface ContainerGridProps {
  containers: WaterContainer[];
  formatMl: (amount: number) => string;
  getIcon: (kind: ContainerKind) => LucideIcon;
  onAdd: (container: WaterContainer) => void;
  onEdit: (container: WaterContainer) => void;
  onDelete: (id: string) => void;
  onCreate: () => void;
}

const CONTAINERS_PER_SHELF = 4;

export default function ContainerGrid({
  containers, formatMl, getIcon, onAdd, onEdit, onDelete, onCreate,
}: ContainerGridProps) {
  const shelfCount = Math.max(1, Math.ceil((containers.length + 1) / CONTAINERS_PER_SHELF));

  return (
    <HydrationCabinet>
      <ShelfList>
        {Array.from({ length: shelfCount }, (_, shelfIndex) => {
          const start = shelfIndex * CONTAINERS_PER_SHELF;
          const shelfContainers = containers.slice(start, start + CONTAINERS_PER_SHELF);
          return (
            <ContainerShelf
              key={shelfContainers[0]?.id ?? 'new-container-shelf-' + shelfIndex}
              containers={shelfContainers}
              shelfNumber={shelfIndex + 1}
              showCreate={shelfIndex === shelfCount - 1}
              formatMl={formatMl}
              getIcon={getIcon}
              onAdd={onAdd}
              onEdit={onEdit}
              onDelete={onDelete}
              onCreate={onCreate}
            />
          );
        })}
      </ShelfList>
    </HydrationCabinet>
  );
}
