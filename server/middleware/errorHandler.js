module.exports = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({
      success: false,
      error: { code: "INVALID_JSON", message: "Request body contains invalid JSON" },
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({
      success: false,
      error: { code: "INVALID_ID", message: "Invalid business ID" },
    });
  }

  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Business validation failed",
        details: Object.keys(error.errors).map((key) => key),
      },
    });
  }

  if (error.statusCode === 400) {
    return res.status(400).json({
      success: false,
      error: {
        code: error.code || "BAD_REQUEST",
        message: error.message,
        ...(error.details ? { details: error.details } : {}),
      },
    });
  }

  console.error("Unhandled API error:", error.message);
  res.status(500).json({
    success: false,
    error: { code: "INTERNAL_ERROR", message: "An internal server error occurred" },
  });
};
