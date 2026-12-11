const state = {
  lang: "en",
  lite: false,
  role: "farmer",
  equipment: [
    { id: "EQ-101", name: "Mahindra 575 DI + Rotavator", task: "Tillage", distance: 4, rate: 550, owner: "Suresh CHC", icon: "🚜", rating: "4.9", status: "AVAILABLE" },
    { id: "EQ-102", name: "John Deere 5050D + Seed Drill", task: "Sowing", distance: 7, rate: 620, owner: "Rampal Farms", icon: "🌱", rating: "4.8", status: "AVAILABLE" },
    { id: "EQ-103", name: "Swaraj Combine Harvester", task: "Harvesting", distance: 14, rate: 1450, owner: "Kisan Co-op CHC", icon: "🌾", rating: "4.7", status: "AVAILABLE" }
  ],
  bookings: [
    {
      id: "BK-901", eqId: "EQ-101", eqName: "Mahindra 575 DI + Rotavator",
      farmer: "Ramesh (KYC Verified)", owner: "Suresh CHC",
      hours: 3, rate: 550, status: "CONFIRMED", otp: "4829",
      weatherGrace: false, breakdownFrozen: false, hourMeterStart: null, damageFlag: false
    }
  ],
  kycQueue: [
    { id: "USR-204", name: "Mahesh Kumar", role: "Farmer", doc: "Aadhaar + Kisan Card", status: "PENDING" },
    { id: "USR-205", name: "Harpreet Singh", role: "Equipment Owner", doc: "Tractor RC + Insurance", status: "PENDING" }
  ],
  tickets: [],
  auditLog: [
    { time: "19:50:00", msg: "System initialized. BK-901 (CONFIRMED) ready for Handover OTP 4829." }
  ]
};

const i18n = {
  en: {
    tagline: "Shared Farm Equipment & Tractor Rental Platform",
    tabFarmer: "Farmer (Ramesh)",
    tabOwner: "Owner / CHC (Suresh)",
    tabAdmin: "Village Co-op Admin",
    tabTech: "Technician (Mohan)",
    searchTitle: "UC-01: Search & Filter Nearby Equipment",
    myBookingsTitle: "My Bookings & Active Rentals"
  },
  hi: {
    tagline: "साझा कृषि उपकरण और ट्रैक्टर किराया प्रणाली",
    tabFarmer: "किसान (रमेश)",
    tabOwner: "उपकरण मालिक (सुरेश)",
    tabAdmin: "ग्राम सहकारी एडमिन",
    tabTech: "तकनीशियन (मोहन)",
    searchTitle: "UC-01: नज़दीकी कृषि उपकरण खोजें",
    myBookingsTitle: "मेरी बुकिंग और सक्रिय किराया"
  }
};

function logEvent(msg, toast = true) {
  const now = new Date().toTimeString().slice(0, 8);
  state.auditLog.unshift({ time: now, msg });
  if (toast) {
    const tc = document.getElementById("toastContainer");
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = `<strong>📩 SMS / System Event</strong><br>${msg}`;
    tc.appendChild(el);
    setTimeout(() => el.remove(), 5000);
  }
}

function openModal(title, html) {
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalBody").innerHTML = html;
  document.getElementById("modalBackdrop").classList.remove("hidden");
}
function closeModal() {
  document.getElementById("modalBackdrop").classList.add("hidden");
}
document.getElementById("modalClose").addEventListener("click", closeModal);

function updateBadges() {
  const avail = state.equipment.filter(e => e.status === "AVAILABLE").length;
  document.getElementById("statFleet").textContent = `${avail} / ${state.equipment.length}`;
  document.getElementById("statBookings").textContent = state.bookings.length;

  const ownerTodo = state.bookings.filter(b => ["PENDING_APPROVAL", "CONFIRMED", "ACTIVE"].includes(b.status)).length;
  const adminTodo = state.kycQueue.filter(u => u.status === "PENDING").length + state.bookings.filter(b => b.status === "DISPUTE_OPEN").length;
  const techTodo = state.tickets.filter(t => t.status !== "RESOLVED").length;

  const setB = (id, n) => {
    const el = document.getElementById(id);
    el.textContent = n;
    el.classList.toggle("hidden", n === 0);
  };
  setB("badge-owner", ownerTodo);
  setB("badge-admin", adminTodo);
  setB("badge-tech", techTodo);
}

