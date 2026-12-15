"use strict";

const env = require("../config/env");

/**
 * Creates a lightweight, zero-dependency fixed-window rate limiter middleware
 * keyed by client IP address.
 */
function createRateLimiter({
  windowMs = env.rateLimitWindowMs,
  max = env.rateLimitMaxRequests,
  message = "Too many submissions from this IP. Please wait and try again later.",
} = {}) {
  const store = new Map();

  const cleanupInterval = setInterval(
    () => {
      const now = Date.now();
      for (const [key, entry] of store.entries()) {
        if (entry.resetAt <= now) {
          store.delete(key);
        }
      }
    },
    Math.max(windowMs, 60 * 1000)
  );

  if (typeof cleanupInterval.unref === "function") {
    cleanupInterval.unref();
  }

  return function rateLimitMiddleware(req, res, next) {
    const now = Date.now();
    const clientIp = req.ip || req.socket?.remoteAddress || "unknown-client";

    let record = store.get(clientIp);
    if (!record || record.resetAt <= now) {
      record = {
        count: 0,
        resetAt: now + windowMs,
      };
      store.set(clientIp, record);
    }

    record.count += 1;

    const remaining = Math.max(0, max - record.count);
    const resetSeconds = Math.ceil((record.resetAt - now) / 1000);

    res.setHeader("X-RateLimit-Limit", String(max));
    res.setHeader("X-RateLimit-Remaining", String(remaining));
    res.setHeader("X-RateLimit-Reset", String(resetSeconds));

    if (record.count > max) {
      res.setHeader("Retry-After", String(Math.max(1, resetSeconds)));
      return res.status(429).json({
        success: false,
        message,
      });
    }

    return next();
  };
}

module.exports = {
  createRateLimiter,
};
