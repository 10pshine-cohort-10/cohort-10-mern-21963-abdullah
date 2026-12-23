import type { InputHTMLAttributes, ReactElement } from 'react';

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export function TextField({ label, onChange, ...inputProps }: TextFieldProps): ReactElement {
  return (
    <label>
      {label}
      <input {...inputProps} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}
