import { useState, type FormEvent } from 'react';
import { errorMessage } from '../api/client';

export interface SubmitState {
  error: string | null;
  isSubmitting: boolean;
  handleSubmit(event: FormEvent): Promise<void>;
}

export function useSubmit(action: () => Promise<void>): SubmitState {
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent): Promise<void> {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await action();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return { error, isSubmitting, handleSubmit };
}