function render() {
  document.body.classList.toggle("lite-mode", state.lite);
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const k = el.getAttribute("data-i18n");
    if (i18n[state.lang][k]) el.textContent = i18n[state.lang][k];
  });

  document.querySelectorAll(".role-tab").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.role === state.role);
  });
  ["farmer", "owner", "admin", "tech", "video"].forEach(r => {
    document.getElementById("view-" + r).classList.toggle("hidden", state.role !== r);
  });

  updateBadges();
  renderEquipment();
  renderFarmerBookings();
  renderOwnerBookings();
  renderAdmin();
  renderTech();
  renderAudit();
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

  if (!items.length) {
    grid.innerHTML = `<div class="card"><p class="hint">No equipment found within ${rad} km (UC-01 Alternate Flow A1).</p><button class="btn-secondary" onclick="expandRadius()">Expand Search to 20 km</button></div>`;
    return;
  }

  grid.innerHTML = items.map(e => `
    <div class="card">
      <div class="eq-banner">
        <span class="eq-emoji">${e.icon}</span>
        <div class="eq-price-box">
          <div class="eq-price">₹${e.rate}</div>
          <div class="eq-unit">per hour • Co-op Cap OK</div>
        </div>
      </div>
      <div class="badge-row">
        <span class="badge ${e.status === "AVAILABLE" ? "" : "warn"}">${e.status}</span>
        <span class="badge info">📍 ${e.distance} km</span>
        <span class="badge">⭐ ${e.rating}</span>
      </div>
      <h3>${e.name}</h3>
      <p class="hint">Owner: ${e.owner} • Task: ${e.task} • ₹${e.rate}/hr</p>
      <div class="btn-row">
        <button class="btn-primary" ${e.status !== "AVAILABLE" ? "disabled" : ""} onclick="openBookingModal('${e.id}')">
          ${e.status === "AVAILABLE" ? "Book Slot (₹200 Micro-Deposit)" : "Currently " + e.status}
        </button>
      </div>
    </div>
  `).join("");
}

window.expandRadius = function() {
  document.getElementById("radiusFilter").value = "20";
  renderEquipment();
};

window.openBookingModal = function(eqId) {
  const eq = state.equipment.find(x => x.id === eqId);
  if (!eq || eq.status !== "AVAILABLE") return;
  openModal("UC-03: Book Equipment Slot", `
    <p><strong>${eq.name}</strong> (${eq.owner})</p>
    <label>Duration (Hours):
      <input type="number" id="bkHours" min="1" max="12" value="3" />
    </label>
    <div class="card" style="background:#f8fafc;">
      <p>Hourly Rate: ₹${eq.rate}/hr</p>
      <p>Micro-Deposit (Refundable, NEG-01): <strong>₹200</strong></p>
      <p>Co-op Damage Pool Fee (2%): <strong>Included at settlement</strong></p>
    </div>
    <button class="btn-primary" onclick="confirmBooking('${eq.id}')">Lock Slot &amp; Pay ₹200 UPI Deposit</button>
  `);
};

window.confirmBooking = function(eqId) {
  const eq = state.equipment.find(x => x.id === eqId);
  if (!eq || eq.status !== "AVAILABLE") {
    closeModal();
    return logEvent("Concurrent lock rejected (FR-04): Slot already locked.");
  }
  const hrs = Math.max(1, Number(document.getElementById("bkHours").value || 3));
  const otp = String(Math.floor(1000 + Math.random() * 9000));
  eq.status = "BOOKED";
  const bk = {
    id: "BK-" + (901 + state.bookings.length),
    eqId: eq.id, eqName: eq.name, farmer: "Ramesh (KYC Verified)", owner: eq.owner,
    hours: hrs, rate: eq.rate, status: "PENDING_APPROVAL", otp,
    weatherGrace: false, breakdownFrozen: false, hourMeterStart: null, damageFlag: false
  };
  state.bookings.unshift(bk);
  closeModal();
  logEvent(`FR-04/NFR-03: ${bk.id} slot locked (${hrs}h). ₹200 micro-deposit held. Owner notified (2-hr SLA).`);
  render();
};

