import { PackageOpen } from 'lucide-react';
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
  return (
    <section className="home-container-deck" aria-labelledby="home-containers-title">
      <div className="section-heading home-container-heading">
        <div>
          <h2 id="home-containers-title">Seus recipientes</h2>
          <span className="section-side-note">Escolha uma carta para registrar água</span>
        </div>
      </div>

      {containers.length > 0 ? (
        <div className="home-container-grid" aria-label="Recipientes disponíveis">
          {containers.map((container, index) => (
            <ContainerTarotCard
              key={container.id}
              container={container}
              number={index + 1}
              formatMl={formatMl}
              intent="use"
              onClick={onUse}
            />
          ))}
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
