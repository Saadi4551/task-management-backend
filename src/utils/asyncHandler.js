// Wraps an async controller so any thrown error goes to the error handler,
// which saves us from writing try/catch in every function.
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncHandler;