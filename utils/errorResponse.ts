class ErrorResponse extends Error {
  errorCode: string;
  httpStatus: number;
  constructor(message: string, httpStatus: number = 400, errorCode?: string) {
    // errorCode is for translation in the frontend
    super(message);
    this.errorCode = errorCode || message; // fallback to non-translated in case no error code is available
    this.httpStatus = httpStatus;
  }
}

export default ErrorResponse;