function renderFarmerBookings() {
  const el = document.getElementById("farmerBookings");
  el.innerHTML = state.bookings.map(b => `
    <div class="card">
      <div class="badge-row">
        <span class="badge ${b.breakdownFrozen || b.status === "DISPUTE_OPEN" ? "danger" : b.status === "RETURNED" ? "info" : ""}">${b.status}</span>
        ${b.weatherGrace ? `<span class="badge info">🌧️ +4 Hr Weather Grace (FR-09)</span>` : ""}
        ${b.breakdownFrozen ? `<span class="badge danger">⏸️ Billing Timer Frozen (FR-10)</span>` : ""}
      </div>
      <h3>${b.id}: ${b.eqName}</h3>
      <p class="hint">Duration: ${b.hours} hrs × ₹${b.rate}/hr = ₹${b.hours * b.rate} | Handover OTP: <strong>${b.otp}</strong> | Deposit: ₹200</p>
      <div class="btn-row">
        ${["PENDING_APPROVAL", "CONFIRMED"].includes(b.status) ? `<button class="btn-ghost" onclick="cancelBooking('${b.id}')">Cancel Booking (100% Refund)</button>` : ""}
        ${b.status === "ACTIVE" && !b.weatherGrace ? `<button class="btn-secondary" onclick="claimWeather('${b.id}')">🌧️ Claim Weather Delay (FR-09)</button>` : ""}
        ${b.status === "ACTIVE" && !b.breakdownFrozen ? `<button class="btn-danger" onclick="openBreakdownModal('${b.id}')">⚠️ Report Breakdown (UC-06)</button>` : ""}
      </div>
    </div>
  `).join("");
}

window.cancelBooking = function(id) {
  const b = state.bookings.find(x => x.id === id);
  if (!b) return;
  b.status = "CANCELLED";
  const eq = state.equipment.find(e => e.id === b.eqId);
  if (eq) eq.status = "AVAILABLE";
  logEvent(`UC-03 A2: ${b.id} cancelled. ₹200 micro-deposit refunded & slot released.`);
  render();
};

window.claimWeather = function(id) {
  const b = state.bookings.find(x => x.id === id);
  if (!b) return;
  b.weatherGrace = true;
  logEvent(`FR-09 Weather API: Rainfall 8.4 mm/hr (>5 mm/hr) verified. +4 hr penalty-free grace applied to ${b.id}.`);
  render();
};

window.openBreakdownModal = function(id) {
  openModal("UC-06: Report Mid-Field Breakdown", `
    <label>Fault Category:
      <select id="faultType">
        <option>Hydraulic Hose Leak</option>
        <option>Engine Overheating</option>
        <option>PTO Shaft / Clutch Issue</option>
      </select>
    </label>
    <p class="hint">Submitting immediately freezes the billing timer and dispatches Technician Mohan with your GPS pin.</p>
    <button class="btn-danger" onclick="submitBreakdown('${id}')">Freeze Timer &amp; Dispatch Technician</button>
  `);
};

window.submitBreakdown = function(id) {
  const b = state.bookings.find(x => x.id === id);
  if (!b) return;
  const fault = document.getElementById("faultType").value;
  b.breakdownFrozen = true;
  const eq = state.equipment.find(e => e.id === b.eqId);
  if (eq) eq.status = "UNDER_MAINTENANCE";
  const tkId = "TK-" + (101 + state.tickets.length);
  state.tickets.unshift({
    id: tkId, bookingId: b.id, eqId: b.eqId, eqName: b.eqName,
    fault, gps: "28.6692° N, 77.4538° E (Village Rampur)", status: "DISPATCHED"
  });
  closeModal();
  logEvent(`FR-10/UC-06: ${tkId} logged (${fault}). Billing timer FROZEN on ${b.id}; Technician Mohan alerted.`);
  render();
};

function renderOwnerBookings() {
  const el = document.getElementById("ownerBookings");
  el.innerHTML = state.bookings.map(b => `
    <div class="card">
      <div class="badge-row">
        <span class="badge ${b.status === "DISPUTE_OPEN" ? "danger" : ""}">${b.status}</span>
        ${b.hourMeterStart ? `<span class="badge info">Start Meter: ${b.hourMeterStart} hrs</span>` : ""}
      </div>
      <h3>${b.id}: ${b.eqName} — ${b.farmer}</h3>
      <p class="hint">OTP: <strong>${b.otp}</strong> | Est. Payout: ₹${b.hours * b.rate} (24-hr SLA)</p>
      <div class="btn-row">
        ${b.status === "PENDING_APPROVAL" ? `<button class="btn-primary" onclick="acceptBooking('${b.id}')">Accept Booking (FR-05)</button>` : ""}
        ${b.status === "PENDING_APPROVAL" ? `<button class="btn-ghost" onclick="rejectBooking('${b.id}')">Reject (Auto-Refund)</button>` : ""}
        ${b.status === "CONFIRMED" ? `<button class="btn-primary" onclick="openHandoverModal('${b.id}')">Digital Handover Checklist (UC-04)</button>` : ""}
        ${b.status === "ACTIVE" ? `<button class="btn-secondary" onclick="openReturnModal('${b.id}')">Complete Return Inspection (UC-04/05)</button>` : ""}
      </div>
    </div>
  `).join("");
}

