const state = {
  lang: "en",
  lite: false,
  role: "farmer",
  equipment: [
    { id: "EQ-101", name: "Mahindra 575 DI + Rotavator", task: "Tillage", distance: 4, rate: 550, owner: "Suresh CHC", icon: "🚜", status: "AVAILABLE" },
    { id: "EQ-102", name: "John Deere 5050D + Seed Drill", task: "Sowing", distance: 7, rate: 620, owner: "Rampal Farms", icon: "🌱", status: "AVAILABLE" },
    { id: "EQ-103", name: "Swaraj Combine Harvester", task: "Harvesting", distance: 14, rate: 1450, owner: "Kisan Co-op CHC", icon: "🌾", status: "AVAILABLE" }
  ],
  bookings: [
    {
      id: "BK-901", eqId: "EQ-101", eqName: "Mahindra 575 DI + Rotavator",
      farmer: "Ramesh (Verified)", owner: "Suresh CHC",
      hours: 3, rate: 550, status: "CONFIRMED", otp: "4829",
      weatherGrace: false, breakdownFrozen: false
    }
  ],
  kycQueue: [
    { id: "USR-204", name: "Mahesh Kumar", role: "Farmer", doc: "Aadhaar + Kisan Card", status: "PENDING" },
    { id: "USR-205", name: "Harpreet Singh", role: "Equipment Owner", doc: "Tractor RC + Insurance", status: "PENDING" }
  ],
  tickets: []
};

const i18n = {
  en: {
    tagline: "Shared Farm Equipment & Tractor Rental",
    searchTitle: "UC-01: Search & Filter Nearby Equipment",
    myBookingsTitle: "My Bookings (UC-03, UC-05, UC-06)"
  },
  hi: {
    tagline: "साझा कृषि उपकरण और ट्रैक्टर किराया प्रणाली",
    searchTitle: "UC-01: नज़दीकी कृषि उपकरण खोजें",
    myBookingsTitle: "मेरी बुकिंग (UC-03, UC-05, UC-06)"
  }
};

function showSMS(msg) {
  const b = document.getElementById("smsBanner");
  b.textContent = "📩 SMS Gateway Alert (NFR-03): " + msg;
  b.classList.remove("hidden");
  setTimeout(() => b.classList.add("hidden"), 6000);
}

function render() {
  document.body.classList.toggle("lite-mode", state.lite);
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const k = el.getAttribute("data-i18n");
    el.textContent = i18n[state.lang][k];
  });

  ["farmer", "owner", "admin", "tech"].forEach(r => {
    document.getElementById("view-" + r).classList.toggle("hidden", state.role !== r);
  });

  renderEquipment();
  renderFarmerBookings();
  renderOwnerBookings();
  renderKYC();
  renderTech();
}

function renderEquipment() {
  const q = document.getElementById("searchQuery").value.toLowerCase();
  const rad = Number(document.getElementById("radiusFilter").value);
  const task = document.getElementById("taskFilter").value;
  const grid = document.getElementById("equipmentGrid");

  const items = state.equipment.filter(e =>
    e.distance <= rad &&
    (task === "ALL" || e.task === task) &&
    e.name.toLowerCase().includes(q)
  );

  grid.innerHTML = items.length ? items.map(e => `
    <div class="card">
      <div class="eq-img">${e.icon}</div>
      <span class="badge">${e.status} • ${e.distance} km</span>
      <h3>${e.name}</h3>
      <p class="hint">Owner: ${e.owner} | Task: ${e.task}</p>
      <p><strong>₹${e.rate}/hr</strong> <span class="hint">(Co-op Band OK)</span></p>
      <div class="btn-row">
        <button class="btn-primary" onclick="bookEquipment('${e.id}')">Book Slot (₹200 Deposit)</button>
      </div>
    </div>
  `).join("") : `<p class="hint">No equipment found within ${rad} km. Try expanding radius to 20 km (Alternate Flow A1).</p>`;
}

