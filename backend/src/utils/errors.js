export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function assert(condition, status, message) {
  if (!condition) {
    throw new ApiError(status, message);
  }
}
