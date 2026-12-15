"use strict";

const Consultation = require("../models/Consultation");
const Service = require("../models/Service");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const { createSubmissionFingerprint } = require("../utils/sanitize");

const TYPE_MULTIPLIERS = {
  residential: 1,
  workspace: 1.1,
  hospitality: 1.2,
};

const DUPLICATE_WINDOW_MS = 24 * 60 * 60 * 1000;

/**
 * Calculates an estimated design duration string using active Service parameters.
 */
async function calculateEstimatedTimeline(area, projectType, serviceScope) {
  const service = await Service.findOne({ key: serviceScope }).lean();
  const baseWeeks = service ? service.baseWeeks : 7;
  const perThousandSqFt = service ? service.perThousandSqFt : 2.5;
  const multiplier = TYPE_MULTIPLIERS[projectType] || 1;

  const minWeeks = Math.round(
    (baseWeeks + (area / 1000) * perThousandSqFt) * multiplier
  );
  return `${minWeeks}–${minWeeks + 2} weeks`;
}

/**
 * POST /api/consultations
 * Validates, deduplicates, and persists a new consultation request.
 */
const createConsultation = asyncHandler(async (req, res) => {
  const { name, email, projectType, area, serviceScope, notes } =
    req.validatedData;

  const fingerprint = createSubmissionFingerprint([
    email,
    projectType,
    area,
    notes,
  ]);

  const recentDuplicate = await Consultation.findOne({
    fingerprint,
    createdAt: { $gte: new Date(Date.now() - DUPLICATE_WINDOW_MS) },
  }).lean();

  if (recentDuplicate) {
    throw new ApiError(
      409,
      "A consultation request with these exact details has already been submitted. We respond within two business days."
    );
  }

  const estimatedWeeks = await calculateEstimatedTimeline(
    area,
    projectType,
    serviceScope
  );

  const consultation = await Consultation.create({
    name,
    email,
    projectType,
    area,
    serviceScope,
    notes,
    estimatedWeeks,
    fingerprint,
  });

  const formattedArea = area.toLocaleString("en-IN");

  res.status(201).json({
    success: true,
    message: `Thank you, ${name}. Your ${projectType} brief (${formattedArea} sq ft) has been recorded for studio review.`,
    data: {
      id: consultation._id,
      name: consultation.name,
      email: consultation.email,
      projectType: consultation.projectType,
      area: consultation.area,
      serviceScope: consultation.serviceScope,
      estimatedWeeks: consultation.estimatedWeeks,
      status: consultation.status,
      createdAt: consultation.createdAt,
    },
  });
});

module.exports = {
  createConsultation,
};
