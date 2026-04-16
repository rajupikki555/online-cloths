const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Default error
  let error = { 
    message: err.message || 'Internal Server Error', 
    statusCode: err.statusCode || 500 
  };

  // PostgreSQL unique violation
  if (err.code === '23505') {
    error.message = 'Duplicate entry';
    error.statusCode = 400;
  }

  // PostgreSQL foreign key violation
  if (err.code === '23503') {
    error.message = 'Referenced record not found';
    error.statusCode = 400;
  }

  // Validation error
  if (err.name === 'ValidationError') {
    error.message = err.message;
    error.statusCode = 400;
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    error.message = 'Invalid token';
    error.statusCode = 401;
  }

  if (err.name === 'TokenExpiredError') {
    error.message = 'Token expired';
    error.statusCode = 401;
  }

  res.status(error.statusCode).json({
    success: false,
    message: error.message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

module.exports = { errorHandler, notFound };