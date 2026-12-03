import { Clock3, Pencil, Trash2 } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { WaterLog } from '../types';

interface ActivityLogRowProps {
  log: WaterLog;
  icon: LucideIcon;
  strokeWidth?: number;
  formatMl: (amount: number) => string;
  timeZone?: string;
  onEdit?: () => void;
  onDelete?: () => void;
}

export default function ActivityLogRow({
  log,
  icon: ActivityIcon,
  strokeWidth = 1.8,
  formatMl,
  timeZone,
  onEdit,
  onDelete,
}: ActivityLogRowProps) {
  const time = new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    ...(timeZone ? { timeZone } : {}),
  }).format(new Date(log.consumedAt));

  return (
    <div className="activity-row">
      <div className="activity-icon"><ActivityIcon size={18} strokeWidth={strokeWidth} /></div>
      <div className="activity-copy">
        <strong>{log.containerName}</strong>
        <span><Clock3 size={13} /> {time}</span>
      </div>
      <strong className="activity-amount">+{formatMl(log.amountMl)}</strong>
      {onEdit && (
        <button type="button" className="activity-edit" aria-label={'Editar horário de ' + log.containerName} onClick={onEdit}>
          <Pencil size={15} />
        </button>
      )}
      {onDelete && (
        <button type="button" className="activity-delete" aria-label="Remover registro" onClick={onDelete}>
          <Trash2 size={15} />
        </button>
      )}
    </div>
  );
}
