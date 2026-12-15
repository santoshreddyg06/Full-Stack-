"use strict";

const Project = require("../models/Project");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");

const ALLOWED_CATEGORIES = ["all", "residential", "hospitality", "workspace"];

/**
 * GET /api/projects
 * Retrieves all portfolio projects, optionally filtered by ?category=.
 */
const getProjects = asyncHandler(async (req, res) => {
  const rawCategory = req.query.category;
  const filter = {};

  if (rawCategory !== undefined && rawCategory !== "") {
    if (typeof rawCategory !== "string") {
      throw new ApiError(400, "Category query parameter must be a string.");
    }
    const category = rawCategory.trim().toLowerCase();
    if (!ALLOWED_CATEGORIES.includes(category)) {
      throw new ApiError(
        400,
        "Invalid category filter. Allowed values: all, residential, hospitality, workspace."
      );
    }
    if (category !== "all") {
      filter.category = category;
    }
  }

  const projects = await Project.find(filter)
    .sort({ featured: -1, displayOrder: 1, createdAt: 1 })
    .lean();

  res.status(200).json({
    success: true,
    message: "Projects retrieved successfully.",
    count: projects.length,
    data: projects,
  });
});

/**
 * GET /api/projects/:id
 * Retrieves a single project case study by MongoDB ObjectId.
 */
const getProjectById = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id).lean();

  if (!project) {
    throw new ApiError(404, "Project not found.");
  }

  res.status(200).json({
    success: true,
    message: "Project details retrieved successfully.",
    data: project,
  });
});

/**
 * GET /api/projects/slug/:slug
 * Retrieves a single project case study by its human-readable slug.
 */
const getProjectBySlug = asyncHandler(async (req, res) => {
  const slug = String(req.params.slug || "")
    .trim()
    .toLowerCase();
  const project = await Project.findOne({ slug }).lean();

  if (!project) {
    throw new ApiError(404, "Project not found.");
  }

  res.status(200).json({
    success: true,
    message: "Project details retrieved successfully.",
    data: project,
  });
});

module.exports = {
  getProjects,
  getProjectById,
  getProjectBySlug,
};
