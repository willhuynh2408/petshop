import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from "react";

interface StepperProps {
  value: number;
  max: number;
  min?: number;
  onChange: (n: number) => void;
  label: string;
}

export function Stepper({ value, max, onChange, label, min = 1 }: StepperProps) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" aria-label="Bớt một" disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
      <output aria-live="polite">{value}</output>
      <button type="button" aria-label="Thêm một" disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
    </div>
  );
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; hint?: ReactNode; area?: boolean };

export function Field({ label, error, hint, area, ...props }: FieldProps) {
  const id = useId();
  const described = [error && `${id}-e`, hint && `${id}-h`].filter(Boolean).join(" ") || undefined;
  const shared = { id, "aria-invalid": error ? true : undefined, "aria-describedby": described };
  return (
    <div className="field">
      <label htmlFor={id}>{label}{!props.required && <small> (không bắt buộc)</small>}</label>
      {area ? <textarea {...shared} name={props.name} required={props.required} defaultValue={props.defaultValue} rows={4} /> : <input {...props} {...shared} />}
      {hint && <p id={`${id}-h`} className="muted">{hint}</p>}
      {error && <p id={`${id}-e`} className="error">{error}</p>}
    </div>
  );
}

export function Select({ label, error, children, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { label: string; error?: string }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select {...props} id={id} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-e` : undefined}>{children}</select>
      {error && <p id={`${id}-e`} className="error">{error}</p>}
    </div>
  );
}
