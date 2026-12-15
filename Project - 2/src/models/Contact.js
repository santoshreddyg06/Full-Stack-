"use strict";

const mongoose = require("mongoose");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const contactSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required."],
      trim: true,
      minlength: [2, "Name must be at least 2 characters."],
      maxlength: [100, "Name cannot exceed 100 characters."],
    },
    email: {
      type: String,
      required: [true, "Email address is required."],
      trim: true,
      lowercase: true,
      maxlength: [150, "Email address cannot exceed 150 characters."],
      match: [EMAIL_REGEX, "Please enter a valid email address."],
    },
    subject: {
      type: String,
      required: [true, "Subject is required."],
      trim: true,
      minlength: [3, "Subject must be at least 3 characters."],
      maxlength: [150, "Subject cannot exceed 150 characters."],
    },
    message: {
      type: String,
      required: [true, "Message is required."],
      trim: true,
      minlength: [10, "Message must be at least 10 characters."],
      maxlength: [2000, "Message cannot exceed 2000 characters."],
    },
    status: {
      type: String,
      enum: ["new", "read", "replied"],
      default: "new",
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

contactSchema.index({ email: 1, createdAt: -1 });
contactSchema.index({ fingerprint: 1, createdAt: -1 });

module.exports = mongoose.model("Contact", contactSchema);
