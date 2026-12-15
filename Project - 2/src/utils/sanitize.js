"use strict";

const crypto = require("crypto");

/**
 * Strips control characters, collapses excessive whitespace, and escapes angle brackets
 * to protect stored text against basic HTML/script injection payloads.
 */
function sanitizeText(value) {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Normalizes and sanitizes an email address string.
 */
function sanitizeEmail(value) {
  if (typeof value !== "string") return "";
  return value.trim().toLowerCase();
}

/**
 * Rejects MongoDB operator injection keys (keys starting with '$' or containing '.').
 */
function stripMongoOperators(obj) {
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) {
    return obj;
  }

  const cleaned = {};
  for (const [key, val] of Object.entries(obj)) {
    if (key.startsWith("$") || key.includes(".")) {
      continue;
    }
    cleaned[key] =
      val && typeof val === "object" && !Array.isArray(val)
        ? stripMongoOperators(val)
        : val;
  }
  return cleaned;
}

/**
 * Generates a deterministic SHA-256 fingerprint for duplicate submission checks.
 */
function createSubmissionFingerprint(parts) {
  const normalized = parts
    .map((part) =>
      String(part ?? "")
        .trim()
        .toLowerCase()
    )
    .join("|");
  return crypto.createHash("sha256").update(normalized).digest("hex");
}

module.exports = {
  sanitizeText,
  sanitizeEmail,
  stripMongoOperators,
  createSubmissionFingerprint,
};
