import type { ReactElement } from 'react';

interface ErrorMessageProps {
  message: string;
}

export function ErrorMessage({ message }: ErrorMessageProps): ReactElement {
  return (
    <p className="error" role="alert">
      {message}
    </p>
  );
}
