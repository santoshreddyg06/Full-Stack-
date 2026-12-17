"use strict";

const PROJECTS = {
  "vana-courtyard": {
    category: "Residential",
    title: "Vana Courtyard House",
    image: "assets/images/project-courtyard.jpg",
    alt: "Contemporary courtyard dining room with oak table, sculpted wooden chairs, and glass doors opening to natural light",
    summary:
      "Designed for a multi-generational household in Indiranagar, Vana organizes living and dining rooms around a central rain-fed stone court. Deep roof overhangs soften midday glare while white-oak joinery anchors daily family routines.",
    area: "2,850 sq ft",
    year: "2025",
    materials: "Hand-troweled lime plaster, smoked white oak, matte terracotta",
  },
  "kori-cafe": {
    category: "Hospitality",
    title: "Kori Listening Cafe",
    image: "assets/images/project-hospitality.jpg",
    alt: "Minimalist coffee bar with fluted walnut counter, pale plaster walls, and warm pendant illumination",
    summary:
      "An intimate 36-seat espresso bar and analog listening room built within a narrow corner storefront. Acoustic mineral plaster ceilings control reverberation while fluted walnut and cool daylight create a calm daytime pace.",
    area: "1,400 sq ft",
    year: "2025",
    materials: "Fluted walnut, travertine counter, hand-blown opal glass",
  },
  "aarav-atelier": {
    category: "Workspace",
    title: "Aarav Textile Atelier",
    image: "assets/images/project-workspace.jpg",
    alt: "Quiet architectural studio workspace with pale oak communal table, woven pinboards, and natural clerestory daylight",
    summary:
      "A daylight-first archive and studio for an independent handloom label. High clerestory glazing delivers even north light for colour matching across raw linen pinboards and modular oak cutting tables.",
    area: "3,100 sq ft",
    year: "2024",
    materials: "Quarter-sawn oak, raw Belgian linen, honed Kota stone",
  },
};

const MATERIALS = {
  mocha: {
    title: "Mocha Clay & Brushed Oak",
    description:
      "Unglazed mineral terracotta and matte-oiled European oak bring tactile warmth to dining joinery, acoustic wall slats, and custom seating frames.",
    application: "Custom millwork & hearth walls",
    finish: "Matte oil & raw kiln-fired clay",
  },
  ethereal: {
    title: "Ethereal Glazed Ceramic",
    description:
      "Kiln-fired stoneware finished in a soft pale-blue mineral glaze reflects north-facing daylight across wet zones, vanity ledges, and tea counters.",
    application: "Kitchen backsplashes & washrooms",
    finish: "Satin mineral glaze, hand-pressed",
  },
  moonlit: {
    title: "Moonlit Limewash Plaster",
    description:
      "Breathable slaked-lime wall coating tinted with natural stone pigments. Subtle tonal movement prevents harsh glare and ages gracefully over decades.",
    application: "Primary interior walls & ceilings",
    finish: "Three-coat hand-troweled matte",
  },
};

const SCOPE_CONFIG = {
  concept: {
    baseWeeks: 4,
    perThousandSqFt: 1.5,
    deliverables:
      "Concept narrative, spatial zoning plan, mood & material sample board.",
  },
  full: {
    baseWeeks: 7,
    perThousandSqFt: 2.5,
    deliverables:
      "Spatial layout, 3D daylight studies, millwork drawings, and curated material board.",
  },
  turnkey: {
    baseWeeks: 10,
    perThousandSqFt: 4,
    deliverables:
      "Full architectural drawings, contractor coordination, site supervision, and bespoke furnishing.",
  },
};

function initMobileNavigation() {
  const toggleBtn = document.querySelector(".nav-toggle");
  const nav = document.getElementById("primary-navigation");
  const navLinks = document.querySelectorAll(".site-nav a");

  if (!toggleBtn || !nav) return;

  const setMenuState = (open) => {
    nav.classList.toggle("is-open", open);
    toggleBtn.setAttribute("aria-expanded", String(open));
    toggleBtn.setAttribute(
      "aria-label",
      open ? "Close navigation menu" : "Open navigation menu"
    );
  };

  toggleBtn.addEventListener("click", () => {
    const isOpen = nav.classList.contains("is-open");
    setMenuState(!isOpen);
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      if (nav.classList.contains("is-open")) {
        setMenuState(false);
      }
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      setMenuState(false);
      toggleBtn.focus();
    }
  });
}

