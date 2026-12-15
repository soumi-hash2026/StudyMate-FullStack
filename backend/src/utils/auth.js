import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { ApiError } from './errors.js';

export const BCRYPT_ROUNDS = 10;

// Used to keep login timing similar whether or not the email exists.
export const DUMMY_PASSWORD_HASH =
  '$2b$10$/B.Bl9aXAXj/ZfwYSmaiyesNxuQfwlrF.gKjnrrdyYTdAr4kgcaBy';

export function signSessionToken(user) {
  return jwt.sign({ role: user.role }, config.jwtSecret, {
    algorithm: 'HS256',
    subject: String(user.id),
    expiresIn: config.jwtExpiresIn,
  });
}

export function startSession(res, user) {
  res.cookie(config.cookie.name, signSessionToken(user), config.cookie.options);
}

export function endSession(res) {
  res.clearCookie(config.cookie.name, {
    httpOnly: config.cookie.options.httpOnly,
    secure: config.cookie.options.secure,
    sameSite: config.cookie.options.sameSite,
    path: config.cookie.options.path,
  });
}

export function readSessionToken(req) {
  const token = req.cookies?.[config.cookie.name];
  if (!token) {
    return null;
  }

  try {
    return jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    throw new ApiError(401, 'Your session has expired, please log in again');
  }
}

export function toPublicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}