window.acceptBooking = function(id) {
  const b = state.bookings.find(x => x.id === id);
  if (b) { b.status = "CONFIRMED"; logEvent(`FR-05: Owner accepted ${b.id}. Handover OTP ${b.otp} sent via SMS.`); render(); }
};
window.rejectBooking = function(id) {
  const b = state.bookings.find(x => x.id === id);
  if (!b) return;
  b.status = "CANCELLED";
  const eq = state.equipment.find(e => e.id === b.eqId);
  if (eq) eq.status = "AVAILABLE";
  logEvent(`UC-03 A1: Owner rejected ${b.id}. ₹200 micro-deposit refunded automatically.`);
  render();
};

window.openHandoverModal = function(id) {
  const b = state.bookings.find(x => x.id === id);
  openModal("UC-04: Digital Handover Checklist", `
    <label>Hour-Meter Reading (hrs): <input type="number" id="hmStart" value="1420" /></label>
    <label>Fuel Level: <select id="fuelStart"><option>Full</option><option>3/4</option><option>1/2</option></select></label>
    <label style="flex-direction:row;align-items:center;gap:8px;"><input type="checkbox" id="photosOk" checked /> 2 Condition Photos Uploaded (FR-06)</label>
    <label>Farmer 4-Digit Handover OTP (Hint: ${b.otp}): <input type="text" id="otpIn" maxlength="4" value="${b.otp}" /></label>
    <button class="btn-primary" onclick="submitHandover('${id}')">Verify OTP &amp; Start Rental</button>
  `);
};

window.submitHandover = function(id) {
  const b = state.bookings.find(x => x.id === id);
  const otp = document.getElementById("otpIn").value.trim();
  const photos = document.getElementById("photosOk").checked;
  if (!photos) return alert("FR-06: 2 condition photos are mandatory.");
  if (otp !== b.otp) return alert("UC-04 E1: Invalid Handover OTP!");
  b.hourMeterStart = document.getElementById("hmStart").value;
  b.status = "ACTIVE";
  closeModal();
  logEvent(`FR-06: ${b.id} Handover verified (Meter ${b.hourMeterStart}h, 2 photos, OTP ${otp}). Rental ACTIVE.`);
  render();
};

window.openReturnModal = function(id) {
  openModal("UC-04 & UC-05: Return Inspection", `
    <label>Final Hour-Meter Reading: <input type="number" id="hmEnd" value="1423" /></label>
    <label style="flex-direction:row;align-items:center;gap:8px;"><input type="checkbox" id="dmgFlag" /> Flag New Equipment Damage (FR-07)</label>
    <button class="btn-primary" onclick="submitReturn('${id}')">Confirm Return &amp; Settle</button>
  `);
};

window.submitReturn = function(id) {
  const b = state.bookings.find(x => x.id === id);
  const dmg = document.getElementById("dmgFlag").checked;
  const eq = state.equipment.find(e => e.id === b.eqId);
  if (dmg) {
    b.status = "DISPUTE_OPEN";
    b.damageFlag = true;
    logEvent(`FR-07: Damage flagged on ${b.id}! ₹200 deposit paused; Dispute sent to Co-op Admin.`);
  } else {
    b.status = "RETURNED";
    if (eq) eq.status = "AVAILABLE";
    logEvent(`FR-08: ${b.id} clean return! ₹200 refunded to Farmer & ₹${b.hours * b.rate} payout queued (24h SLA).`);
  }
  closeModal();
  render();
};

