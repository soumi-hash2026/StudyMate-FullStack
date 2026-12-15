import { ApiError } from '../utils/errors.js';

export function notFoundHandler(_req, _res, next) {
  next(new ApiError(404, 'Endpoint not found'));
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(error, _req, res, _next) {
  let status = 500;
  let message = 'Something went wrong on the server';

  if (error instanceof ApiError) {
    status = error.status;
    message = error.message;
  } else if (error.type === 'entity.parse.failed') {
    status = 400;
    message = 'Invalid JSON body';
  } else if (error.type === 'entity.too.large') {
    status = 413;
    message = 'Request body is too large';
  } else if (Number.isInteger(error.status) && error.status >= 400 && error.status < 500) {
    status = error.status;
    message = error.message || 'Invalid request';
  }

  if (status >= 500) {
    console.error('[StudyMate API]', error);
  }

  res.status(status).json({ error: message });
}
