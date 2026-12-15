"use strict";

const API_BASE_URL =
  window.location.protocol === "file:" ||
  (window.location.hostname &&
    window.location.port &&
    window.location.port !== "5000")
    ? "http://localhost:5000/api"
    : "/api";

const FALLBACK_SCOPE_CONFIG = {
  concept: {
    key: "concept",
    name: "Concept & Material Direction",
    baseWeeks: 4,
    perThousandSqFt: 1.5,
    deliverables:
      "Concept narrative, spatial zoning plan, mood & material sample board.",
  },
  full: {
    key: "full",
    name: "Full Interior Architecture",
    baseWeeks: 7,
    perThousandSqFt: 2.5,
    deliverables:
      "Spatial layout, 3D daylight studies, millwork drawings, and curated material board.",
  },
  turnkey: {
    key: "turnkey",
    name: "Turnkey Spatial Delivery",
    baseWeeks: 10,
    perThousandSqFt: 4,
    deliverables:
      "Full architectural drawings, contractor coordination, site supervision, and bespoke furnishing.",
  },
};

const FALLBACK_MATERIALS = {
  mocha: {
    key: "mocha",
    tabLabel: "Mocha Clay & Oak",
    swatchClass: "swatch-mocha",
    title: "Mocha Clay & Brushed Oak",
    description:
      "Unglazed mineral terracotta and matte-oiled European oak bring tactile warmth to dining joinery, acoustic wall slats, and custom seating frames.",
    application: "Custom millwork & hearth walls",
    finish: "Matte oil & raw kiln-fired clay",
  },
  ethereal: {
    key: "ethereal",
    tabLabel: "Ethereal Ceramic",
    swatchClass: "swatch-ethereal",
    title: "Ethereal Glazed Ceramic",
    description:
      "Kiln-fired stoneware finished in a soft pale-blue mineral glaze reflects north-facing daylight across wet zones, vanity ledges, and tea counters.",
    application: "Kitchen backsplashes & washrooms",
    finish: "Satin mineral glaze, hand-pressed",
  },
  moonlit: {
    key: "moonlit",
    tabLabel: "Moonlit Limewash",
    swatchClass: "swatch-moonlit",
    title: "Moonlit Limewash Plaster",
    description:
      "Breathable slaked-lime wall coating tinted with natural stone pigments. Subtle tonal movement prevents harsh glare and ages gracefully over decades.",
    application: "Primary interior walls & ceilings",
    finish: "Three-coat hand-troweled matte",
  },
};

async function apiFetch(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
    },
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const error = new Error(
      payload?.message || `Request failed with status ${response.status}.`
    );
    error.status = response.status;
    error.errors = Array.isArray(payload?.errors) ? payload.errors : [];
    throw error;
  }

  return payload;
}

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

function buildProjectCardElement(project, isFeaturedLayout) {
  const slot = document.createElement("div");
  slot.className = isFeaturedLayout
    ? "project-slot project-slot-featured"
    : "project-slot";

  const article = document.createElement("article");
  article.className = "project-card";
  article.dataset.category = project.category;

  const mediaWrap = document.createElement("div");
  mediaWrap.className = "project-media-wrap";

  const img = document.createElement("img");
  img.src = project.image;
  img.alt = project.imageAlt;
  img.width = 1200;
  img.height = 900;
  img.loading = "lazy";
  mediaWrap.appendChild(img);

  const body = document.createElement("div");
  body.className = "project-body";

  const meta = document.createElement("div");
  meta.className = "project-meta";

  const tag = document.createElement("span");
  tag.className = "tag";
  tag.textContent = project.categoryLabel;

  const stats = document.createElement("span");
  stats.textContent = `${project.areaDisplay} · ${project.year}`;

  meta.append(tag, stats);

  const heading = document.createElement("h3");
  heading.textContent = project.title;

  const summary = document.createElement("p");
  summary.textContent = project.summary;

  const btn = document.createElement("button");
  btn.className = "text-link-btn";
  btn.type = "button";
  btn.dataset.projectId = project._id;
  btn.dataset.projectSlug = project.slug;
  btn.textContent = "View case study";

  body.append(meta, heading, summary, btn);
  article.append(mediaWrap, body);
  slot.appendChild(article);

  return slot;
}

