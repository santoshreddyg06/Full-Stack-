"use strict";

const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const express = require("express");

const env = require("../src/config/env");
const { connectDatabase, disconnectDatabase } = require("../src/config/db");
const { seedDatabase } = require("../src/seeds/seedData");
const createApp = require("../src/app");
const Consultation = require("../src/models/Consultation");
const Contact = require("../src/models/Contact");
const { createRateLimiter } = require("../src/middleware/rateLimiter");
const { errorHandler } = require("../src/middleware/errorHandler");

function getTestMongoUri() {
  const base = env.mongodbUri || "mongodb://127.0.0.1:27017/sora_and_clay";
  const url = new URL(base);
  url.pathname = "/sora_and_clay_test";
  return url.toString();
}

describe("Sora & Clay Backend REST API", () => {
  let server;
  let baseUrl;
  let sampleProjectId;
  let sampleServiceId;

  before(async () => {
    await connectDatabase(getTestMongoUri());
    await Consultation.deleteMany({});
    await Contact.deleteMany({});
    await seedDatabase({ onlyIfEmpty: false });

    const app = createApp();
    server = app.listen(0);
    await new Promise((resolve) => server.once("listening", resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    await Consultation.deleteMany({});
    await Contact.deleteMany({});
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await disconnectDatabase();
  });

  it("GET /api/health returns 200 and connected status", async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.database, "connected");
  });

  it("GET /api/projects returns seeded projects", async () => {
    const res = await fetch(`${baseUrl}/api/projects`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.length, 3);
    sampleProjectId = body.data[0]._id;
  });

  it("GET /api/projects?category=hospitality filters correctly and rejects invalid categories", async () => {
    const validRes = await fetch(
      `${baseUrl}/api/projects?category=hospitality`
    );
    const validBody = await validRes.json();

    assert.equal(validRes.status, 200);
    assert.equal(validBody.data.length, 1);
    assert.equal(validBody.data[0].category, "hospitality");

    const invalidRes = await fetch(`${baseUrl}/api/projects?category=unknown`);
    const invalidBody = await invalidRes.json();

    assert.equal(invalidRes.status, 400);
    assert.equal(invalidBody.success, false);
  });

  it("GET /api/projects/:id handles valid, invalid format, and non-existent IDs", async () => {
    const okRes = await fetch(`${baseUrl}/api/projects/${sampleProjectId}`);
    const okBody = await okRes.json();
    assert.equal(okRes.status, 200);
    assert.equal(okBody.data._id, sampleProjectId);
    assert.ok(okBody.data.caseStudySummary);

    const badIdRes = await fetch(`${baseUrl}/api/projects/not-a-mongo-id`);
    const badIdBody = await badIdRes.json();
    assert.equal(badIdRes.status, 400);
    assert.equal(badIdBody.success, false);

    const missingId = new mongoose.Types.ObjectId().toString();
    const notFoundRes = await fetch(`${baseUrl}/api/projects/${missingId}`);
    const notFoundBody = await notFoundRes.json();
    assert.equal(notFoundRes.status, 404);
    assert.equal(notFoundBody.success, false);
  });

  it("GET /api/services and GET /api/services/:id return active studio services", async () => {
    const listRes = await fetch(`${baseUrl}/api/services`);
    const listBody = await listRes.json();

    assert.equal(listRes.status, 200);
    assert.equal(listBody.data.length, 3);
    sampleServiceId = listBody.data[0]._id;

    const itemRes = await fetch(`${baseUrl}/api/services/${sampleServiceId}`);
    const itemBody = await itemRes.json();
    assert.equal(itemRes.status, 200);
    assert.equal(itemBody.data._id, sampleServiceId);

    const badRes = await fetch(`${baseUrl}/api/services/invalid-id`);
    assert.equal(badRes.status, 400);
  });

  it("GET /api/materials returns studio materiality catalog", async () => {
    const res = await fetch(`${baseUrl}/api/materials`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.data.length, 3);
  });

  it("POST /api/consultations creates a record, prevents duplicates, and validates input", async () => {
    const validPayload = {
      name: "Ananya Sharma",
      email: "ananya@example.com",
      projectType: "residential",
      area: 2200,
      serviceScope: "full",
      notes: "Looking for courtyard living and oak millwork in Indiranagar.",
    };

    const createdRes = await fetch(`${baseUrl}/api/consultations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(validPayload),
    });
    const createdBody = await createdRes.json();

    assert.equal(createdRes.status, 201);
    assert.equal(createdBody.success, true);
    assert.ok(createdBody.data.id);
    assert.ok(createdBody.data.estimatedWeeks);

    // Verify record is actually persisted in MongoDB
    const savedConsultation = await Consultation.findById(
      createdBody.data.id
    ).lean();
    assert.ok(savedConsultation);
    assert.equal(savedConsultation.email, "ananya@example.com");
    assert.equal(savedConsultation.area, 2200);

    // Duplicate check -> 409 Conflict
    const dupRes = await fetch(`${baseUrl}/api/consultations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(validPayload),
    });
    const dupBody = await dupRes.json();
    assert.equal(dupRes.status, 409);
    assert.equal(dupBody.success, false);

    // Wrong data types & invalid field values -> 422
    const invalidRes = await fetch(`${baseUrl}/api/consultations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "A",
        email: "invalid-email",
        projectType: "palace",
        area: "large",
        notes: "short",
      }),
    });
    const invalidBody = await invalidRes.json();
    assert.equal(invalidRes.status, 422);
    assert.equal(invalidBody.success, false);
    assert.ok(Array.isArray(invalidBody.errors));
    assert.equal(invalidBody.errors.length, 5);

    // Empty body -> 400
    const emptyRes = await fetch(`${baseUrl}/api/consultations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    assert.equal(emptyRes.status, 400);

    // Malformed JSON -> 400
    const malformedRes = await fetch(`${baseUrl}/api/consultations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{bad json",
    });
    const malformedBody = await malformedRes.json();
    assert.equal(malformedRes.status, 400);
    assert.equal(malformedBody.success, false);
  });

  it("POST /api/contact validates, stores, and deduplicates contact submissions", async () => {
    const contactPayload = {
      name: "Rohan Verma",
      email: "rohan@example.com",
      subject: "Press & Material Library Visit",
      message:
        "Hello Sora & Clay, we would love to schedule a studio visit next week.",
    };

    const res = await fetch(`${baseUrl}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(contactPayload),
    });
    const body = await res.json();

    assert.equal(res.status, 201);
    assert.equal(body.success, true);
    assert.ok(body.data.id);

    const savedContact = await Contact.findById(body.data.id).lean();
    assert.ok(savedContact);
    assert.equal(savedContact.email, "rohan@example.com");

    const dupRes = await fetch(`${baseUrl}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(contactPayload),
    });
    assert.equal(dupRes.status, 409);

    const badRes = await fetch(`${baseUrl}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "",
        email: "bad",
        subject: "Hi",
        message: "Short",
      }),
    });
    assert.equal(badRes.status, 422);
  });

  it("Serves existing Sora & Clay frontend and enforces CORS allowlist", async () => {
    const htmlRes = await fetch(`${baseUrl}/`);
    const html = await htmlRes.text();
    assert.equal(htmlRes.status, 200);
    assert.ok(html.includes('id="consultation-form"'));

    const allowedCors = await fetch(`${baseUrl}/api/projects`, {
      headers: { Origin: "http://localhost:3000" },
    });
    assert.equal(allowedCors.status, 200);
    assert.equal(
      allowedCors.headers.get("access-control-allow-origin"),
      "http://localhost:3000"
    );

    const blockedCors = await fetch(`${baseUrl}/api/projects`, {
      headers: { Origin: "https://untrusted.example.com" },
    });
    assert.equal(blockedCors.status, 403);
  });

  it("Unmatched API route returns 404 JSON", async () => {
    const res = await fetch(`${baseUrl}/api/does-not-exist`);
    const body = await res.json();

    assert.equal(res.status, 404);
    assert.equal(body.success, false);
  });

  it("Rate limiter returns 429 when request quota is exceeded", async () => {
    const miniApp = express();
    const limiter = createRateLimiter({ windowMs: 60000, max: 2 });
    miniApp.post("/limited", limiter, (_req, res) =>
      res.status(200).json({ success: true })
    );

    const miniServer = miniApp.listen(0);
    await new Promise((resolve) => miniServer.once("listening", resolve));
    const miniUrl = `http://127.0.0.1:${miniServer.address().port}/limited`;

    try {
      const r1 = await fetch(miniUrl, { method: "POST" });
      const r2 = await fetch(miniUrl, { method: "POST" });
      const r3 = await fetch(miniUrl, { method: "POST" });

      assert.equal(r1.status, 200);
      assert.equal(r2.status, 200);
      assert.equal(r3.status, 429);
      assert.ok(r3.headers.get("retry-after"));
    } finally {
      await new Promise((resolve) => miniServer.close(resolve));
    }
  });

  it("Centralized error handler hides internal details on database failures", async () => {
    const miniApp = express();
    miniApp.get("/db-fail", (_req, _res, next) => {
      const err = new Error("Internal connection string mongodb://secret");
      err.name = "MongooseServerSelectionError";
      next(err);
    });
    miniApp.use(errorHandler);

    const miniServer = miniApp.listen(0);
    await new Promise((resolve) => miniServer.once("listening", resolve));
    const miniUrl = `http://127.0.0.1:${miniServer.address().port}/db-fail`;

    try {
      const res = await fetch(miniUrl);
      const body = await res.json();
      assert.equal(res.status, 503);
      assert.equal(body.success, false);
      assert.ok(!body.message.includes("mongodb://secret"));
    } finally {
      await new Promise((resolve) => miniServer.close(resolve));
    }
  });
});
