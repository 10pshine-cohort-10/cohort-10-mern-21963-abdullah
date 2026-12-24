import type { ErrorRequestHandler, RequestHandler } from 'express';
import { AppError } from '../lib/AppError';
import { logger } from '../lib/logger';

export const notFoundHandler: RequestHandler = (req, res) => {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.originalUrl} was not found`,
    },
  });
};

function isPayloadTooLarge(err: unknown): boolean {
  return err instanceof Error && 'type' in err && err.type === 'entity.too.large';
}

interface ClientBodyParserError {
  statusCode: number;
  code: string;
  message: string;
}

function bodyParserErrorMessage(type: string): string | null {
  switch (type) {
    case 'charset.unsupported':
      return 'Request body charset is not supported';
    case 'encoding.unsupported':
      return 'Request body encoding is not supported';
    case 'entity.verify.failed':
      return 'Request body verification failed';
    case 'parameters.too.many':
      return 'Request contains too many parameters';
    case 'request.aborted':
      return 'Request was aborted before the body was received';
    case 'request.size.invalid':
      return 'Request body size does not match Content-Length';
    default:
      return null;
  }
}

function getClientBodyParserError(err: unknown): ClientBodyParserError | null {
  if (!(err instanceof Error) || !('type' in err) || typeof err.type !== 'string') {
    return null;
  }
  if (!('status' in err) || typeof err.status !== 'number') {
    return null;
  }
  if (err.status < 400 || err.status >= 500) {
    return null;
  }

  const message = bodyParserErrorMessage(err.type);
  if (message === null) {
    return null;
  }

  return {
    statusCode: err.status,
    code: err.type.toUpperCase().replace('.', '_'),
    message,
  };
}

export const errorHandler: ErrorRequestHandler = (err: unknown, req, res, _next) => {
  if (err instanceof AppError) {
    const level = err.statusCode >= 500 ? 'error' : 'warn';
    logger[level](
      { err, code: err.code, method: req.method, path: req.path },
      'Application error',
    );
    res.status(err.statusCode).json({ error: { code: err.code, message: err.message } });
    return;
  }

  if (err instanceof SyntaxError && 'body' in err) {
    logger.warn({ method: req.method, path: req.path }, 'Malformed JSON body');
    res.status(400).json({
      error: { code: 'INVALID_JSON', message: 'Request body must be valid JSON' },
    });
    return;
  }

  if (isPayloadTooLarge(err)) {
    logger.warn({ method: req.method, path: req.path }, 'Request body too large');
    res.status(413).json({
      error: { code: 'PAYLOAD_TOO_LARGE', message: 'Request body is too large' },
    });
    return;
  }

  const clientError = getClientBodyParserError(err);
  if (clientError !== null) {
    logger.warn(
      { method: req.method, path: req.path, code: clientError.code },
      'Invalid request body',
    );
    res.status(clientError.statusCode).json({
      error: { code: clientError.code, message: clientError.message },
    });
    return;
  }

  logger.error({ err, method: req.method, path: req.path }, 'Unhandled error');
  res.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' },
  });
};
