import type { LucideIcon } from 'lucide-react';
import type { ContainerKind, WaterContainer } from '../../types';
import ContainerShelf from './ContainerShelf';

interface ContainerGridProps {
  title: string;
  summary: string;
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
  title,
  summary,
  containers,
  formatMl,
  getIcon,
  onAdd,
  onEdit,
  onDelete,
  onCreate,
}: ContainerGridProps) {
  const shelfCount = Math.max(1, Math.ceil((containers.length + 1) / CONTAINERS_PER_SHELF));

  return (
    <div className="container-cabinet" role="group" aria-label="Armário de recipientes">
      <div className="section-heading container-cabinet-heading">
        <h2>{title}</h2>
        <span className="section-side-note">{summary}</span>
      </div>
      {Array.from({ length: shelfCount }, (_, shelfIndex) => {
        const start = shelfIndex * CONTAINERS_PER_SHELF;
        const shelfContainers = containers.slice(start, start + CONTAINERS_PER_SHELF);

        return (
          <ContainerShelf
            key={shelfContainers[0]?.id ?? 'new-container-shelf'}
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
    </div>
  );
}
