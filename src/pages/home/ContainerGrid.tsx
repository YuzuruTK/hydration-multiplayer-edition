import { useEffect, useRef, useState } from 'react';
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

interface DeckBounds {
  width: number;
  height: number;
}

export default function ContainerGrid({
  containers,
  formatMl,
  onUse,
  onOpenInventory,
}: ContainerGridProps) {
  const deckRef = useRef<HTMLDivElement>(null);
  const [bounds, setBounds] = useState<DeckBounds>({ width: 0, height: 0 });
  const center = (containers.length - 1) / 2;

  useEffect(() => {
    const element = deckRef.current;
    if (!element) return;

    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      setBounds({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      });
    });

    observer.observe(element);
    return () => observer.disconnect();
  }, [containers.length]);

  // Fit the entire hand inside the available width and height, including rotated corners.
  const availableWidth = Math.max(bounds.width - 24, 0);
  const availableHeight = Math.max(bounds.height - 42, 0);
  const horizontalCardWidth = availableWidth / (1.24 + Math.max(containers.length - 1, 0) * 0.58);
  const verticalCardWidth = availableHeight / 1.58;
  const cardWidth = bounds.width > 0 && bounds.height > 0
    ? Math.max(0, Math.min(170, horizontalCardWidth, verticalCardWidth))
    : 0;

  return (
    <section className="home-container-deck" aria-label="Deck de recipientes">
      {containers.length > 0 ? (
        <div className="home-container-grid" ref={deckRef} aria-label="Escolha um recipiente para registrar água">
          <div className="home-container-hand">
            {containers.map((container, index) => {
              const offset = index - center;
              const rotation = Math.max(-10, Math.min(10, offset * 3.5));
              const horizontalOffset = offset * cardWidth * 0.58;
              const verticalOffset = Math.min(Math.abs(offset) * 3, 18);
              const deckStyle = {
                left: 'calc(50% + ' + horizontalOffset + 'px)',
                top: '50%',
                width: cardWidth + 'px',
                '--deck-angle': rotation + 'deg',
                '--deck-offset-y': verticalOffset + 'px',
                zIndex: Math.round(100 - Math.abs(offset) * 2),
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
