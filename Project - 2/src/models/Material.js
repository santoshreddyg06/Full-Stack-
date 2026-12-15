"use strict";

const mongoose = require("mongoose");

const materialSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: [true, "Material key is required."],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[a-z0-9-]+$/,
        "Material key may contain only lowercase letters, numbers, and hyphens.",
      ],
    },
    tabLabel: {
      type: String,
      required: [true, "Tab label is required."],
      trim: true,
      maxlength: [60, "Tab label cannot exceed 60 characters."],
    },
    swatchClass: {
      type: String,
      required: [true, "Swatch CSS class is required."],
      trim: true,
    },
    title: {
      type: String,
      required: [true, "Material title is required."],
      trim: true,
      maxlength: [100, "Material title cannot exceed 100 characters."],
    },
    description: {
      type: String,
      required: [true, "Material description is required."],
      trim: true,
      maxlength: [500, "Material description cannot exceed 500 characters."],
    },
    application: {
      type: String,
      required: [true, "Primary application is required."],
      trim: true,
      maxlength: [150, "Application cannot exceed 150 characters."],
    },
    finish: {
      type: String,
      required: [true, "Surface finish is required."],
      trim: true,
      maxlength: [150, "Surface finish cannot exceed 150 characters."],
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

materialSchema.index({ displayOrder: 1 });

module.exports = mongoose.model("Material", materialSchema);
