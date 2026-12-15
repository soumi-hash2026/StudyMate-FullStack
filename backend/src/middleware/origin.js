import { config } from '../config.js';
import { ApiError } from '../utils/errors.js';

const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/**
 * CSRF hardening: cookie-authenticated mutations must come from an allowed
 * browser origin. Requests without an Origin header (curl, server-to-server,
 * same-origin navigations) are left to the SameSite cookie policy.
 */
export function verifyOrigin(req, _res, next) {
  if (!STATE_CHANGING_METHODS.has(req.method)) {
    return next();
  }

  const origin = req.get('origin');
  if (!origin) {
    return next();
  }

  if (config.clientOrigins.includes(origin)) {
    return next();
  }

  try {
    if (new URL(origin).host === req.get('host')) {
      return next();
    }
  } catch {
    // Malformed Origin header falls through to the rejection below.
  }

  return next(new ApiError(403, 'Request blocked by the origin check'));
}
