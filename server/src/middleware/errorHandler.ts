import type { ErrorRequestHandler, RequestHandler, Response } from 'express';
import { AppError } from '../lib/AppError';
import { logger } from '../lib/logger';

// Keyed by the `type` that body-parser puts on its errors
const BODY_ERRORS: Record<string, [code: string, message: string]> = {
  'entity.parse.failed': ['INVALID_JSON', 'Invalid JSON'],
  'entity.too.large': ['PAYLOAD_TOO_LARGE', 'Body too large'],
  'charset.unsupported': ['CHARSET_UNSUPPORTED', 'Unsupported charset'],
  'encoding.unsupported': ['ENCODING_UNSUPPORTED', 'Unsupported encoding'],
  'entity.verify.failed': ['ENTITY_VERIFY_FAILED', 'Body verification failed'],
  'parameters.too.many': ['PARAMETERS_TOO_MANY', 'Too many parameters'],
  'request.aborted': ['REQUEST_ABORTED', 'Request aborted'],
  'request.size.invalid': ['REQUEST_SIZE_INVALID', 'Content-Length mismatch'],
};

function sendError(res: Response, status: number, code: string, message: string): void {
  res.status(status).json({ error: { code, message } });
}

export const notFoundHandler: RequestHandler = (_req, res) => {
  sendError(res, 404, 'NOT_FOUND', 'Route not found');
};

export const errorHandler: ErrorRequestHandler = (err: unknown, req, res, _next) => {
  const context = { method: req.method, path: req.path };

  if (err instanceof AppError) {
    const level = err.statusCode >= 500 ? 'error' : 'warn';
    logger[level]({ ...context, err, code: err.code }, 'Application error');
    sendError(res, err.statusCode, err.code, err.message);
    return;
  }

  const { type, status } = Object(err) as { type?: unknown; status?: unknown };
  if (
    typeof type === 'string' &&
    Object.hasOwn(BODY_ERRORS, type) &&
    typeof status === 'number' &&
    status < 500
  ) {
    const [code, message] = BODY_ERRORS[type];
    logger.warn({ ...context, code }, 'Invalid request body');
    sendError(res, status, code, message);
    return;
  }

  logger.error({ ...context, err }, 'Unhandled error');
  sendError(res, 500, 'INTERNAL_ERROR', 'Internal server error');
};
