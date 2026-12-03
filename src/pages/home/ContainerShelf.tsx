import { Plus } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ContainerKind, WaterContainer } from '../../types';
import ContainerCard from './ContainerCard';

interface ContainerShelfProps {
  containers: WaterContainer[];
  shelfNumber: number;
  showCreate: boolean;
  formatMl: (amount: number) => string;
  getIcon: (kind: ContainerKind) => LucideIcon;
  onAdd: (container: WaterContainer) => void;
  onEdit: (container: WaterContainer) => void;
  onDelete: (id: string) => void;
  onCreate: () => void;
}

export default function ContainerShelf({
  containers,
  shelfNumber,
  showCreate,
  formatMl,
  getIcon,
  onAdd,
  onEdit,
  onDelete,
  onCreate,
}: ContainerShelfProps) {
  return (
    <div className="container-shelf" role="group" aria-label={'Prateleira ' + shelfNumber}>
      <div className="container-shelf-items">
        {containers.map((container) => (
          <ContainerCard
            key={container.id}
            container={container}
            formatMl={formatMl}
            Icon={getIcon(container.kind)}
            onAdd={onAdd}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}

        {showCreate && (
          <button type="button" className="container-card add-container-card" onClick={onCreate}>
            <span className="add-container-icon"><Plus size={22} /></span>
            <strong>Novo recipiente</strong>
            <span>Personalize do seu jeito</span>
          </button>
        )}
      </div>
    </div>
  );
}