window.bookEquipment = function(eqId) {
  const eq = state.equipment.find(x => x.id === eqId);
  if (!eq || eq.status !== "AVAILABLE") return alert("Slot locked or under maintenance (FR-04).");
  const otp = String(Math.floor(1000 + Math.random() * 9000));
  const bk = {
    id: "BK-" + (901 + state.bookings.length),
    eqId: eq.id, eqName: eq.name, farmer: "Ramesh (Verified)", owner: eq.owner,
    hours: 2, rate: eq.rate, status: "PENDING_APPROVAL", otp,
    weatherGrace: false, breakdownFrozen: false
  };
  state.bookings.unshift(bk);
  showSMS(`Booking ${bk.id} locked for ${eq.name}. ₹200 micro-deposit held. Owner notified (2-hr SLA).`);
  render();
};

function renderFarmerBookings() {
  const el = document.getElementById("farmerBookings");
  el.innerHTML = state.bookings.map(b => `
    <div class="card">
      <span class="badge ${b.breakdownFrozen ? "danger" : b.status === "RETURNED" ? "info" : ""}">${b.status}</span>
      ${b.weatherGrace ? `<span class="badge info">🌧️ +4 Hr Weather Grace Applied</span>` : ""}
      ${b.breakdownFrozen ? `<span class="badge danger">⏸️ Billing Timer Frozen</span>` : ""}
      <h3>${b.id}: ${b.eqName}</h3>
      <p class="hint">Hours: ${b.hours} × ₹${b.rate}/hr | Handover OTP: <strong>${b.otp}</strong> | Micro-deposit: ₹200</p>
      <div class="btn-row">
        ${b.status === "ACTIVE" ? `<button class="btn-secondary" onclick="claimWeather('${b.id}')">Claim Weather Delay (FR-09)</button>` : ""}
        ${b.status === "ACTIVE" && !b.breakdownFrozen ? `<button class="btn-danger" onclick="reportBreakdown('${b.id}')">Report Breakdown (UC-06)</button>` : ""}
      </div>
    </div>
  `).join("");
}

window.claimWeather = function(id) {
  const b = state.bookings.find(x => x.id === id);
  if (b) {
    b.weatherGrace = true;
    showSMS(`Weather API confirmed rainfall > 5 mm/hr. 4-hour penalty-free grace granted on ${b.id}.`);
    render();
  }
};

window.reportBreakdown = function(id) {
  const b = state.bookings.find(x => x.id === id);
  if (!b) return;
  b.breakdownFrozen = true;
  state.tickets.unshift({
    id: "TK-" + (101 + state.tickets.length),
    bookingId: b.id, eqName: b.eqName,
    fault: "Hydraulic Hose Leak", gps: "28.6692° N, 77.4538° E (Village Rampur)",
    status: "DISPATCHED"
  });
  showSMS(`Breakdown logged on ${b.id}! Billing timer FROZEN & Technician Mohan dispatched.`);
  render();
};

function renderOwnerBookings() {
  const el = document.getElementById("ownerBookings");
  el.innerHTML = state.bookings.map(b => `
    <div class="card">
      <span class="badge">${b.status}</span>
      <h3>${b.id}: ${b.eqName} — ${b.farmer}</h3>
      <p class="hint">OTP: <strong>${b.otp}</strong> | Est. Payout: ₹${b.hours * b.rate}</p>
      <div class="btn-row">
        ${b.status === "PENDING_APPROVAL" ? `<button class="btn-primary" onclick="acceptBooking('${b.id}')">Accept Booking (FR-05)</button>` : ""}
        ${b.status === "CONFIRMED" ? `<button class="btn-primary" onclick="startHandover('${b.id}')">Log Photos + Meter & Start Handover (UC-04)</button>` : ""}
        ${b.status === "ACTIVE" ? `<button class="btn-secondary" onclick="completeReturn('${b.id}')">Complete Return & Release ₹200 Deposit (UC-05)</button>` : ""}
      </div>
    </div>
  `).join("");
}

