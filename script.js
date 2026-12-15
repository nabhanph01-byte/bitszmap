const STORAGE_KEY = "bizmap_ai_analysis_v1";

// Baseline startup ranges per category (INR & GCC/USD-style context)
const CATEGORY_PROFILES = {
  "Cloth Shop": {
    indiaBudget: "₹2.5L – ₹8.5L",
    gccBudget: "$12,000 – $35,000",
    bestSpotHint: "high-footfall retail streets, family residential markets, or near busy transit stops",
    steps: [
      "Survey local price points (daily wear, festive/ethnic, or youth fashion) within 1 km of your spot.",
      "Source initial inventory from wholesale hubs with clear return/exchange terms on slow sizes.",
      "Set up clean racks, fitting/mirror space, clear price tags, and digital/UPI or card billing.",
      "Run opening promotions around paydays, weekends, and local seasonal rush hours."
    ]
  },
  "Tea Stall": {
    indiaBudget: "₹45,000 – ₹1.8L",
    gccBudget: "$3,500 – $11,000",
    bestSpotHint: "early-morning commuter routes, bus/metro stops, office clusters, or college/hospital gates",
    steps: [
      "Test your signature tea/coffee and quick snack pairing during morning (7–10 AM) and evening (4–8 PM) peaks.",
      "Secure food/hygiene compliance, clean water storage, and fast prep equipment.",
      "Keep pricing transparent and service under 60 seconds per order during rush hours.",
      "Add high-margin snacks (samosas, puffs, sandwiches, biscuits) to lift average ticket size."
    ]
  },
  "Mechanic": {
    indiaBudget: "₹1.5L – ₹6.0L",
    gccBudget: "$8,000 – $28,000",
    bestSpotHint: "main highways, busy arterial roads, auto/two-wheeler clusters, or industrial service lanes",
    steps: [
      "Decide whether you will focus on two-wheelers, passenger cars, punctures/quick fixes, or multi-brand service.",
      "Invest in reliable diagnostic tools, compressors, jacks, and core spare parts with trusted suppliers.",
      "Offer transparent estimates before repair work starts to build repeat trust.",
      "Partner with local delivery riders, cabs, or commuters for regular oil changes and maintenance."
    ]
  },
  "EV Charging": {
    indiaBudget: "₹3.5L – ₹15.0L+",
    gccBudget: "$18,000 – $65,000+",
    bestSpotHint: "highway corridors, commercial parking lots, shopping hubs, or apartments with 3-phase power",
    steps: [
      "Check sanctioned electrical load, transformer capacity, and utility connection approval early.",
      "Match charger type (AC slow/fast vs. DC fast) to dwell time—30–60 min for retail/cafes, longer for parking.",
      "Ensure safe lighting, CCTV coverage, clear parking markings, and payment/app or RFID access.",
      "Track kWh utilization daily and position near a tea stall, shop, or rest area where drivers wait."
    ]
  },
  "Small Grocery / Kirana": {
    indiaBudget: "₹2.0L – ₹7.0L",
    gccBudget: "$10,000 – $30,000",
    bestSpotHint: "dense apartment neighborhoods and inner residential lanes with daily repeat households",
    steps: [
      "Stock the top 150–250 daily essentials first (staples, dairy, oil, spices, household basics) before niche items.",
      "Build tie-ups with local distributors for regular restocking and credit/margin slabs.",
      "Organize aisles clearly with visible MRP/labels and fast checkout.",
      "Offer quick neighborhood delivery or WhatsApp ordering for repeat nearby homes."
    ]
  },
  "Mobile & Gadget Repair": {
    indiaBudget: "₹1.2L – ₹4.5L",
    gccBudget: "$6,500 – $22,000",
    bestSpotHint: "busy market streets, student/office hubs, or electronics/retail complexes",
    steps: [
      "Start with high-demand fast turnarounds (screen replacements, batteries, charging ports, accessories).",
      "Stock genuine/grade-A parts for top-selling phone models in your area.",
      "Provide clear warranty slips on parts/labor and safe device-handover receipts.",
      "Sell tempered glass, cases, and cables at the counter for instant extra margin."
    ]
  }
};

// --- Page 2: Explorer Logic ---
const explorerForm = document.getElementById("explorerForm");
if (explorerForm) {
  const countrySelect = document.getElementById("countrySelect");
  const customLocationInput = document.getElementById("customLocationInput");
  const selectedCategoryInput = document.getElementById("selectedCategory");
  const shopScaleSelect = document.getElementById("shopScaleSelect");
  const categoryNotesInput = document.getElementById("categoryNotesInput");
  const analyzeBtn = document.getElementById("analyzeBtn");
  const validationHint = document.getElementById("validationHint");
  const categoryChips = document.querySelectorAll("#categoryChips .choice-chip");
  const spotCards = document.querySelectorAll(".spot-card");

  function validateForm() {
    const hasCountry = countrySelect.value.trim().length > 0;
    const hasLocation = customLocationInput.value.trim().length >= 2;
    const hasCategory = selectedCategoryInput.value.trim().length > 0;
    const hasScale = shopScaleSelect.value.trim().length > 0;
    const hasNotes = categoryNotesInput.value.trim().length >= 2;

    const isValid = hasCountry && hasLocation && hasCategory && hasScale && hasNotes;
    analyzeBtn.disabled = !isValid;

    if (isValid) {
      validationHint.textContent = "All required fields complete. Click to generate your AI report.";
      validationHint.classList.add("ready");
    } else {
      const missing = [];
      if (!hasCountry) missing.push("Country");
      if (!hasLocation) missing.push("Location");
      if (!hasCategory) missing.push("1 of 6 Categories");
      if (!hasScale) missing.push("Format");
      if (!hasNotes) missing.push("Category Details");
      validationHint.textContent = `Still needed: ${missing.join(", ")}.`;
      validationHint.classList.remove("ready");
    }
  }

  // Category chip selection
  categoryChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      categoryChips.forEach((c) => c.classList.remove("selected"));
      chip.classList.add("selected");
      selectedCategoryInput.value = chip.dataset.category || "";
      validateForm();
    });
  });

  // Kerala 5 spots & busiest India spot selection
  spotCards.forEach((card) => {
    card.addEventListener("click", () => {
      spotCards.forEach((c) => c.classList.remove("active"));
      card.classList.add("active");

      const loc = card.dataset.location || "";
      customLocationInput.value = loc;

      if (loc.includes("Kerala") || loc.includes("India")) {
        countrySelect.value = "India";
      }
      validateForm();
    });
  });

  [countrySelect, customLocationInput, shopScaleSelect, categoryNotesInput].forEach((el) => {
    el.addEventListener("input", validateForm);
    el.addEventListener("change", validateForm);
  });

  explorerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    validateForm();
    if (analyzeBtn.disabled) return;

    const payload = {
      country: countrySelect.value.trim(),
      location: customLocationInput.value.trim(),
      category: selectedCategoryInput.value.trim(),
      scale: shopScaleSelect.value.trim(),
      notes: categoryNotesInput.value.trim(),
      createdAt: new Date().toISOString()
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    window.location.href = "report.html";
  });

  validateForm();
}

