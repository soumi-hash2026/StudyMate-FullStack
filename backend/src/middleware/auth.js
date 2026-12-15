import { prisma } from '../db/prisma.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { readSessionToken, toPublicUser } from '../utils/auth.js';
import { ApiError } from '../utils/errors.js';

/**
 * Validates the session cookie, reloads the user from the database and
 * exposes `req.user` / `req.userId` to the next handlers. Reloading on each
 * request means a role change or account deletion takes effect immediately
 * instead of waiting for the token to expire.
 */
export const requireAuth = asyncHandler(async (req, _res, next) => {
  const payload = readSessionToken(req);
  if (!payload) {
    throw new ApiError(401, 'Authentication required');
  }

  const id = Number(payload.sub);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError(401, 'Invalid session');
  }

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    throw new ApiError(401, 'Your session is no longer valid');
  }

  req.user = toPublicUser(user);
  req.userId = user.id;
  next();
});

export function requireAdmin(req, _res, next) {
  if (req.user?.role !== 'ADMIN') {
    return next(new ApiError(403, 'Administrator access required'));
  }
  return next();
}
