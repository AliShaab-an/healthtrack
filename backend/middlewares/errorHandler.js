/**
 * Error Handler Middleware
 * Catches errors and sends appropriate JSON responses
 */
const errorHandler = (err, req, res, next) => {
  console.error("Error:", err);

  // Default error response
  const status = err.status || 500;
  const message = err.message || "Internal Server Error";

  // Validation error from express-validator
  if (err.array) {
    const errors = err.array().map((e) => ({
      field: e.param,
      message: e.msg,
    }));
    return res.status(400).json({
      success: false,
      message: "Validation error",
      errors,
    });
  }

  // MySQL error handling
  if (err.sqlState) {
    // Duplicate email error
    if (err.errno === 1062) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    // Foreign key constraint error
    if (err.errno === 1452) {
      return res.status(400).json({
        success: false,
        message: "Invalid user reference",
      });
    }
  }

  res.status(status).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === "development" && { error: err }),
  });
};

module.exports = errorHandler;
