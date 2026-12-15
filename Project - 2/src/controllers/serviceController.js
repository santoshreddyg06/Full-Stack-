"use strict";

const Service = require("../models/Service");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");

/**
 * GET /api/services
 * Retrieves all active interior architecture & spatial design service tiers.
 */
const getServices = asyncHandler(async (_req, res) => {
  const services = await Service.find({ isActive: true })
    .sort({ displayOrder: 1 })
    .lean();

  res.status(200).json({
    success: true,
    message: "Services retrieved successfully.",
    count: services.length,
    data: services,
  });
});

/**
 * GET /api/services/:id
 * Retrieves details for a single service tier by MongoDB ObjectId.
 */
const getServiceById = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id).lean();

  if (!service) {
    throw new ApiError(404, "Service not found.");
  }

  res.status(200).json({
    success: true,
    message: "Service details retrieved successfully.",
    data: service,
  });
});

module.exports = {
  getServices,
  getServiceById,
};
