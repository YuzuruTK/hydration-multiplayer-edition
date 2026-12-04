import { Plus } from 'lucide-react';
import type { WaterContainer } from '../types';
import HydrationCabinet from '../components/cabinet/HydrationCabinet';
import ShelfContent from '../components/cabinet/ShelfContent';
import ShelfLevel from '../components/cabinet/ShelfLevel';
import ShelfList from '../components/cabinet/ShelfList';
import ShelfSurface from '../components/cabinet/ShelfSurface';
import ContainerTarotCard from '../components/ContainerTarotCard';
import TarotCard from '../components/TarotCard';

interface InventoryPageProps {
  containers: WaterContainer[];
  formatMl: (amount: number) => string;
  onCreate: () => void;
  onEdit: (container: WaterContainer) => void;
}

const ITEMS_PER_SHELF = 4;

export default function InventoryPage({
  containers,
  formatMl,
  onCreate,
  onEdit,
}: InventoryPageProps) {
  const shelfCount = Math.max(1, Math.ceil((containers.length + 1) / ITEMS_PER_SHELF));

  return (
    <section className="inventory-page" aria-labelledby="inventory-title">
      <HydrationCabinet label="Estante do inventário" className="inventory-cabinet">
        <div className="page-heading inventory-cabinet-heading">
          <div>
            <span className="eyebrow">SEUS RECIPIENTES</span>
            <h1 id="inventory-title">Inventário</h1>
            <p>Organize os copos e garrafas que ficam na sua bancada.</p>
          </div>
        </div>

        <ShelfList>
          {Array.from({ length: shelfCount }, (_, shelfIndex) => {
            const firstSlot = shelfIndex * ITEMS_PER_SHELF;

            return (
              <ShelfLevel key={'inventory-shelf-' + shelfIndex} shelfNumber={shelfIndex + 1}>
                <ShelfContent>
                  {Array.from({ length: ITEMS_PER_SHELF }, (_, slotIndex) => {
                    const itemIndex = firstSlot + slotIndex;

                    if (itemIndex === 0) {
                      return (
                        <div key="add-container" className="container-card-slot">
                          <TarotCard
                            className="container-card container-tarot-card container-tarot-add-card"
                            ariaLabel="Adicionar novo recipiente"
                            onClick={onCreate}
                          >
                            <span className="container-tarot-add-icon">
                              <Plus size={36} strokeWidth={1.7} />
                            </span>
                            <span className="container-tarot-add-label">Adicionar</span>
                          </TarotCard>
                        </div>
                      );
                    }

                    const containerIndex = itemIndex - 1;
                    const container = containers[containerIndex];
                    if (!container) return null;

                    return (
                      <ContainerTarotCard
                        key={container.id}
                        container={container}
                        number={containerIndex + 1}
                        formatMl={formatMl}
                        intent="edit"
                        onClick={onEdit}
                      />
                    );
                  })}
                </ShelfContent>
                <ShelfSurface />
              </ShelfLevel>
            );
          })}
        </ShelfList>
      </HydrationCabinet>
    </section>
  );
}
