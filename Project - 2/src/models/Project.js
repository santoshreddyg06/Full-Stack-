"use strict";

const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: [true, "Project slug is required."],
      unique: true,
      trim: true,
      lowercase: true,
      match: [
        /^[a-z0-9-]+$/,
        "Slug may contain only lowercase letters, numbers, and hyphens.",
      ],
    },
    title: {
      type: String,
      required: [true, "Project title is required."],
      trim: true,
      minlength: [3, "Project title must be at least 3 characters."],
      maxlength: [120, "Project title cannot exceed 120 characters."],
    },
    category: {
      type: String,
      required: [true, "Project category is required."],
      enum: {
        values: ["residential", "hospitality", "workspace"],
        message: "Category must be residential, hospitality, or workspace.",
      },
      lowercase: true,
      trim: true,
    },
    categoryLabel: {
      type: String,
      required: [true, "Category label is required."],
      trim: true,
      maxlength: [40, "Category label cannot exceed 40 characters."],
    },
    summary: {
      type: String,
      required: [true, "Project card summary is required."],
      trim: true,
      minlength: [20, "Project summary must be at least 20 characters."],
      maxlength: [350, "Project summary cannot exceed 350 characters."],
    },
    caseStudySummary: {
      type: String,
      required: [true, "Case study summary is required."],
      trim: true,
      minlength: [30, "Case study summary must be at least 30 characters."],
      maxlength: [1200, "Case study summary cannot exceed 1200 characters."],
    },
    areaSqFt: {
      type: Number,
      required: [true, "Project floor area is required."],
      min: [100, "Project area must be at least 100 sq ft."],
      max: [100000, "Project area cannot exceed 100,000 sq ft."],
    },
    areaDisplay: {
      type: String,
      required: [true, "Formatted area display string is required."],
      trim: true,
    },
    year: {
      type: Number,
      required: [true, "Completion year is required."],
      min: [1990, "Completion year must be 1990 or later."],
      max: [2100, "Completion year cannot exceed 2100."],
    },
    location: {
      type: String,
      trim: true,
      default: "Bengaluru",
      maxlength: [100, "Location cannot exceed 100 characters."],
    },
    materials: {
      type: String,
      required: [true, "Key materials description is required."],
      trim: true,
      maxlength: [300, "Materials description cannot exceed 300 characters."],
    },
    image: {
      type: String,
      required: [true, "Project image path is required."],
      trim: true,
    },
    imageAlt: {
      type: String,
      required: [true, "Project image alt text is required."],
      trim: true,
      maxlength: [300, "Image alt text cannot exceed 300 characters."],
    },
    featured: {
      type: Boolean,
      default: false,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

projectSchema.index({ category: 1, displayOrder: 1 });
projectSchema.index({ featured: -1, displayOrder: 1 });

module.exports = mongoose.model("Project", projectSchema);
