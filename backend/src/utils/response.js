// Backend API Response Helper
export class ApiResponse {
  constructor(statusCode, data, message = 'Success') {
    this.statusCode = statusCode;
    this.data = data;
    this.message = message;
    this.success = statusCode < 400;
  }

  send(res) {
    return res.status(this.statusCode).json({
      success: this.success,
      statusCode: this.statusCode,
      data: this.data,
      message: this.message,
    });
  }
}

export class ApiError extends Error {
  constructor(statusCode, message = 'An error occurred', errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.success = false;
  }
}

// Helper functions
export const sendSuccess = (res, statusCode, data, message) => {
  return new ApiResponse(statusCode, data, message).send(res);
};

export const sendError = (res, statusCode, message, errors) => {
  return res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    errors: errors || [],
  });
};
