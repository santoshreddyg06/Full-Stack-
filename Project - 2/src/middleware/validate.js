"use strict";

const mongoose = require("mongoose");
const ApiError = require("../utils/ApiError");
const {
  sanitizeText,
  sanitizeEmail,
  stripMongoOperators,
} = require("../utils/sanitize");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_PROJECT_TYPES = ["residential", "hospitality", "workspace"];
const ALLOWED_SERVICE_SCOPES = ["concept", "full", "turnkey"];

function ensureObjectBody(body) {
  return (
    Boolean(body) &&
    typeof body === "object" &&
    !Array.isArray(body) &&
    Object.keys(body).length > 0
  );
}

function validateStringField(value, { field, label, min, max }, errors) {
  if (typeof value !== "string") {
    errors.push({ field, message: `${label} must be a text string.` });
    return "";
  }
  const cleaned = sanitizeText(value);
  if (cleaned.length < min || cleaned.length > max) {
    errors.push({
      field,
      message: `${label} must be between ${min} and ${max} characters.`,
    });
  }
  return cleaned;
}

function validateEmailField(value, errors) {
  if (typeof value !== "string") {
    errors.push({
      field: "email",
      message: "Email address must be a text string.",
    });
    return "";
  }
  const cleaned = sanitizeEmail(value);
  if (!cleaned || cleaned.length > 150 || !EMAIL_REGEX.test(cleaned)) {
    errors.push({
      field: "email",
      message: "Please provide a valid email address.",
    });
  }
  return cleaned;
}

/**
 * Strips MongoDB query operator keys from request body and query parameters.
 */
function sanitizeRequest(req, _res, next) {
  if (req.body && typeof req.body === "object") {
    req.body = stripMongoOperators(req.body);
  }
  if (req.query && typeof req.query === "object") {
    req.query = stripMongoOperators(req.query);
  }
  next();
}

/**
 * Validates that a route parameter is a valid MongoDB ObjectId.
 */
function validateObjectId(paramName = "id") {
  return function objectIdValidator(req, _res, next) {
    const value = req.params[paramName];
    if (!value || !mongoose.Types.ObjectId.isValid(value)) {
      return next(
        new ApiError(
          400,
          `Invalid ${paramName} format. Expected a valid MongoDB ID.`
        )
      );
    }
    return next();
  };
}

/**
 * Validates server-side input for consultation booking requests.
 */
function validateConsultationInput(req, _res, next) {
  if (!ensureObjectBody(req.body)) {
    return next(
      new ApiError(400, "Request body is required and must be a JSON object.")
    );
  }

  const { name, email, projectType, area, serviceScope, notes } = req.body;
  const errors = [];

  const cleanName = validateStringField(
    name,
    { field: "name", label: "Full name", min: 2, max: 100 },
    errors
  );
  const cleanEmail = validateEmailField(email, errors);

  let cleanType = "";
  if (typeof projectType !== "string") {
    errors.push({
      field: "projectType",
      message: "Project type must be a text string.",
    });
  } else {
    cleanType = projectType.trim().toLowerCase();
    if (!ALLOWED_PROJECT_TYPES.includes(cleanType)) {
      errors.push({
        field: "projectType",
        message:
          "Project type must be one of: residential, hospitality, or workspace.",
      });
    }
  }

  let cleanArea = NaN;
  if (typeof area !== "number" || !Number.isFinite(area)) {
    errors.push({
      field: "area",
      message: "Approximate floor area must be a valid number.",
    });
  } else {
    cleanArea = Math.round(area);
    if (cleanArea < 200 || cleanArea > 25000) {
      errors.push({
        field: "area",
        message: "Approximate area must be between 200 and 25,000 sq ft.",
      });
    }
  }

  let cleanScope = "full";
  if (serviceScope !== undefined) {
    if (typeof serviceScope !== "string") {
      errors.push({
        field: "serviceScope",
        message: "Service scope must be a text string.",
      });
    } else {
      cleanScope = serviceScope.trim().toLowerCase();
      if (!ALLOWED_SERVICE_SCOPES.includes(cleanScope)) {
        errors.push({
          field: "serviceScope",
          message: "Service scope must be one of: concept, full, or turnkey.",
        });
      }
    }
  }

  const cleanNotes = validateStringField(
    notes,
    { field: "notes", label: "Project brief", min: 15, max: 400 },
    errors
  );

  if (errors.length > 0) {
    return next(
      new ApiError(
        422,
        "Validation failed. Please correct the highlighted fields.",
        errors
      )
    );
  }

  req.validatedData = {
    name: cleanName,
    email: cleanEmail,
    projectType: cleanType,
    area: cleanArea,
    serviceScope: cleanScope,
    notes: cleanNotes,
  };

  return next();
}

/**
 * Validates server-side input for general studio contact form submissions.
 */
function validateContactInput(req, _res, next) {
  if (!ensureObjectBody(req.body)) {
    return next(
      new ApiError(400, "Request body is required and must be a JSON object.")
    );
  }

  const { name, email, subject, message } = req.body;
  const errors = [];

  const cleanName = validateStringField(
    name,
    { field: "name", label: "Name", min: 2, max: 100 },
    errors
  );
  const cleanEmail = validateEmailField(email, errors);
  const cleanSubject = validateStringField(
    subject,
    { field: "subject", label: "Subject", min: 3, max: 150 },
    errors
  );
  const cleanMessage = validateStringField(
    message,
    { field: "message", label: "Message", min: 10, max: 2000 },
    errors
  );

  if (errors.length > 0) {
    return next(
      new ApiError(
        422,
        "Validation failed. Please correct the highlighted fields.",
        errors
      )
    );
  }

  req.validatedData = {
    name: cleanName,
    email: cleanEmail,
    subject: cleanSubject,
    message: cleanMessage,
  };

  return next();
}

module.exports = {
  sanitizeRequest,
  validateObjectId,
  validateConsultationInput,
  validateContactInput,
};
