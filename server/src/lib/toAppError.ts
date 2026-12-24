import { AppError } from './AppError';

export function toAppError(err: unknown, code: string, message: string): AppError {
  return err instanceof AppError ? err : new AppError(500, code, message, { cause: err });
}