function initActiveSectionObserver() {
  const sections = document.querySelectorAll("main section[id]");
  const links = document.querySelectorAll(".nav-link");

  if (
    !sections.length ||
    !links.length ||
    !("IntersectionObserver" in window)
  ) {
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const activeId = `#${entry.target.id}`;
        links.forEach((link) => {
          link.classList.toggle(
            "is-active",
            link.getAttribute("href") === activeId
          );
        });
      });
    },
    { rootMargin: "-35% 0px -55% 0px" }
  );

  sections.forEach((section) => observer.observe(section));
}

function initProjectFilters() {
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectSlots = document.querySelectorAll(".project-slot");
  const statusEl = document.getElementById("filter-status");

  if (!filterButtons.length || !projectSlots.length) return;

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedCategory = button.dataset.category || "all";
      let visibleCount = 0;

      filterButtons.forEach((btn) => {
        const isSelected = btn === button;
        btn.classList.toggle("is-active", isSelected);
        btn.setAttribute("aria-pressed", String(isSelected));
      });

      projectSlots.forEach((slot) => {
        const card = slot.querySelector(".project-card");
        const cardCategory = card ? card.dataset.category : "";
        const isMatch =
          selectedCategory === "all" || cardCategory === selectedCategory;

        slot.classList.toggle("is-hidden", !isMatch);
        if (isMatch) visibleCount += 1;
      });

      if (statusEl) {
        const label =
          selectedCategory === "all" ? "all" : `${selectedCategory}`;
        statusEl.textContent = `Showing ${visibleCount} ${label} ${
          visibleCount === 1 ? "project" : "projects"
        }.`;
      }
    });
  });
}

function initProjectDialog() {
  const dialog = document.getElementById("project-dialog");
  const closeBtn = document.getElementById("dialog-close");
  const triggers = document.querySelectorAll("[data-project-id]");

  if (!dialog || !closeBtn || !triggers.length) return;

  const categoryEl = document.getElementById("dialog-category");
  const titleEl = document.getElementById("dialog-title");
  const imageEl = document.getElementById("dialog-image");
  const summaryEl = document.getElementById("dialog-summary");
  const areaEl = document.getElementById("dialog-area");
  const yearEl = document.getElementById("dialog-year");
  const materialsEl = document.getElementById("dialog-materials");

  let lastTrigger = null;

  const openProject = (projectId, trigger) => {
    const data = PROJECTS[projectId];
    if (!data) return;

    lastTrigger = trigger;
    categoryEl.textContent = data.category;
    titleEl.textContent = data.title;
    imageEl.src = data.image;
    imageEl.alt = data.alt;
    summaryEl.textContent = data.summary;
    areaEl.textContent = data.area;
    yearEl.textContent = data.year;
    materialsEl.textContent = data.materials;

    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
    closeBtn.focus();
  };

  const closeDialog = () => {
    if (typeof dialog.close === "function") {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
    }
    if (lastTrigger) {
      lastTrigger.focus();
    }
  };

  triggers.forEach((button) => {
    button.addEventListener("click", () => {
      openProject(button.dataset.projectId, button);
    });
  });

  closeBtn.addEventListener("click", closeDialog);

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      closeDialog();
    }
  });
}

function initMaterialTabs() {
  const tabs = document.querySelectorAll(".material-tab");
  const panel = document.getElementById("material-panel");
  const titleEl = document.getElementById("material-title");
  const descEl = document.getElementById("material-description");
  const appEl = document.getElementById("material-application");
  const finishEl = document.getElementById("material-finish");

  if (!tabs.length || !panel) return;

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const key = tab.dataset.material;
      const detail = MATERIALS[key];
      if (!detail) return;

      tabs.forEach((item) => {
        const active = item === tab;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
      });

      panel.setAttribute("aria-labelledby", tab.id);
      titleEl.textContent = detail.title;
      descEl.textContent = detail.description;
      appEl.textContent = detail.application;
      finishEl.textContent = detail.finish;
    });
  });
}

