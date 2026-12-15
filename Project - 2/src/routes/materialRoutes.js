"use strict";

const express = require("express");
const { getMaterials } = require("../controllers/materialController");

const router = express.Router();

router.get("/", getMaterials);

module.exports = router;
