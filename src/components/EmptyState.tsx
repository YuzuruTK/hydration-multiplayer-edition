import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  strokeWidth?: number;
  role?: 'alert' | 'status';
}

export default function EmptyState({
  title,
  description,
  icon: Icon,
  strokeWidth = 1.8,
  role,
}: EmptyStateProps) {
  return (
    <div className="empty-state" role={role}>
      {Icon && <div className="empty-icon"><Icon size={24} strokeWidth={strokeWidth} /></div>}
      <div>
        <strong>{title}</strong>
        {description && <p>{description}</p>}
      </div>
    </div>
  );
}
