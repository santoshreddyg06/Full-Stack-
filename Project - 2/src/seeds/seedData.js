"use strict";

const Project = require("../models/Project");
const Service = require("../models/Service");
const Material = require("../models/Material");

const PROJECTS_SEED = [
  {
    slug: "vana-courtyard",
    title: "Vana Courtyard House",
    category: "residential",
    categoryLabel: "Residential",
    summary:
      "An inward-looking family home organized around a shaded limestone dining court, hand-troweled plaster walls, and custom white-oak cabinetry.",
    caseStudySummary:
      "Designed for a multi-generational household in Indiranagar, Vana organizes living and dining rooms around a central rain-fed stone court. Deep roof overhangs soften midday glare while white-oak joinery anchors daily family routines.",
    areaSqFt: 2850,
    areaDisplay: "2,850 sq ft",
    year: 2025,
    location: "Indiranagar, Bengaluru",
    materials: "Hand-troweled lime plaster, smoked white oak, matte terracotta",
    image: "assets/images/project-courtyard.jpg",
    imageAlt:
      "Contemporary courtyard dining room with oak table, sculpted wooden chairs, and glass doors opening to natural light",
    featured: true,
    displayOrder: 1,
  },
  {
    slug: "kori-cafe",
    title: "Kori Listening Cafe",
    category: "hospitality",
    categoryLabel: "Hospitality",
    summary:
      "Acoustic plaster ceilings, fluted walnut service counters, and diffused glass pendants designed for slow daytime service.",
    caseStudySummary:
      "An intimate 36-seat espresso bar and analog listening room built within a narrow corner storefront. Acoustic mineral plaster ceilings control reverberation while fluted walnut and cool daylight create a calm daytime pace.",
    areaSqFt: 1400,
    areaDisplay: "1,400 sq ft",
    year: 2025,
    location: "Lavelle Road, Bengaluru",
    materials: "Fluted walnut, travertine counter, hand-blown opal glass",
    image: "assets/images/project-hospitality.jpg",
    imageAlt:
      "Minimalist coffee bar with fluted walnut counter, pale plaster walls, and warm pendant illumination",
    featured: false,
    displayOrder: 2,
  },
  {
    slug: "aarav-atelier",
    title: "Aarav Textile Atelier",
    category: "workspace",
    categoryLabel: "Workspace",
    summary:
      "A north-lit design archive and studio featuring modular oak worktables, acoustic linen pinboards, and quiet meeting rooms.",
    caseStudySummary:
      "A daylight-first archive and studio for an independent handloom label. High clerestory glazing delivers even north light for colour matching across raw linen pinboards and modular oak cutting tables.",
    areaSqFt: 3100,
    areaDisplay: "3,100 sq ft",
    year: 2024,
    location: "Ulsoor, Bengaluru",
    materials: "Quarter-sawn oak, raw Belgian linen, honed Kota stone",
    image: "assets/images/project-workspace.jpg",
    imageAlt:
      "Quiet architectural studio workspace with pale oak communal table, woven pinboards, and natural clerestory daylight",
    featured: false,
    displayOrder: 3,
  },
];

const SERVICES_SEED = [
  {
    key: "concept",
    name: "Concept & Material Direction",
    description:
      "Early-stage spatial direction establishing architectural proportion, daylight strategy, and physical finish palettes.",
    deliverables:
      "Concept narrative, spatial zoning plan, mood & material sample board.",
    baseWeeks: 4,
    perThousandSqFt: 1.5,
    idealFor:
      "Clients seeking spatial clarity and material curation before execution.",
    displayOrder: 1,
    isActive: true,
  },
  {
    key: "full",
    name: "Full Interior Architecture",
    description:
      "Comprehensive interior architecture from spatial planning and 3D daylight modeling through bespoke millwork documentation.",
    deliverables:
      "Spatial layout, 3D daylight studies, millwork drawings, and curated material board.",
    baseWeeks: 7,
    perThousandSqFt: 2.5,
    idealFor:
      "New homes, hospitality spaces, and studios requiring full technical drawing sets.",
    displayOrder: 2,
    isActive: true,
  },
  {
    key: "turnkey",
    name: "Turnkey Spatial Delivery",
    description:
      "End-to-end architectural direction, contractor coordination, site supervision, and custom furniture commissioning.",
    deliverables:
      "Full architectural drawings, contractor coordination, site supervision, and bespoke furnishing.",
    baseWeeks: 10,
    perThousandSqFt: 4,
    idealFor:
      "Clients looking for single-point studio stewardship from concept through handover.",
    displayOrder: 3,
    isActive: true,
  },
];

const MATERIALS_SEED = [
  {
    key: "mocha",
    tabLabel: "Mocha Clay & Oak",
    swatchClass: "swatch-mocha",
    title: "Mocha Clay & Brushed Oak",
    description:
      "Unglazed mineral terracotta and matte-oiled European oak bring tactile warmth to dining joinery, acoustic wall slats, and custom seating frames.",
    application: "Custom millwork & hearth walls",
    finish: "Matte oil & raw kiln-fired clay",
    displayOrder: 1,
  },
  {
    key: "ethereal",
    tabLabel: "Ethereal Ceramic",
    swatchClass: "swatch-ethereal",
    title: "Ethereal Glazed Ceramic",
    description:
      "Kiln-fired stoneware finished in a soft pale-blue mineral glaze reflects north-facing daylight across wet zones, vanity ledges, and tea counters.",
    application: "Kitchen backsplashes & washrooms",
    finish: "Satin mineral glaze, hand-pressed",
    displayOrder: 2,
  },
  {
    key: "moonlit",
    tabLabel: "Moonlit Limewash",
    swatchClass: "swatch-moonlit",
    title: "Moonlit Limewash Plaster",
    description:
      "Breathable slaked-lime wall coating tinted with natural stone pigments. Subtle tonal movement prevents harsh glare and ages gracefully over decades.",
    application: "Primary interior walls & ceilings",
    finish: "Three-coat hand-troweled matte",
    displayOrder: 3,
  },
];

/**
 * Upserts seed records idempotently so running multiple times never creates duplicates.
 */
async function seedDatabase({ onlyIfEmpty = false } = {}) {
  const results = {
    projects: 0,
    services: 0,
    materials: 0,
  };

  const projectCount = await Project.countDocuments();
  if (!onlyIfEmpty || projectCount === 0) {
    for (const item of PROJECTS_SEED) {
      await Project.findOneAndUpdate({ slug: item.slug }, item, {
        upsert: true,
        new: true,
        runValidators: true,
      });
      results.projects += 1;
    }
  }

  const serviceCount = await Service.countDocuments();
  if (!onlyIfEmpty || serviceCount === 0) {
    for (const item of SERVICES_SEED) {
      await Service.findOneAndUpdate({ key: item.key }, item, {
        upsert: true,
        new: true,
        runValidators: true,
      });
      results.services += 1;
    }
  }

  const materialCount = await Material.countDocuments();
  if (!onlyIfEmpty || materialCount === 0) {
    for (const item of MATERIALS_SEED) {
      await Material.findOneAndUpdate({ key: item.key }, item, {
        upsert: true,
        new: true,
        runValidators: true,
      });
      results.materials += 1;
    }
  }

  return results;
}

module.exports = {
  PROJECTS_SEED,
  SERVICES_SEED,
  MATERIALS_SEED,
  seedDatabase,
};
