import { ApiError, assert } from './errors.js';
import { isValidDateKey } from './dates.js';

export const CATEGORIES = ['STUDY', 'ASSIGNMENT', 'EXAM', 'PROJECT', 'PERSONAL'];
export const PRIORITIES = ['HIGH', 'MEDIUM', 'LOW'];
export const ROLES = ['STUDENT', 'ADMIN'];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseId(value) {
  const id = Number(value);
  assert(Number.isInteger(id) && id > 0, 400, 'Invalid id');
  return id;
}

export function readEmail(value) {
  const email = String(value ?? '').trim().toLowerCase();
  assert(EMAIL_PATTERN.test(email), 400, 'Please enter a valid email address');
  assert(email.length <= 254, 400, 'Email address is too long');
  return email;
}

export function readPassword(value, { minLength = 8 } = {}) {
  const password = String(value ?? '');
  assert(
    password.length >= minLength,
    400,
    `Password must be at least ${minLength} characters`,
  );
  assert(password.length <= 128, 400, 'Password is too long');
  return password;
}

export function readName(value) {
  const name = String(value ?? '').trim();
  assert(name.length >= 2, 400, 'Name must be at least 2 characters');
  assert(name.length <= 80, 400, 'Name is too long');
  return name;
}

export function readRole(value) {
  const role = String(value ?? '').trim().toUpperCase();
  assert(ROLES.includes(role), 400, 'Unknown role');
  return role;
}

function readCategory(value) {
  const category = String(value ?? '').trim().toUpperCase();
  assert(CATEGORIES.includes(category), 400, 'Unknown task category');
  return category;
}

function readPriority(value) {
  const priority = String(value ?? '').trim().toUpperCase();
  assert(PRIORITIES.includes(priority), 400, 'Unknown task priority');
  return priority;
}

/**
 * Validate and normalize a task payload.
 * With `partial: true` only the provided fields are returned.
 */
export function readTaskInput(body, { partial = false } = {}) {
  const input = body && typeof body === 'object' ? body : {};
  const data = {};
  const has = (key) => Object.prototype.hasOwnProperty.call(input, key);

  if (!partial || has('title')) {
    const title = String(input.title ?? '').trim();
    assert(title.length > 0, 400, 'Task title is required');
    assert(title.length <= 150, 400, 'Task title must be 150 characters or fewer');
    data.title = title;
  }

  if (has('category')) {
    data.category = readCategory(input.category);
  }

  if (!partial || has('priority')) {
    data.priority = has('priority') ? readPriority(input.priority) : 'MEDIUM';
  }

  if (has('dueDate')) {
    const raw = input.dueDate;
    if (raw === null || raw === '') {
      data.dueDate = null;
    } else {
      const dueDate = String(raw).trim();
      assert(isValidDateKey(dueDate), 400, 'Due date must use the YYYY-MM-DD format');
      data.dueDate = dueDate;
    }
  }

  if (has('estimatedMinutes')) {
    const minutes = Number(input.estimatedMinutes);
    assert(
      Number.isInteger(minutes) && minutes >= 5 && minutes <= 600,
      400,
      'Estimated time must be between 5 and 600 minutes',
    );
    data.estimatedMinutes = minutes;
  }

  if (has('completed')) {
    assert(typeof input.completed === 'boolean', 400, 'Completed must be true or false');
    data.completed = input.completed;
  }

  return data;
}

export { ApiError };