function initScopeEstimator() {
  const typeButtons = document.querySelectorAll("[data-est-type]");
  const areaInput = document.getElementById("area-range");
  const areaOutput = document.getElementById("area-output");
  const scopeSelect = document.getElementById("scope-select");
  const weeksEl = document.getElementById("estimate-weeks");
  const deliverablesEl = document.getElementById("estimate-deliverables");
  const applyBtn = document.getElementById("apply-estimate-btn");

  const formType = document.getElementById("project-type");
  const formArea = document.getElementById("project-area");
  const formNotes = document.getElementById("project-notes");

  if (!areaInput || !scopeSelect || !weeksEl) return;

  let selectedType = "residential";

  const updateEstimate = () => {
    const area = Number(areaInput.value);
    const scope = SCOPE_CONFIG[scopeSelect.value] || SCOPE_CONFIG.full;
    const typeMultiplier =
      selectedType === "hospitality"
        ? 1.2
        : selectedType === "workspace"
          ? 1.1
          : 1;

    const minWeeks = Math.round(
      (scope.baseWeeks + (area / 1000) * scope.perThousandSqFt) * typeMultiplier
    );
    const maxWeeks = minWeeks + 2;

    areaOutput.textContent = `${area.toLocaleString("en-IN")} sq ft`;
    weeksEl.textContent = `${minWeeks}–${maxWeeks} weeks`;
    deliverablesEl.textContent = scope.deliverables;
  };

  typeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedType = btn.dataset.estType || "residential";
      typeButtons.forEach((item) => {
        item.classList.toggle("is-active", item === btn);
      });
      updateEstimate();
    });
  });

  areaInput.addEventListener("input", updateEstimate);
  scopeSelect.addEventListener("change", updateEstimate);

  if (applyBtn && formType && formArea) {
    applyBtn.addEventListener("click", () => {
      formType.value = selectedType;
      formArea.value = areaInput.value;
      if (formNotes && !formNotes.value.trim()) {
        const scopeLabel =
          scopeSelect.options[scopeSelect.selectedIndex].textContent;
        formNotes.value = `Interested in ${scopeLabel} for a ${Number(
          areaInput.value
        ).toLocaleString("en-IN")} sq ft ${selectedType} space.`;
        formNotes.dispatchEvent(new Event("input"));
      }
      document.getElementById("client-name")?.focus();
    });
  }

  updateEstimate();
}

function initConsultationForm() {
  const form = document.getElementById("consultation-form");
  if (!form) return;

  const fields = {
    name: {
      el: document.getElementById("client-name"),
      errorEl: document.getElementById("error-name"),
      validate: (val) =>
        val.trim().length >= 2
          ? ""
          : "Please enter your full name (at least 2 characters).",
    },
    email: {
      el: document.getElementById("client-email"),
      errorEl: document.getElementById("error-email"),
      validate: (val) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())
          ? ""
          : "Please enter a valid email address.",
    },
    area: {
      el: document.getElementById("project-area"),
      errorEl: document.getElementById("error-area"),
      validate: (val) => {
        const num = Number(val);
        return num >= 200 && num <= 25000
          ? ""
          : "Enter an approximate area between 200 and 25,000 sq ft.";
      },
    },
    notes: {
      el: document.getElementById("project-notes"),
      errorEl: document.getElementById("error-notes"),
      validate: (val) =>
        val.trim().length >= 15
          ? ""
          : "Please share at least 15 characters about your project brief.",
    },
  };

  const counterEl = document.getElementById("notes-counter");
  const successBox = document.getElementById("form-success");
  const typeEl = document.getElementById("project-type");

  const validateField = (key) => {
    const field = fields[key];
    if (!field || !field.el || !field.errorEl) return true;
    const message = field.validate(field.el.value);
    field.errorEl.textContent = message;
    field.el.setAttribute("aria-invalid", message ? "true" : "false");
    return !message;
  };

  Object.keys(fields).forEach((key) => {
    const field = fields[key];
    if (!field.el) return;

    field.el.addEventListener("blur", () => {
      field.el.dataset.touched = "true";
      validateField(key);
    });

    field.el.addEventListener("input", () => {
      if (key === "notes" && counterEl) {
        counterEl.textContent = `${field.el.value.length} / 400`;
      }
      if (field.el.dataset.touched === "true") {
        validateField(key);
      }
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    let allValid = true;
    let firstInvalidEl = null;

    Object.keys(fields).forEach((key) => {
      const field = fields[key];
      field.el.dataset.touched = "true";
      const valid = validateField(key);
      if (!valid) {
        allValid = false;
        if (!firstInvalidEl) firstInvalidEl = field.el;
      }
    });

    if (!allValid) {
      if (successBox) successBox.hidden = true;
      firstInvalidEl?.focus();
      return;
    }

    const clientName = fields.name.el.value.trim();
    const spaceType = typeEl ? typeEl.value : "residential";
    const areaVal = Number(fields.area.el.value).toLocaleString("en-IN");

    if (successBox) {
      successBox.textContent = `Thank you, ${clientName}. Your ${spaceType} brief (${areaVal} sq ft) has been recorded for studio review.`;
      successBox.hidden = false;
    }

    form.reset();
    if (counterEl) counterEl.textContent = "0 / 400";
    Object.values(fields).forEach((field) => {
      delete field.el.dataset.touched;
      field.el.setAttribute("aria-invalid", "false");
      field.errorEl.textContent = "";
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initMobileNavigation();
  initActiveSectionObserver();
  initProjectFilters();
  initProjectDialog();
  initMaterialTabs();
  initScopeEstimator();
  initConsultationForm();
});
