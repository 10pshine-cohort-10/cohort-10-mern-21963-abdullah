export class AppError extends Error {
  readonly statusCode: number;
  readonly code: string;

  constructor(statusCode: number, code: string, message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

export const unauthorized = (): AppError =>
  new AppError(401, 'UNAUTHORIZED', 'Authentication required');

export function rethrowAs(code: string, message: string): (err: unknown) => never {
  return (err) => {
    throw err instanceof AppError ? err : new AppError(500, code, message, { cause: err });
  };
}
