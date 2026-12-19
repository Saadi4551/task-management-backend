// A custom error that carries an HTTP status code.
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true; // an expected error (bad input, not found...), not a bug
  }
}

module.exports = AppError;