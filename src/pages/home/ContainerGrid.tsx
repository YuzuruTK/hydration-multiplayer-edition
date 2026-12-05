import { PackageOpen } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { WaterContainer } from '../../types';
import ContainerTarotCard from '../../components/ContainerTarotCard';

interface ContainerGridProps {
  containers: WaterContainer[];
  formatMl: (amount: number) => string;
  onUse: (container: WaterContainer) => void;
  onOpenInventory: () => void;
}

export default function ContainerGrid({
  containers,
  formatMl,
  onUse,
  onOpenInventory,
}: ContainerGridProps) {
  const center = (containers.length - 1) / 2;

  return (
    <section className="home-container-deck" aria-label="Deck de recipientes">
      {containers.length > 0 ? (
        <div className="home-container-grid" aria-label="Escolha um recipiente para registrar água">
          <div className="home-container-hand">
            {containers.map((container, index) => {
              const offset = index - center;
              const rotation = Math.max(-10, Math.min(10, offset * 3.5));
              const lift = Math.min(Math.abs(offset) * 5, 12);
              const deckStyle = {
                '--deck-angle': rotation + 'deg',
                '--deck-offset-y': lift + 'px',
                zIndex: containers.length - Math.round(Math.abs(offset) * 2),
              } as CSSProperties;

              return (
                <ContainerTarotCard
                  key={container.id}
                  container={container}
                  number={index + 1}
                  formatMl={formatMl}
                  intent="use"
                  onClick={onUse}
                  style={deckStyle}
                />
              );
            })}
          </div>
        </div>
      ) : (
        <div className="home-container-empty">
          <span className="home-container-empty-icon"><PackageOpen size={25} /></span>
          <div>
            <strong>Sua bancada está esperando pelos recipientes.</strong>
            <p>Adicione seus copos e garrafas no Inventário para começar.</p>
          </div>
          <button type="button" className="button button-soft" onClick={onOpenInventory}>
            Abrir Inventário
          </button>
        </div>
      )}
    </section>
  );
}
