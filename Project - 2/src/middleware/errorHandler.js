"use strict";

const mongoose = require("mongoose");
const env = require("../config/env");
const ApiError = require("../utils/ApiError");

/**
 * Handles unmatched API endpoints with a structured 404 response.
 */
function notFoundHandler(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

/**
 * Centralized Express error-handling middleware.
 * Normalizes Mongoose, JSON parsing, operational, and unexpected errors
 * without leaking internal stack traces or credentials.
 */
function errorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error.";
  let errors = err.errors || null;

  // Malformed JSON request payload
  if (
    err.type === "entity.parse.failed" ||
    (err instanceof SyntaxError && err.status === 400 && "body" in err)
  ) {
    statusCode = 400;
    message = "Malformed JSON in request body.";
    errors = null;
  } else if (err.type === "entity.too.large") {
    statusCode = 413;
    message = "Request payload exceeds the maximum allowed size.";
    errors = null;
  } else if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = `Invalid ${err.path || "identifier"} format.`;
    errors = null;
  } else if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 422;
    message = "Validation failed. Please review your input.";
    errors = Object.values(err.errors).map((validationErr) => ({
      field: validationErr.path,
      message: validationErr.message,
    }));
  } else if (err && err.code === 11000) {
    statusCode = 409;
    const duplicateField = err.keyValue
      ? Object.keys(err.keyValue)[0]
      : "record";
    message = `A record with this ${duplicateField} already exists.`;
    errors = null;
  } else if (
    err.name === "MongooseServerSelectionError" ||
    err.name === "MongoNetworkError"
  ) {
    statusCode = 503;
    message =
      "Database service is currently unavailable. Please try again later.";
    errors = null;
  } else if (err.message === "Not allowed by CORS") {
    statusCode = 403;
    message = "Origin is not permitted by CORS policy.";
    errors = null;
  }

  // Never expose internal error details for unexpected 5xx failures
  if (statusCode >= 500 && env.isProduction) {
    message =
      statusCode === 503
        ? "Service temporarily unavailable."
        : "An unexpected server error occurred.";
    errors = null;
  } else if (statusCode >= 500 && !err.isOperational && statusCode === 500) {
    message = "An unexpected server error occurred.";
    errors = null;
  }

  if (env.nodeEnv !== "test" && statusCode >= 500) {
    console.error(
      `[Error ${statusCode}] ${req.method} ${req.originalUrl}:`,
      err
    );
  }

  const payload = {
    success: false,
    message,
  };

  if (Array.isArray(errors) && errors.length > 0) {
    payload.errors = errors;
  }

  res.status(statusCode).json(payload);
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
