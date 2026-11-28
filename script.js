(() => {
  "use strict";

  const printBtn = document.getElementById("print-resume-btn");
  const toastEl = document.getElementById("toast");

  const PROJECT_DETAILS = {
    retailforge: {
      type: "EDITION NO. 01 · DESKTOP POS",
      title: "RetailForge — Smart Retail POS & Business Management System",
      summary:
        "Offline-first desktop POS application built for Indian retail shops with billing, inventory, customer loyalty, analytics, and AI-powered recommendations.",
      highlights: [
        "Offline-first architecture using embedded SQLite for uninterrupted billing.",
        "Desktop runtime powered by Tauri v2 (Rust) with a React 19 and TypeScript frontend.",
        "Integrated customer loyalty, sales analytics, and AI-powered recommendations."
      ],
      tags: ["Tauri v2 (Rust)", "React 19", "TypeScript", "SQLite"]
    },
    "secure-llm": {
      type: "EDITION NO. 02 · AI WEB",
      title: "Secure LLM Platform",
      summary:
        "Responsive web interface integrated with secure API communication for interacting with Large Language Models.",
      highlights: [
        "Responsive frontend interface built using React.js and Tailwind CSS.",
        "Integrated secure API communication layer for LLM interactions."
      ],
      tags: ["React.js", "Tailwind CSS", "REST APIs"]
    },
    "readme-check": {
      type: "EDITION NO. 03 · WIP TOOLING",
      title: "readme-honesty-check (WIP)",
      summary:
        "Terminal-adjacent tool that simulates a first-time user following a README's setup steps and flags exactly where they would get stuck.",
      highlights: [
        "Flags missing prerequisites and unstated environment assumptions.",
        "Catches step-order problems, platform gaps, and setup dead ends."
      ],
      tags: ["HTML", "CSS", "JavaScript"]
    },
    "food-waste": {
      type: "EDITION NO. 04 · WEB PLATFORM",
      title: "Food Waste Redistribution System",
      summary:
        "Platform connecting food donors with distribution centers; contributed to frontend development and system design.",
      highlights: [
        "Contributed to frontend interfaces for donors and distribution centers.",
        "Participated in system design for matching and handoff flows."
      ],
      tags: ["Frontend Development", "System Design", "Web Platform"]
    }
  };

  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  if (printBtn) {
    printBtn.addEventListener("click", () => window.print());
  }

  // Tear-Out Lab Tabs
  const labTabs = document.querySelectorAll(".lab-tab");
  const labPanels = document.querySelectorAll(".lab-panel");
  labTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.demo;
      labTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      labPanels.forEach((p) => {
        const match = p.id === `demo-${target}`;
        p.hidden = !match;
        p.classList.toggle("active", match);
      });
    });
  });

  // Demo 1: readme-honesty-check auditor
  const readmeInput = document.getElementById("readme-input");
  const readmeFindings = document.getElementById("readme-findings");
  const readmeScore = document.getElementById("readme-score");
  const runReadmeBtn = document.getElementById("run-readme-check");
  const presetBadBtn = document.getElementById("readme-preset-bad");
  const presetGoodBtn = document.getElementById("readme-preset-good");

  function auditReadme(text) {
    const issues = [];
    const lower = text.toLowerCase();

    const hasRunDev = /npm run dev|yarn dev|pnpm dev/.test(lower);
    const hasInstall = /npm install|npm ci|yarn install|pnpm install/.test(lower);
    const hasNodePrereq = /node(\.js)?\s*(>=|v?\d+)|prerequisites/.test(lower);
    const hasEnvCopy = /\.env/.test(lower);
    const hasEnvExample = /\.env\.example|env\.template/.test(lower);
    const hasPip = /pip install/.test(lower);
    const hasVenv = /venv|virtualenv|conda|uv/.test(lower);

    if (hasRunDev && !hasInstall) {
      issues.push("[DEAD END] Runs dev server without instructing `npm install` first.");
    } else if (hasRunDev && hasInstall) {
      const devPos = lower.search(/npm run dev|yarn dev|pnpm dev/);
      const instPos = lower.search(/npm install|npm ci|yarn install|pnpm install/);
      if (devPos < instPos) {
        issues.push("[ORDER PROBLEM] Dev command appears before dependency installation.");
      }
    }
    if (!hasNodePrereq && (hasRunDev || hasInstall)) {
      issues.push("[MISSING PREREQUISITE] Node.js version requirement is not stated.");
    }
    if (hasEnvCopy && !hasEnvExample) {
      issues.push("[UNSTATED ASSUMPTION] References `.env` without `.env.example` or variable list.");
    }
    if (hasPip && !hasVenv) {
      issues.push("[PLATFORM GAP] `pip install` runs globally without virtual environment setup.");
    }

    if (!readmeFindings || !readmeScore) return;
    readmeFindings.innerHTML = "";
    if (issues.length === 0) {
      readmeScore.textContent = "0 blockers";
      const li = document.createElement("li");
      li.className = "finding-ok";
      li.textContent = "[PASS] Prerequisites, install order, and env setup look clear.";
      readmeFindings.appendChild(li);
      return;
    }

    readmeScore.textContent = `${issues.length} ${issues.length === 1 ? "issue" : "issues"} flagged`;
    issues.forEach((msg) => {
      const li = document.createElement("li");
      li.textContent = msg;
      readmeFindings.appendChild(li);
    });
  }

  if (runReadmeBtn && readmeInput) {
    runReadmeBtn.addEventListener("click", () => auditReadme(readmeInput.value));
    auditReadme(readmeInput.value);
  }
  if (presetBadBtn && readmeInput) {
    presetBadBtn.addEventListener("click", () => {
      readmeInput.value =
        "## Quickstart\n1. Run `npm run dev`\n2. Copy `.env` and add your API key\n3. Run `pip install -r requirements.txt`\n4. Open `http://localhost:3000`";
      auditReadme(readmeInput.value);
    });
  }
  if (presetGoodBtn && readmeInput) {
    presetGoodBtn.addEventListener("click", () => {
      readmeInput.value =
        "## Prerequisites\n- Node.js >= 20\n\n## Setup\n1. Run `npm install`\n2. Copy `.env.example` to `.env` and set API keys\n3. Run `npm run dev`";
      auditReadme(readmeInput.value);
    });
  }

  // Demo 2: RetailForge POS
  const posCart = new Map();
  const posLines = document.getElementById("pos-lines");
  const posTotal = document.getElementById("pos-total");
  const posReco = document.getElementById("pos-reco");
  const posClear = document.getElementById("pos-clear");

  function renderPos() {
    if (!posLines || !posTotal || !posReco) return;
    posLines.innerHTML = "";
    let total = 0;

    if (posCart.size === 0) {
      const li = document.createElement("li");
      li.textContent = "Slip empty — tap items on the left.";
      posLines.appendChild(li);
      posReco.textContent = "AI Reco: Tap an item to preview basket pairing.";
      posTotal.textContent = "₹0";
      return;
    }

    posCart.forEach((entry, name) => {
      const sub = entry.qty * entry.price;
      total += sub;
      const li = document.createElement("li");
      const left = document.createElement("span");
      left.textContent = `${name} ×${entry.qty}`;
      const right = document.createElement("span");
      right.textContent = `₹${sub}`;
      li.append(left, right);
      posLines.appendChild(li);
    });

    if (posCart.has("Basmati Rice 5kg") && !posCart.has("Cold Pressed Oil 1L")) {
      posReco.textContent = "AI Reco: Pair Basmati Rice with Cold Pressed Oil 1L.";
    } else if (posCart.has("Masala Tea Pack")) {
      posReco.textContent = "AI Reco: Loyalty match — eligible for repeat-buyer discount.";
    } else {
      posReco.textContent = "AI Reco: Queued in local SQLite ledger (offline-safe).";
    }
    posTotal.textContent = `₹${total}`;
  }

  document.querySelectorAll(".pos-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      const name = btn.dataset.name;
      const price = Number(btn.dataset.price || 0);
      const cur = posCart.get(name) || { qty: 0, price };
      cur.qty += 1;
      posCart.set(name, cur);
      renderPos();
    });
  });
  if (posClear) {
    posClear.addEventListener("click", () => {
      posCart.clear();
      renderPos();
    });
  }
  renderPos();

  // Demo 3: Rotors IoT Collar
  const iotTemp = document.getElementById("iot-temp");
  const iotBpm = document.getElementById("iot-bpm");
  const iotGps = document.getElementById("iot-gps");
  const iotPulseBtn = document.getElementById("iot-pulse-btn");
  const PACKETS = [
    { temp: "38.6 °C", bpm: "64 BPM", gps: "28.2481° N, 77.0672° E" },
    { temp: "38.9 °C", bpm: "71 BPM", gps: "28.2494° N, 77.0685° E" },
    { temp: "38.4 °C", bpm: "60 BPM", gps: "28.2477° N, 77.0664° E" },
    { temp: "39.1 °C", bpm: "76 BPM", gps: "28.2502° N, 77.0691° E" }
  ];
  let idx = 0;
  if (iotPulseBtn) {
    iotPulseBtn.addEventListener("click", () => {
      idx = (idx + 1) % PACKETS.length;
      const p = PACKETS[idx];
      if (iotTemp) iotTemp.textContent = p.temp;
      if (iotBpm) iotBpm.textContent = p.bpm;
      if (iotGps) iotGps.textContent = p.gps;
    });
  }

  // Project filtering
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll("#editions .project-card");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter || "all";
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      projectCards.forEach((card) => {
        const cats = (card.dataset.category || "").split(/\s+/);
        card.hidden = !(filter === "all" || cats.includes(filter));
      });
    });
  });

  // Modal
  const modalBackdrop = document.getElementById("project-modal");
  const modalDialog = modalBackdrop ? modalBackdrop.querySelector(".modal-dialog") : null;
  const modalClose = document.getElementById("modal-close");
  const modalType = document.getElementById("modal-type");
  const modalTitle = document.getElementById("modal-title");
  const modalSummary = document.getElementById("modal-summary");
  const modalHighlights = document.getElementById("modal-highlights");
  const modalTags = document.getElementById("modal-tags");
  let prevFocus = null;

  function openModal(id) {
    const data = PROJECT_DETAILS[id];
    if (!data || !modalBackdrop || !modalDialog) return;
    prevFocus = document.activeElement;
    modalType.textContent = data.type;
    modalTitle.textContent = data.title;
    modalSummary.textContent = data.summary;

    modalHighlights.innerHTML = "";
    data.highlights.forEach((h) => {
      const li = document.createElement("li");
      li.textContent = h;
      modalHighlights.appendChild(li);
    });

    modalTags.innerHTML = "";
    data.tags.forEach((t) => {
      const span = document.createElement("span");
      span.textContent = t;
      modalTags.appendChild(span);
    });

    modalBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
    modalDialog.focus();
  }

  function closeModal() {
    if (!modalBackdrop) return;
    modalBackdrop.hidden = true;
    document.body.style.overflow = "";
    if (prevFocus && typeof prevFocus.focus === "function") prevFocus.focus();
  }

  document.querySelectorAll(".project-detail-btn").forEach((btn) => {
    btn.addEventListener("click", () => openModal(btn.dataset.project));
  });
  if (modalClose) modalClose.addEventListener("click", closeModal);
  if (modalBackdrop) {
    modalBackdrop.addEventListener("click", (e) => {
      if (e.target === modalBackdrop) closeModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalBackdrop && !modalBackdrop.hidden) closeModal();
  });

  // Copy buttons
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const val = btn.dataset.copy;
      if (!val) return;
      try {
        await navigator.clipboard.writeText(val);
        showToast(`Copied ${val}`);
      } catch {
        showToast(`Copy: ${val}`);
      }
    });
  });

  // Mailto form
  const contactForm = document.getElementById("contact-form");
  const formFeedback = document.getElementById("form-feedback");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("sender-name").value.trim();
      const subject = document.getElementById("sender-subject").value.trim();
      const message = document.getElementById("sender-message").value.trim();
      if (!name || !subject || !message) {
        formFeedback.textContent = "Please fill in name, subject, and message.";
        return;
      }
      const s = encodeURIComponent(`[Zine Portfolio] ${subject} — ${name}`);
      const b = encodeURIComponent(`Hi Lakshya,\n\n${message}\n\nBest,\n${name}`);
      formFeedback.textContent = "Opening your email client…";
      window.location.href = `mailto:lakshya260107@gmail.com?subject=${s}&body=${b}`;
    });
  }

  const yearEl = document.getElementById("current-year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
