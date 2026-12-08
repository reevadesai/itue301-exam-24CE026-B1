// 404 handler for unknown API routes
function notFoundHandler(req, res, next) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

// Global error handler registered last in server.js
function errorHandler(err, req, res, next) {
  // Handle Mongoose schema validation errors
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((item) => item.message);
    return res.status(400).json({
      success: false,
      message: messages.join('. '),
      errors: messages,
    });
  }

  // Handle MongoDB duplicate key errors (e.g., duplicate email or appointmentNo)
  if (err.code === 11000) {
    const duplicateField = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(409).json({
      success: false,
      message: `An entry with this ${duplicateField} already exists.`,
    });
  }

  // Handle invalid MongoDB ObjectId / type cast errors
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid value provided for ${err.path || 'parameter'}.`,
    });
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode === 500
      ? 'Something went wrong on the server. Please try again later.'
      : err.message;

  res.status(statusCode).json({
    success: false,
    message,
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
