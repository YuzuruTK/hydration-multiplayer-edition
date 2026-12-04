import type { WaterContainer } from '../types';
import ContainerArtwork from './ContainerArtwork';

type ContainerCardIntent = 'use' | 'edit';

interface ContainerTarotCardProps {
  container: WaterContainer;
  number: number;
  formatMl: (amount: number) => string;
  intent: ContainerCardIntent;
  onClick: (container: WaterContainer) => void;
}

function toRomanNumeral(value: number): string {
  if (!Number.isInteger(value) || value < 1 || value > 3999) return String(value);

  const numerals: Array<[number, string]> = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
    [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
    [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ];
  let remaining = value;
  let result = '';

  for (const [amount, numeral] of numerals) {
    while (remaining >= amount) {
      result += numeral;
      remaining -= amount;
    }
  }

  return result;
}

export default function ContainerTarotCard({
  container,
  number,
  formatMl,
  intent,
  onClick,
}: ContainerTarotCardProps) {
  const actionLabel = intent === 'use' ? 'Registrar consumo com' : 'Editar';

  return (
    <button
      type="button"
      className="container-card container-tarot-card"
      onClick={() => onClick(container)}
      aria-label={actionLabel + ' ' + container.name + ', ' + formatMl(container.amountMl)}
      title={container.name}
    >
      <span className="container-tarot-id">{String(number).padStart(2, '0')}</span>
      <ContainerArtwork kind={container.kind} />
      <span className="container-tarot-capacity">+{formatMl(container.amountMl)}</span>
      <span className="container-tarot-roman">{toRomanNumeral(number)}</span>
    </button>
  );
}
