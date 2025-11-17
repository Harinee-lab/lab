export function notFound(req, res, next) {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  error.status = 404;
  next(error);
}

export function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const message = err.message || 'Server Error';
  const details = err.details || undefined;
  if (process.env.NODE_ENV !== 'test') {
    console.error(err);
  }
  res.status(status).json({ message, ...(details && { details }) });
}