function renderAdmin() {
  document.getElementById("kycQueue").innerHTML = state.kycQueue.map(u => `
    <div class="card">
      <div class="badge-row"><span class="badge ${u.status === "VERIFIED" ? "" : "warn"}">${u.status}</span></div>
      <h4>${u.name} (${u.role})</h4>
      <p class="hint">Docs: ${u.doc}</p>
      ${u.status === "PENDING" ? `<button class="btn-primary" onclick="approveKYC('${u.id}')">Approve KYC (FR-03)</button>` : ""}
    </div>
  `).join("");

  const disputes = state.bookings.filter(b => b.status === "DISPUTE_OPEN");
  document.getElementById("disputeQueue").innerHTML = disputes.length ? disputes.map(b => `
    <div class="card">
      <span class="badge danger">DISPUTE_OPEN</span>
      <h4>${b.id} — ${b.eqName}</h4>
      <p class="hint">Damage flagged at return. Review handover vs. return photos.</p>
      <button class="btn-primary" onclick="resolveDispute('${b.id}')">Resolve &amp; Release Settlement</button>
    </div>
  `).join("") : `<p class="hint">No open damage disputes. (Test by flagging damage during Owner Return Inspection.)</p>`;

  const completed = state.bookings.filter(b => b.status === "RETURNED");
  const rev = completed.reduce((s, b) => s + b.hours * b.rate, 0);
  document.getElementById("adminReport").innerHTML = `
    <div class="report-box"><div class="val">${completed.length}</div><div class="lbl">Completed Rentals</div></div>
    <div class="report-box"><div class="val">₹${rev}</div><div class="lbl">Settled Volume</div></div>
    <div class="report-box"><div class="val">${state.tickets.length}</div><div class="lbl">Breakdown Tickets</div></div>
    <div class="report-box"><div class="val">${state.kycQueue.filter(u => u.status === "VERIFIED").length + 2}</div><div class="lbl">Verified Users</div></div>
  `;
}

window.approveKYC = function(id) {
  const u = state.kycQueue.find(x => x.id === id);
  if (u) { u.status = "VERIFIED"; logEvent(`FR-03: Co-op Admin approved KYC for ${u.name}.`); render(); }
};

window.resolveDispute = function(id) {
  const b = state.bookings.find(x => x.id === id);
  if (!b) return;
  b.status = "RETURNED";
  const eq = state.equipment.find(e => e.id === b.eqId);
  if (eq) eq.status = "AVAILABLE";
  logEvent(`FR-07: Co-op Admin resolved dispute on ${b.id} using photo evidence.`);
  render();
};

function renderTech() {
  const el = document.getElementById("techTickets");
  el.innerHTML = state.tickets.length ? state.tickets.map(t => `
    <div class="card">
      <span class="badge ${t.status === "RESOLVED" ? "" : "danger"}">${t.status}</span>
      <h3>${t.id} — ${t.eqName} (${t.bookingId})</h3>
      <p class="hint">Fault: ${t.fault} | GPS: ${t.gps}</p>
      ${t.status !== "RESOLVED" ? `<button class="btn-primary" onclick="resolveTicket('${t.id}')">Submit Digital Repair Sign-Off</button>` : ""}
    </div>
  `).join("") : `<p class="hint">No active breakdown tickets. Switch to Farmer → Report Breakdown on an ACTIVE rental to test UC-06.</p>`;
}

window.resolveTicket = function(id) {
  const t = state.tickets.find(x => x.id === id);
  if (!t) return;
  t.status = "RESOLVED";
  const b = state.bookings.find(x => x.id === t.bookingId);
  if (b) b.breakdownFrozen = false;
  const eq = state.equipment.find(e => e.id === t.eqId);
  if (eq) eq.status = "AVAILABLE";
  logEvent(`UC-06: Technician Mohan resolved ${t.id}. Machine certified ready.`);
  render();
};

function renderAudit() {
  document.getElementById("auditLog").innerHTML = state.auditLog.slice(0, 12).map(a => `
    <div class="audit-item"><span class="audit-time">[${a.time}]</span>${a.msg}</div>
  `).join("");
}

document.querySelectorAll(".role-tab").forEach(btn => {
  btn.addEventListener("click", () => { state.role = btn.dataset.role; render(); });
});
document.getElementById("langToggle").addEventListener("click", () => {
  state.lang = state.lang === "en" ? "hi" : "en";
  render();
});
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
  res.classList.remove("hidden", "ok", "err");
  if (val >= 468 && val <= 633) {
    res.classList.add("ok");
    res.textContent = `✅ ₹${val}/hr approved within ±15% Co-op Seasonal Band (₹468–₹633).`;
  } else {
    res.classList.add("err");
    res.textContent = `❌ Rejected (FR-11): ₹${val}/hr violates the ±15% Co-op Seasonal Band (₹468–₹633).`;
  }
});

render();
