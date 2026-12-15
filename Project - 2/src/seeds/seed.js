"use strict";

const { connectDatabase, disconnectDatabase } = require("../config/db");
const { seedDatabase } = require("./seedData");

async function runSeed() {
  try {
    await connectDatabase();
    const counts = await seedDatabase({ onlyIfEmpty: false });
    console.log(
      `[Seed] Completed successfully: ${counts.projects} projects, ${counts.services} services, ${counts.materials} materials.`
    );
    await disconnectDatabase();
    process.exit(0);
  } catch (error) {
    console.error("[Seed] Failed:", error.message);
    await disconnectDatabase();
    process.exit(1);
  }
}

runSeed();
