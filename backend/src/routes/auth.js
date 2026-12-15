import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { prisma } from '../db/prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  BCRYPT_ROUNDS,
  DUMMY_PASSWORD_HASH,
  endSession,
  startSession,
  toPublicUser,
} from '../utils/auth.js';
import { ApiError } from '../utils/errors.js';
import { readEmail, readName, readPassword } from '../utils/validate.js';

const router = Router();

const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
};

router.post(
  '/register',
  authLimiter,
  asyncHandler(async (req, res) => {
    const name = readName(req.body?.name);
    const email = readEmail(req.body?.email);
    const password = readPassword(req.body?.password);
    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

    let user;
    try {
      // The role is never read from the request: new accounts are students.
      user = await prisma.user.create({
        data: { name, email, passwordHash },
        select: publicUserSelect,
      });
    } catch (error) {
      if (error.code === 'P2002') {
        throw new ApiError(409, 'An account with this email already exists');
      }
      throw error;
    }

    startSession(res, user);
    res.status(201).json({ user: toPublicUser(user) });
  }),
);

router.post(
  '/login',
  authLimiter,
  asyncHandler(async (req, res) => {
    const email = readEmail(req.body?.email);
    const password = readPassword(req.body?.password);

    const user = await prisma.user.findUnique({ where: { email } });
    const passwordMatches = await bcrypt.compare(
      password,
      user?.passwordHash ?? DUMMY_PASSWORD_HASH,
    );

    if (!user || !passwordMatches) {
      throw new ApiError(401, 'Invalid email or password');
    }

    startSession(res, user);
    res.json({ user: toPublicUser(user) });
  }),
);

router.post('/logout', (_req, res) => {
  endSession(res);
  res.json({ message: 'Logged out' });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

export default router;
