"use strict";

const express = require("express");
const {
  getServices,
  getServiceById,
} = require("../controllers/serviceController");
const { validateObjectId } = require("../middleware/validate");

const router = express.Router();

router.get("/", getServices);
router.get("/:id", validateObjectId("id"), getServiceById);

module.exports = router;