function initPortfolio() {
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectsGrid = document.querySelector(".projects-grid");
  const statusEl = document.getElementById("filter-status");
  const feedbackEl = document.getElementById("projects-feedback");
  const dialog = document.getElementById("project-dialog");
  const closeBtn = document.getElementById("dialog-close");

  if (!projectsGrid || !dialog || !closeBtn) return;

  const categoryEl = document.getElementById("dialog-category");
  const titleEl = document.getElementById("dialog-title");
  const imageEl = document.getElementById("dialog-image");
  const summaryEl = document.getElementById("dialog-summary");
  const areaEl = document.getElementById("dialog-area");
  const yearEl = document.getElementById("dialog-year");
  const materialsEl = document.getElementById("dialog-materials");

  let projectCache = new Map();
  let lastTrigger = null;
  let activeRequestId = 0;

  const showFeedback = (message) => {
    if (!feedbackEl) return;
    if (!message) {
      feedbackEl.hidden = true;
      feedbackEl.textContent = "";
      return;
    }
    feedbackEl.textContent = message;
    feedbackEl.hidden = false;
  };

  const updateFilterAnnouncement = (category, count) => {
    if (!statusEl) return;
    const label = category === "all" ? "all" : category;
    statusEl.textContent = `Showing ${count} ${label} ${
      count === 1 ? "project" : "projects"
    }.`;
  };

  const renderProjects = (projects, selectedCategory) => {
    const fragment = document.createDocumentFragment();
    projects.forEach((project, index) => {
      projectCache.set(project._id, project);
      const useFeatured =
        selectedCategory === "all" && (project.featured || index === 0);
      fragment.appendChild(buildProjectCardElement(project, useFeatured));
    });
    projectsGrid.replaceChildren(fragment);
    updateFilterAnnouncement(selectedCategory, projects.length);
  };

  const loadProjects = async (category = "all") => {
    const requestId = ++activeRequestId;
    projectsGrid.setAttribute("aria-busy", "true");

    try {
      const query =
        category && category !== "all"
          ? `?category=${encodeURIComponent(category)}`
          : "";
      const result = await apiFetch(`/projects${query}`);
      if (requestId !== activeRequestId) return;

      const projects = Array.isArray(result?.data) ? result.data : [];
      if (projects.length === 0) {
        projectsGrid.replaceChildren();
        showFeedback("No projects found for the selected category.");
        updateFilterAnnouncement(category, 0);
        return;
      }

      showFeedback("");
      renderProjects(projects, category);
    } catch {
      if (requestId !== activeRequestId) return;
      // Fallback gracefully to client-side filtering of existing cards if API is offline
      const slots = projectsGrid.querySelectorAll(".project-slot");
      let visibleCount = 0;
      slots.forEach((slot) => {
        const card = slot.querySelector(".project-card");
        const cardCategory = card ? card.dataset.category : "";
        const isMatch = category === "all" || cardCategory === category;
        slot.classList.toggle("is-hidden", !isMatch);
        if (isMatch) visibleCount += 1;
      });
      updateFilterAnnouncement(category, visibleCount);
      showFeedback(
        "Unable to sync live portfolio data from the studio server. Showing cached studio entries."
      );
    } finally {
      if (requestId === activeRequestId) {
        projectsGrid.setAttribute("aria-busy", "false");
      }
    }
  };

  const populateDialog = (project) => {
    categoryEl.textContent = project.categoryLabel || project.category;
    titleEl.textContent = project.title;
    imageEl.src = project.image;
    imageEl.alt = project.imageAlt || project.title;
    summaryEl.textContent = project.caseStudySummary || project.summary;
    areaEl.textContent = project.areaDisplay;
    yearEl.textContent = String(project.year);
    materialsEl.textContent = project.materials;
  };

  const openProjectDialog = async (projectId, slug, trigger) => {
    lastTrigger = trigger;
    const originalLabel = trigger.textContent;
    trigger.disabled = true;
    trigger.textContent = "Loading...";

    try {
      let projectData = null;
      if (projectId && /^[a-f0-9]{24}$/i.test(projectId)) {
        const res = await apiFetch(
          `/projects/${encodeURIComponent(projectId)}`
        );
        projectData = res?.data;
      } else if (slug) {
        const res = await apiFetch(
          `/projects/slug/${encodeURIComponent(slug)}`
        );
        projectData = res?.data;
      }

      if (!projectData && projectCache.has(projectId)) {
        projectData = projectCache.get(projectId);
      }

      if (!projectData) {
        showFeedback("Could not load project case study details.");
        return;
      }

      populateDialog(projectData);

      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
      }
      closeBtn.focus();
    } catch {
      const cached = projectCache.get(projectId);
      if (cached) {
        populateDialog(cached);
        if (typeof dialog.showModal === "function") {
          dialog.showModal();
        } else {
          dialog.setAttribute("open", "");
        }
        closeBtn.focus();
      } else {
        showFeedback(
          "Unable to load case study details right now. Please try again."
        );
      }
    } finally {
      trigger.disabled = false;
      trigger.textContent = originalLabel;
    }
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

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedCategory = button.dataset.category || "all";
      filterButtons.forEach((btn) => {
        const isSelected = btn === button;
        btn.classList.toggle("is-active", isSelected);
        btn.setAttribute("aria-pressed", String(isSelected));
      });
      loadProjects(selectedCategory);
    });
  });

  projectsGrid.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-project-id]");
    if (!trigger) return;
    const projectId = trigger.dataset.projectId || "";
    const slug = trigger.dataset.projectSlug || projectId;
    openProjectDialog(projectId, slug, trigger);
  });

  closeBtn.addEventListener("click", closeDialog);

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      closeDialog();
    }
  });

  loadProjects("all");
}

