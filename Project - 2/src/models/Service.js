"use strict";

const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: [true, "Service key is required."],
      unique: true,
      enum: {
        values: ["concept", "full", "turnkey"],
        message: "Service key must be concept, full, or turnkey.",
      },
      lowercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, "Service name is required."],
      trim: true,
      minlength: [3, "Service name must be at least 3 characters."],
      maxlength: [100, "Service name cannot exceed 100 characters."],
    },
    description: {
      type: String,
      required: [true, "Service description is required."],
      trim: true,
      minlength: [15, "Service description must be at least 15 characters."],
      maxlength: [500, "Service description cannot exceed 500 characters."],
    },
    deliverables: {
      type: String,
      required: [true, "Included deliverables description is required."],
      trim: true,
      maxlength: [500, "Deliverables cannot exceed 500 characters."],
    },
    baseWeeks: {
      type: Number,
      required: [true, "Base duration in weeks is required."],
      min: [1, "Base weeks must be at least 1."],
      max: [52, "Base weeks cannot exceed 52."],
    },
    perThousandSqFt: {
      type: Number,
      required: [true, "Per-1000-sq-ft duration factor is required."],
      min: [0.5, "Per-1000-sq-ft factor must be at least 0.5."],
      max: [20, "Per-1000-sq-ft factor cannot exceed 20."],
    },
    idealFor: {
      type: String,
      trim: true,
      maxlength: [200, "Ideal-for summary cannot exceed 200 characters."],
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

serviceSchema.index({ isActive: 1, displayOrder: 1 });

module.exports = mongoose.model("Service", serviceSchema);