// --- Page 3: Report Logic ---
const reportContainer = document.getElementById("reportContainer");
if (reportContainer) {
  const raw = localStorage.getItem(STORAGE_KEY);

  if (!raw) {
    document.getElementById("reportSubtitle").textContent =
      "No analysis data found yet. Complete Step 2 first to generate a tailored report.";
    document.getElementById("budgetValue").textContent = "—";
    document.getElementById("bestPlaceValue").textContent = "Go to Step 2";
    document.getElementById("categoryValue").textContent = "Not Selected";
    document.getElementById("howToStartList").innerHTML =
      `<li>Open <strong>2. Location & Categories</strong>, select your country, location, and category, then click <strong>Analyze Business Opportunity</strong>.</li>`;
  } else {
    const data = JSON.parse(raw);
    const profile = CATEGORY_PROFILES[data.category] || CATEGORY_PROFILES["Small Grocery / Kirana"];
    const isIndia = data.country.toLowerCase() === "india";

    document.getElementById("reportTitle").textContent = `${data.category} in ${data.location}`;
    document.getElementById("reportSubtitle").textContent =
      `Country: ${data.country} • Format: ${data.scale} • Focus: ${data.notes}`;

    // 1. Budget
    document.getElementById("budgetValue").textContent = isIndia ? profile.indiaBudget : profile.gccBudget;
    document.getElementById("budgetNote").textContent =
      `Estimated initial setup for a ${data.scale.toLowerCase()} in ${data.country} (rent, stock/equipment & working buffer).`;

    // 2. Best place to start
    const locLower = data.location.toLowerCase();
    let bestPlace = data.location;
    let bestPlaceReason = `Focus on ${profile.bestSpotHint} within ${data.location}.`;

    if (locLower.includes("kochi")) {
      bestPlace = "Edappally / MG Road / Kaloor (Kochi)";
      bestPlaceReason = "High metro & highway commuter movement plus strong retail/residential density.";
    } else if (locLower.includes("thiruvananthapuram")) {
      bestPlace = "Kazhakuttam–Technopark or East Fort";
      bestPlaceReason = "Strong daily working commuters around IT/transit nodes and steady local shoppers.";
    } else if (locLower.includes("kozhikode")) {
      bestPlace = "SM Street / Mavoor Road / Hilite";
      bestPlaceReason = "Proven high footfall commercial zones with active daytime and evening crowds.";
    } else if (locLower.includes("thrissur")) {
      bestPlace = "Swaraj Round / Punkunnam";
      bestPlaceReason = "Central city loop with constant buses, shoppers, and local service demand.";
    } else if (locLower.includes("kottayam")) {
      bestPlace = "MC Road Junction / Shastri Road";
      bestPlaceReason = "Steady highway, college, and town commuter flow across morning and evening hours.";
    } else if (locLower.includes("chandni chowk") || locLower.includes("connaught") || locLower.includes("dadar")) {
      bestPlace = "High-Density Transit Edge (Near Metro / Station)";
      bestPlaceReason = "Massive daily footfall—pick a high-visibility corner with fast turnover and tight cost control.";
    }

    document.getElementById("bestPlaceValue").textContent = bestPlace;
    document.getElementById("bestPlaceNote").textContent = bestPlaceReason;

    // 3. Category
    document.getElementById("categoryValue").textContent = data.category;
    document.getElementById("categoryNote").textContent = `${data.scale} — ${data.notes}`;

    // Map preview
    document.getElementById("mapCountryTag").textContent = data.country.toUpperCase();
    document.getElementById("mapLocationHeading").textContent = data.location;
    document.getElementById("mapPinText").textContent = `${data.category} • ${bestPlace}`;
    document.getElementById("mapFootfallNote").textContent =
      `Recommended zone: ${profile.bestSpotHint}`;

    // 4. How to start
    const listEl = document.getElementById("howToStartList");
    const steps = [
      `Validate local demand in <strong>${data.location}</strong> (${data.country}) at peak hours and check municipal/commercial licensing rules.`,
      ...profile.steps,
      `Keep 15–20% of your budget in reserve for the first 60 days of rent, utilities, and restocking.`
    ];
    listEl.innerHTML = steps.map((step, idx) => `<li><strong>${idx + 1}.</strong> ${step}</li>`).join("");
  }
}