"use strict";

const mongoose = require("mongoose");
const env = require("./env");

mongoose.set("strictQuery", true);

/**
 * Connect to MongoDB using Mongoose with explicit timeout and error handling.
 */
async function connectDatabase(uri = env.mongodbUri) {
  if (!uri || typeof uri !== "string") {
    throw new Error(
      "MONGODB_URI is missing. Please configure it in your .env file."
    );
  }

  mongoose.connection.on("error", (err) => {
    console.error("[MongoDB] Connection error:", err.message);
  });

  mongoose.connection.on("disconnected", () => {
    if (env.nodeEnv !== "test") {
      console.warn("[MongoDB] Disconnected from database.");
    }
  });

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });

  return mongoose.connection;
}

/**
 * Gracefully close the active MongoDB connection.
 */
async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
}

module.exports = {
  connectDatabase,
  disconnectDatabase,
};