function initMaterialTabs() {
  const tabList = document.querySelector(".material-tabs");
  const panel = document.getElementById("material-panel");
  const titleEl = document.getElementById("material-title");
  const descEl = document.getElementById("material-description");
  const appEl = document.getElementById("material-application");
  const finishEl = document.getElementById("material-finish");

  if (!tabList || !panel) return;

  let materialsMap = { ...FALLBACK_MATERIALS };

  const selectTab = (tabButton) => {
    const key = tabButton.dataset.material;
    const detail = materialsMap[key];
    if (!detail) return;

    const tabs = tabList.querySelectorAll(".material-tab");
    tabs.forEach((item) => {
      const active = item === tabButton;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", String(active));
    });

    panel.setAttribute("aria-labelledby", tabButton.id);
    titleEl.textContent = detail.title;
    descEl.textContent = detail.description;
    appEl.textContent = detail.application;
    finishEl.textContent = detail.finish;
  };

  tabList.addEventListener("click", (event) => {
    const tab = event.target.closest(".material-tab");
    if (!tab) return;
    selectTab(tab);
  });

  apiFetch("/materials")
    .then((result) => {
      const items = Array.isArray(result?.data) ? result.data : [];
      if (!items.length) return;

      const updatedMap = {};
      const fragment = document.createDocumentFragment();

      items.forEach((item, index) => {
        updatedMap[item.key] = item;

        const btn = document.createElement("button");
        btn.className = index === 0 ? "material-tab is-active" : "material-tab";
        btn.type = "button";
        btn.role = "tab";
        btn.id = `tab-${item.key}`;
        btn.setAttribute("aria-selected", index === 0 ? "true" : "false");
        btn.setAttribute("aria-controls", "material-panel");
        btn.dataset.material = item.key;

        const swatch = document.createElement("span");
        swatch.className = `swatch ${item.swatchClass}`;
        swatch.setAttribute("aria-hidden", "true");

        btn.append(swatch, document.createTextNode(` ${item.tabLabel}`));
        fragment.appendChild(btn);
      });

      materialsMap = updatedMap;
      tabList.replaceChildren(fragment);
      const firstTab = tabList.querySelector(".material-tab");
      if (firstTab) selectTab(firstTab);
    })
    .catch(() => {
      // Retain existing server-rendered HTML material tabs gracefully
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

  let scopeConfig = { ...FALLBACK_SCOPE_CONFIG };
  let selectedType = "residential";

  const updateEstimate = () => {
    const area = Number(areaInput.value);
    const scope =
      scopeConfig[scopeSelect.value] ||
      scopeConfig.full ||
      FALLBACK_SCOPE_CONFIG.full;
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
          scopeSelect.options[scopeSelect.selectedIndex]?.textContent.trim() ||
          "Full Interior Architecture";
        formNotes.value = `Interested in ${scopeLabel} for a ${Number(
          areaInput.value
        ).toLocaleString("en-IN")} sq ft ${selectedType} space.`;
        formNotes.dispatchEvent(new Event("input"));
      }
      document.getElementById("client-name")?.focus();
    });
  }

  apiFetch("/services")
    .then((result) => {
      const services = Array.isArray(result?.data) ? result.data : [];
      if (!services.length) return;

      const currentSelection = scopeSelect.value || "full";
      const updatedConfig = {};
      const fragment = document.createDocumentFragment();

      services.forEach((service) => {
        updatedConfig[service.key] = service;
        const option = document.createElement("option");
        option.value = service.key;
        option.textContent = service.name;
        if (service.key === currentSelection) {
          option.selected = true;
        }
        fragment.appendChild(option);
      });

      scopeConfig = updatedConfig;
      scopeSelect.replaceChildren(fragment);
      updateEstimate();
    })
    .catch(() => {
      // Keep fallback estimator configuration if API is unavailable
    });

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
  const errorBox = document.getElementById("form-error");
  const typeEl = document.getElementById("project-type");
  const scopeSelect = document.getElementById("scope-select");
  const submitBtn =
    document.getElementById("consultation-submit") ||
    form.querySelector('button[type="submit"]');

  let isSubmitting = false;

  const setBannerState = ({ success = "", error = "" }) => {
    if (successBox) {
      successBox.textContent = success;
      successBox.hidden = !success;
    }
    if (errorBox) {
      errorBox.textContent = error;
      errorBox.hidden = !error;
    }
  };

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

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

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
      setBannerState({});
      firstInvalidEl?.focus();
      return;
    }

    const payload = {
      name: fields.name.el.value.trim(),
      email: fields.email.el.value.trim(),
      projectType: typeEl ? typeEl.value : "residential",
      area: Number(fields.area.el.value),
      serviceScope: scopeSelect ? scopeSelect.value : "full",
      notes: fields.notes.el.value.trim(),
    };

    isSubmitting = true;
    const originalBtnText = submitBtn ? submitBtn.textContent : "";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.setAttribute("aria-busy", "true");
      submitBtn.textContent = "Submitting Inquiry...";
    }
    setBannerState({});

    try {
      const result = await apiFetch("/consultations", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      const estimated = result?.data?.estimatedWeeks
        ? ` Estimated design timeline: ${result.data.estimatedWeeks}.`
        : "";

      setBannerState({
        success: `${result.message}${estimated}`,
      });

      form.reset();
      if (counterEl) counterEl.textContent = "0 / 400";
      Object.values(fields).forEach((field) => {
        delete field.el.dataset.touched;
        field.el.setAttribute("aria-invalid", "false");
        field.errorEl.textContent = "";
      });
    } catch (err) {
      if (Array.isArray(err.errors) && err.errors.length > 0) {
        let firstServerInvalid = null;
        err.errors.forEach((item) => {
          const target = fields[item.field];
          if (target && target.errorEl && target.el) {
            target.errorEl.textContent = item.message;
            target.el.setAttribute("aria-invalid", "true");
            if (!firstServerInvalid) firstServerInvalid = target.el;
          }
        });
        firstServerInvalid?.focus();
      }
      setBannerState({
        error:
          err.message ||
          "Unable to submit your consultation request right now. Please try again.",
      });
    } finally {
      isSubmitting = false;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.removeAttribute("aria-busy");
        submitBtn.textContent = originalBtnText;
      }
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initMobileNavigation();
  initActiveSectionObserver();
  initPortfolio();
  initMaterialTabs();
  initScopeEstimator();
  initConsultationForm();
});
