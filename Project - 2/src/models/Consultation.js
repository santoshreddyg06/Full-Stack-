"use strict";

const mongoose = require("mongoose");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const consultationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Full name is required."],
      trim: true,
      minlength: [2, "Full name must be at least 2 characters."],
      maxlength: [100, "Full name cannot exceed 100 characters."],
    },
    email: {
      type: String,
      required: [true, "Email address is required."],
      trim: true,
      lowercase: true,
      maxlength: [150, "Email address cannot exceed 150 characters."],
      match: [EMAIL_REGEX, "Please enter a valid email address."],
    },
    projectType: {
      type: String,
      required: [true, "Project type is required."],
      enum: {
        values: ["residential", "hospitality", "workspace"],
        message: "Project type must be residential, hospitality, or workspace.",
      },
      lowercase: true,
      trim: true,
    },
    area: {
      type: Number,
      required: [true, "Approximate floor area is required."],
      min: [200, "Area must be at least 200 sq ft."],
      max: [25000, "Area cannot exceed 25,000 sq ft."],
    },
    serviceScope: {
      type: String,
      enum: {
        values: ["concept", "full", "turnkey"],
        message: "Service scope must be concept, full, or turnkey.",
      },
      default: "full",
      lowercase: true,
      trim: true,
    },
    notes: {
      type: String,
      required: [true, "Project brief is required."],
      trim: true,
      minlength: [15, "Project brief must be at least 15 characters."],
      maxlength: [400, "Project brief cannot exceed 400 characters."],
    },
    estimatedWeeks: {
      type: String,
      trim: true,
      maxlength: [40, "Estimated timeline cannot exceed 40 characters."],
    },
    status: {
      type: String,
      enum: ["pending", "reviewed", "scheduled", "archived"],
      default: "pending",
    },
    fingerprint: {
      type: String,
      required: true,
      select: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

consultationSchema.index({ email: 1, createdAt: -1 });
consultationSchema.index({ fingerprint: 1, createdAt: -1 });
consultationSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model("Consultation", consultationSchema);
