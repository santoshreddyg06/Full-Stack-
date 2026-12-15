"use strict";

const env = require("./src/config/env");
const { connectDatabase, disconnectDatabase } = require("./src/config/db");
const { seedDatabase } = require("./src/seeds/seedData");
const createApp = require("./src/app");

let server;

async function startServer() {
  try {
    await connectDatabase();
    console.log("[MongoDB] Connected successfully.");

    const seeded = await seedDatabase({ onlyIfEmpty: true });
    if (seeded.projects || seeded.services || seeded.materials) {
      console.log(
        `[Seed] Populated initial studio catalog (${seeded.projects} projects, ${seeded.services} services, ${seeded.materials} materials).`
      );
    }

    const app = createApp();
    server = app.listen(env.port, () => {
      console.log(
        `[Server] Sora & Clay running at http://localhost:${env.port} (${env.nodeEnv})`
      );
    });
  } catch (error) {
    console.error(
      "[Startup Error] Failed to start application:",
      error.message
    );
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`\n[Server] ${signal} received. Shutting down gracefully...`);
  try {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await disconnectDatabase();
    console.log("[Server] Shutdown complete.");
    process.exit(0);
  } catch (error) {
    console.error("[Server] Error during shutdown:", error.message);
    process.exit(1);
  }
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

startServer();
