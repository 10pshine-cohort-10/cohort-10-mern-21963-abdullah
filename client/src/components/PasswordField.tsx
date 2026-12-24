import { Eye, EyeOff } from 'lucide-react';
import { useId, useState, type ReactElement } from 'react';

interface PasswordFieldProps {
  value: string;
  onChange: (value: string) => void;
  autoComplete: 'current-password' | 'new-password';
  minLength?: number;
}

export function PasswordField({ onChange, ...inputProps }: PasswordFieldProps): ReactElement {
  const id = useId();
  const [isVisible, setIsVisible] = useState(false);
  const Icon = isVisible ? EyeOff : Eye;

  return (
    <div className="field">
      <label htmlFor={id}>Password</label>
      <div className="password">
        <input
          {...inputProps}
          id={id}
          type={isVisible ? 'text' : 'password'}
          onChange={(event) => onChange(event.target.value)}
          required
        />
        <button
          type="button"
          aria-label={isVisible ? 'Hide password' : 'Show password'}
          onClick={() => setIsVisible((current) => !current)}
        >
          <Icon size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
