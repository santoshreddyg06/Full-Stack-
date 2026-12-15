"use strict";

const express = require("express");
const mongoose = require("mongoose");
const projectRoutes = require("./projectRoutes");
const serviceRoutes = require("./serviceRoutes");
const materialRoutes = require("./materialRoutes");
const consultationRoutes = require("./consultationRoutes");
const contactRoutes = require("./contactRoutes");

const router = express.Router();

router.get("/health", (_req, res) => {
  const isDbConnected = mongoose.connection.readyState === 1;
  const statusCode = isDbConnected ? 200 : 503;

  res.status(statusCode).json({
    success: isDbConnected,
    message: isDbConnected
      ? "Sora & Clay API is operational."
      : "Database connection is not active.",
    data: {
      status: isDbConnected ? "ok" : "degraded",
      database: isDbConnected ? "connected" : "disconnected",
      timestamp: new Date().toISOString(),
    },
  });
});

router.use("/projects", projectRoutes);
router.use("/services", serviceRoutes);
router.use("/materials", materialRoutes);
router.use("/consultations", consultationRoutes);
router.use("/contact", contactRoutes);

module.exports = router;
