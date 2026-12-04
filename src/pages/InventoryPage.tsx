import { Plus } from 'lucide-react';
import type { WaterContainer } from '../types';
import ContainerTarotCard from '../components/ContainerTarotCard';

interface InventoryPageProps {
  containers: WaterContainer[];
  formatMl: (amount: number) => string;
  onCreate: () => void;
  onEdit: (container: WaterContainer) => void;
}

export default function InventoryPage({
  containers,
  formatMl,
  onCreate,
  onEdit,
}: InventoryPageProps) {
  return (
    <section className="inventory-page" aria-labelledby="inventory-title">
      <div className="page-heading inventory-page-heading">
        <div>
          <span className="eyebrow">SEUS RECIPIENTES</span>
          <h1 id="inventory-title">Inventário</h1>
          <p>Gerencie os recipientes disponíveis na sua bancada.</p>
        </div>
      </div>

      <div className="inventory-grid" aria-label="Recipientes cadastrados">
        <button
          type="button"
          className="container-card container-tarot-card container-tarot-add-card"
          onClick={onCreate}
          aria-label="Adicionar novo recipiente"
        >
          <span className="container-tarot-add-icon"><Plus size={36} strokeWidth={1.7} /></span>
          <span className="container-tarot-add-label">Adicionar</span>
        </button>

        {containers.map((container, index) => (
          <ContainerTarotCard
            key={container.id}
            container={container}
            number={index + 1}
            formatMl={formatMl}
            intent="edit"
            onClick={onEdit}
          />
        ))}
      </div>
    </section>
  );
}
