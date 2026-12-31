import { useState, type SyntheticEvent } from 'react';
import { errorMessage } from '../api/client';

export interface SubmitState {
  error: string | null;
  isSubmitting: boolean;
  handleSubmit(event: SyntheticEvent): Promise<void>;
}

export function useSubmit(action: () => Promise<void>): SubmitState {
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: SyntheticEvent): Promise<void> {
    e.preventDefault();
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
