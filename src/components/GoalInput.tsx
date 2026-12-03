interface GoalInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onCalculate: () => void;
  helperText?: string;
  autoFocus?: boolean;
}

export default function GoalInput({
  label,
  value,
  onChange,
  onCalculate,
  helperText,
  autoFocus = false,
}: GoalInputProps) {
  return (
    <>
      <label className="field-label">
        {label}
        <span className="goal-input-row">
          <input
            type="number"
            min="100"
            max="10000"
            step="50"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            required
            autoFocus={autoFocus}
          />
          <button type="button" className="button button-outline goal-calculate-button" onClick={onCalculate}>
            Calcular ideal
          </button>
        </span>
      </label>
      {helperText && <p className="field-hint">{helperText}</p>}
    </>
  );
}