window.acceptBooking = function(id) {
  const b = state.bookings.find(x => x.id === id);
  if (b) { b.status = "CONFIRMED"; showSMS(`Owner accepted ${b.id}. Handover OTP ${b.otp} sent to Farmer.`); render(); }
};
window.startHandover = function(id) {
  const b = state.bookings.find(x => x.id === id);
  if (b) { b.status = "ACTIVE"; showSMS(`Handover checklist (2 photos + meter + OTP ${b.otp}) verified! Timer started.`); render(); }
};
window.completeReturn = function(id) {
  const b = state.bookings.find(x => x.id === id);
  if (b) { b.status = "RETURNED"; showSMS(`${b.id} returned cleanly! ₹200 micro-deposit refunded; Owner payout queued (24h SLA).`); render(); }
};

function renderKYC() {
  const el = document.getElementById("kycQueue");
  el.innerHTML = state.kycQueue.map(u => `
    <div class="card">
      <span class="badge ${u.status === "VERIFIED" ? "" : "warn"}">${u.status}</span>
      <h4>${u.name} (${u.role})</h4>
      <p class="hint">Docs: ${u.doc}</p>
      ${u.status === "PENDING" ? `<button class="btn-primary" onclick="approveKYC('${u.id}')">Approve KYC</button>` : ""}
    </div>
  `).join("");
}

window.approveKYC = function(id) {
  const u = state.kycQueue.find(x => x.id === id);
  if (u) { u.status = "VERIFIED"; showSMS(`${u.name} KYC approved by Village Co-op Admin.`); render(); }
};

function renderTech() {
  const el = document.getElementById("techTickets");
  el.innerHTML = state.tickets.length ? state.tickets.map(t => `
    <div class="card">
      <span class="badge ${t.status === "RESOLVED" ? "" : "danger"}">${t.status}</span>
      <h3>${t.id} — ${t.eqName} (${t.bookingId})</h3>
      <p class="hint">Fault: ${t.fault} | Location: ${t.gps}</p>
      ${t.status !== "RESOLVED" ? `<button class="btn-primary" onclick="resolveTicket('${t.id}')">Submit Repair Sign-Off</button>` : ""}
    </div>
  `).join("") : `<p class="hint">No active breakdown tickets. Switch to Farmer role and click "Report Breakdown" on an ACTIVE booking to test UC-06!</p>`;
}

window.resolveTicket = function(id) {
  const t = state.tickets.find(x => x.id === id);
  if (t) { t.status = "RESOLVED"; showSMS(`Repair sign-off submitted for ${t.id}.`); render(); }
};

document.getElementById("roleSelect").addEventListener("change", e => { state.role = e.target.value; render(); });
document.getElementById("langToggle").addEventListener("click", () => { state.lang = state.lang === "en" ? "hi" : "en"; render(); });
document.getElementById("liteToggle").addEventListener("click", e => {
  state.lite = !state.lite;
  e.target.textContent = `📶 Lite View: ${state.lite ? "ON (<500KB)" : "OFF"}`;
  e.target.classList.toggle("active", state.lite);
  render();
});
["searchQuery", "radiusFilter", "taskFilter"].forEach(id => {
  document.getElementById(id).addEventListener("input", renderEquipment);
});
document.getElementById("checkBandBtn").addEventListener("click", () => {
  const val = Number(document.getElementById("testRate").value);
  const res = document.getElementById("bandResult");
  if (val >= 468 && val <= 633) {
    res.textContent = `✅ ₹${val}/hr is within the ±15% Co-op Seasonal Band (₹468–₹633).`;
  } else {
    res.textContent = `❌ Rejected (FR-11): ₹${val}/hr is outside the ±15% Co-op Seasonal Band (₹468–₹633).`;
  }
});

render();
