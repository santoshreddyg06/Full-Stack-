"use strict";

const express = require("express");
const {
  getProjects,
  getProjectById,
  getProjectBySlug,
} = require("../controllers/projectController");
const { validateObjectId } = require("../middleware/validate");

const router = express.Router();

router.get("/", getProjects);
router.get("/slug/:slug", getProjectBySlug);
router.get("/:id", validateObjectId("id"), getProjectById);

module.exports = router;
