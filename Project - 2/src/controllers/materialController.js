"use strict";

const Material = require("../models/Material");
const asyncHandler = require("../utils/asyncHandler");

/**
 * GET /api/materials
 * Retrieves curated studio materiality samples for the Materiality & Method tabs.
 */
const getMaterials = asyncHandler(async (_req, res) => {
  const materials = await Material.find().sort({ displayOrder: 1 }).lean();

  res.status(200).json({
    success: true,
    message: "Materials retrieved successfully.",
    count: materials.length,
    data: materials,
  });
});

module.exports = {
  getMaterials,
};
