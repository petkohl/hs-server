import ErrorResponse from 'utils/errorResponse';

const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // extract filename of error stack
  const callingFile = err.stack.split('\n')[1];

  console.log(
    'Error:',
    req.method, // GET, POST, PUT, DELETE
    req.url, // the url of the request
    '\n' + error.message, // the error message
    '\n' + callingFile // the file that caused the error (option + click in console > jump to file)
  );

  // console.log(err.stack) // optional for even deeper analysis

  // Postgres bad ObjectId
  if (err.name == 'CastError') {
    console.log('probably not well handled error here');
    const message = `Resource not found with id of ${err.value}`;
    error = new ErrorResponse(message, 404);
  }

  // Postgres duplicate key
  if (err.code === 11000) {
    console.log('probably not well handled error here');
    const message = 'Duplicate field value entered';
    error = new ErrorResponse(message, 400);
  }

  // Object.values merken !!!
  // Sequelize validation error
  if (err.name === 'validationError') {
    // Aus den einzelnen Fehlermeldungen ein string[] bauen
    const messages = Object.values(err.errors).map((val) =>
      typeof val === 'object' && val !== null && 'message' in val
        ? (val as { message: string }).message
        : 'no error message'
    );

    const messageString = messages.join(', ');
    error = new ErrorResponse(messageString, 400);
  }

  if (err.name === 'SequelizeUniqueConstraintError') {
    console.log('probably not well handled error here');
    // Extract more specific error message from Sequelize error
    let message = 'Object already exists';
    if (err.errors && err.errors.length > 0) {
      const firstError = err.errors[0];
      if (firstError.message) {
        message = firstError.message;
      } else if (firstError.path && firstError.value) {
        message = `${firstError.path} '${firstError.value}' already exists`;
      }
    } else if (err.original && err.original.detail) {
      // PostgreSQL error detail contains useful information
      message = err.original.detail;
    }
    error = new ErrorResponse(message, 400);
    console.log(err);
  }

  if (err.name === 'SequelizeDatabaseError') {
    console.log('SequelizeDatabaseError details:', err);
    console.log('SQL:', err.sql);
    console.log('Parameters:', err.parameters);
    error = new ErrorResponse(`Database error: ${err.message}`, 400);
  }

  res.status(error.httpStatus || 500).json({
    success: false,
    message: error.message || 'Server Error',
    errorCode: error.errorCode || 'error',
  });
};

export default errorHandler;
