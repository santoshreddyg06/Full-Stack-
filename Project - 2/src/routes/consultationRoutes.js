"use strict";

const express = require("express");
const { createConsultation } = require("../controllers/consultationController");
const { validateConsultationInput } = require("../middleware/validate");
const { createRateLimiter } = require("../middleware/rateLimiter");

const router = express.Router();
const submissionLimiter = createRateLimiter();

router.post(
  "/",
  submissionLimiter,
  validateConsultationInput,
  createConsultation
);

module.exports = router;
