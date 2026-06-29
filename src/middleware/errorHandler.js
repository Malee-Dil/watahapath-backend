/**
 * Global error handler — catches anything thrown in controllers
 * that wasn't already handled, and formats it into the standard
 * API response shape so clients never see a raw stack trace.
 */
export const errorHandler = (err, req, res, next) => {
  console.error('🔥 Error:', err.message)
  if (process.env.NODE_ENV === 'development') {
    console.error(err.stack)
  }

  let status = err.statusCode || 500
  let message = err.message || 'Internal server error'

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    status = 400
    message = 'Invalid ID format'
  }

  // Mongoose duplicate key (e.g. email already exists)
  if (err.code === 11000) {
    status = 409
    const field = Object.keys(err.keyValue)[0]
    message = `${field} already exists`
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    status = 400
    message = Object.values(err.errors).map((e) => e.message).join(', ')
  }

  res.status(status).json({
    success: false,
    message,
    errors: null,
  })
}

/**
 * notFound — catches requests to routes that don't exist.
 */
export const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  })
}
