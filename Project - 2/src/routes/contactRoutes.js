"use strict";

const express = require("express");
const { createContact } = require("../controllers/contactController");
const { validateContactInput } = require("../middleware/validate");
const { createRateLimiter } = require("../middleware/rateLimiter");

const router = express.Router();
const submissionLimiter = createRateLimiter();

router.post("/", submissionLimiter, validateContactInput, createContact);

module.exports = router;
