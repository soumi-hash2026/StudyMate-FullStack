import { Router } from 'express';
import { prisma } from '../db/prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { dateKeyFromDate, parseDateKeyUtc } from '../utils/dates.js';
import { ApiError } from '../utils/errors.js';
import { CATEGORIES, PRIORITIES, parseId, readTaskInput } from '../utils/validate.js';

const router = Router();

// Every task route is scoped to the authenticated user.
router.use(requireAuth);

function toPublicTask(task) {
  return {
    ...task,
    dueDate: task.dueDate ? dateKeyFromDate(task.dueDate) : null,
  };
}

function buildListWhere(req) {
  const where = { userId: req.userId };
  const { completed, category, priority, search } = req.query;

  if (completed !== undefined) {
    if (completed !== 'true' && completed !== 'false') {
      throw new ApiError(400, 'completed must be true or false');
    }
    where.completed = completed === 'true';
  }

  if (category !== undefined) {
    const value = String(category).trim().toUpperCase();
    if (!CATEGORIES.includes(value)) {
      throw new ApiError(400, 'Unknown task category');
    }
    where.category = value;
  }

  if (priority !== undefined) {
    const value = String(priority).trim().toUpperCase();
    if (!PRIORITIES.includes(value)) {
      throw new ApiError(400, 'Unknown task priority');
    }
    where.priority = value;
  }

  if (search !== undefined) {
    const term = String(search).trim();
    if (term.length > 100) {
      throw new ApiError(400, 'Search term is too long');
    }
    if (term) {
      where.title = { contains: term };
    }
  }

  return where;
}

async function findOwnedTask(req) {
  const id = parseId(req.params.id);
  const task = await prisma.task.findFirst({ where: { id, userId: req.userId } });
  if (!task) {
    // Same response whether the task does not exist or belongs to someone else.
    throw new ApiError(404, 'Task not found');
  }
  return task;
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const tasks = await prisma.task.findMany({
      where: buildListWhere(req),
      orderBy: [{ completed: 'asc' }, { dueDate: 'asc' }, { createdAt: 'desc' }],
    });

    res.json({ tasks: tasks.map(toPublicTask), count: tasks.length });
  }),
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const input = readTaskInput(req.body);

    const task = await prisma.task.create({
      data: {
        ...input,
        dueDate: input.dueDate ? parseDateKeyUtc(input.dueDate) : null,
        userId: req.userId,
      },
    });

    res.status(201).json({ task: toPublicTask(task) });
  }),
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const task = await findOwnedTask(req);
    res.json({ task: toPublicTask(task) });
  }),
);

router.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const existing = await findOwnedTask(req);
    const input = readTaskInput(req.body, { partial: true });

    if (Object.keys(input).length === 0) {
      throw new ApiError(400, 'No valid fields to update');
    }

    const data = { ...input };

    if (input.dueDate !== undefined) {
      data.dueDate = input.dueDate ? parseDateKeyUtc(input.dueDate) : null;
    }

    if (input.completed !== undefined) {
      data.completedAt = input.completed
        ? existing.completed
          ? existing.completedAt
          : new Date()
        : null;
    } else {
      // Editing task content (not a completion toggle) reopens the task.
      data.completed = false;
      data.completedAt = null;
    }

    const task = await prisma.task.update({ where: { id: existing.id }, data });
    res.json({ task: toPublicTask(task) });
  }),
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const task = await findOwnedTask(req);
    await prisma.task.delete({ where: { id: task.id } });
    res.status(204).end();
  }),
);

export default router;
