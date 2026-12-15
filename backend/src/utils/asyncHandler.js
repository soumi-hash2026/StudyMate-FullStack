/**
 * Express 4 does not forward rejected promises to the error middleware.
 * Wrap async route handlers with this helper.
 */
export function asyncHandler(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}
