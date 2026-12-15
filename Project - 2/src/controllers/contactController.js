"use strict";

const Contact = require("../models/Contact");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const { createSubmissionFingerprint } = require("../utils/sanitize");

const DUPLICATE_WINDOW_MS = 24 * 60 * 60 * 1000;

/**
 * POST /api/contact
 * Validates, deduplicates, and stores a general studio contact enquiry.
 */
const createContact = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.validatedData;

  const fingerprint = createSubmissionFingerprint([email, subject, message]);

  const recentDuplicate = await Contact.findOne({
    fingerprint,
    createdAt: { $gte: new Date(Date.now() - DUPLICATE_WINDOW_MS) },
  }).lean();

  if (recentDuplicate) {
    throw new ApiError(
      409,
      "This enquiry has already been received. Our studio team will respond shortly."
    );
  }

  const contact = await Contact.create({
    name,
    email,
    subject,
    message,
    fingerprint,
  });

  res.status(201).json({
    success: true,
    message: `Thank you, ${name}. Your message has been received by Sora & Clay.`,
    data: {
      id: contact._id,
      name: contact.name,
      email: contact.email,
      subject: contact.subject,
      status: contact.status,
      createdAt: contact.createdAt,
    },
  });
});

module.exports = {
  createContact,
};
