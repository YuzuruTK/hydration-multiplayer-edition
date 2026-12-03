interface PeriodOption<T extends string | number> {
  value: T;
  label: string;
}

interface PeriodSelectorProps<T extends string | number> {
  options: readonly PeriodOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  role?: 'tablist' | 'group';
}

export default function PeriodSelector<T extends string | number>({
  options,
  value,
  onChange,
  ariaLabel,
  role = 'group',
}: PeriodSelectorProps<T>) {
  return (
    <div className="period-tabs" role={role} aria-label={ariaLabel}>
      {options.map((option) => {
        const selected = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role={role === 'tablist' ? 'tab' : undefined}
            aria-selected={role === 'tablist' ? selected : undefined}
            aria-pressed={role === 'group' ? selected : undefined}
            className={selected ? 'period-tab active' : 'period-tab'}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
