# KrishiRent – Quality Function Deployment (QFD), Negotiation & Validation

**Project:** KrishiRent – Shared Farm Equipment & Tractor Rental System  
**Course:** BDA402-6N – Software Engineering and Testing  

---

## 1. Quality Function Deployment (QFD)

### 1.1 Requirement Classification (Kano / QFD Categories)
| Category | Description | KrishiRent Requirements |
|---|---|---|
| **Normal Requirements** | Explicitly requested by stakeholders; satisfaction increases linearly with quality. | Equipment search & filtering, slot booking, digital payment, booking history, maintenance logging. |
| **Expected Requirements** | Implicitly assumed; absence causes severe dissatisfaction. | No double-booking, accurate billing, secure KYC/authentication, basic data privacy, reliable uptime during sowing/harvest. |
| **Exciting Requirements** | Innovative features that delight users beyond expectations. | Weather-API automatic rain grace period, SMS/offline fallback for low-network fields, photo-based digital handover checklist, billing timer freeze on breakdown. |

### 1.2 QFD Prioritization Matrix (Customer Needs vs. Technical Capabilities)
*(Scale: 9 = Strong Relationship, 3 = Moderate, 1 = Weak)*

| Customer Requirement (What) | Weight (1–5) | Slot Locking Engine | Digital Checklist & Photo Log | UPI + Escrow Payout | Weather API Grace Rule | SMS / Offline Gateway | Co-op Price Cap Rule |
|---|---|---|---|---|---|---|---|
| No double-booking / guaranteed slot | 5 | **9** | 1 | 3 | 1 | 3 | 1 |
| Fair, affordable pricing & low deposit | 5 | 1 | 3 | **9** | 3 | 1 | **9** |
| Protection against damage disputes | 4 | 1 | **9** | **9** | 1 | 1 | 3 |
| Works in low-network rural fields | 4 | 3 | 3 | 1 | 1 | **9** | 1 |
| Fair handling of rain / breakdowns | 4 | 3 | 3 | 3 | **9** | 3 | 1 |
| **Technical Importance Score** | — | **78** | **84** | **114** | **68** | **70** | **66** |
| **Priority Rank** | — | **3** | **2** | **1** | **5** | **4** | **6** |

> **QFD Insight:** The highest technical priority is **UPI + Escrow Payout (114)** followed by **Digital Checklist & Photo Log (84)** and **Slot Locking Engine (78)**, directly addressing trust and financial fairness between farmers and owners.

---

## 2. Requirements Negotiation & Conflict Resolution

During elicitation, four major conflicts emerged between stakeholders. Each was negotiated and resolved with explicit rationale:

| Conflict ID | Conflicting Parties | Conflict Description | Negotiated Resolution & Rationale |
|---|---|---|---|
| **NEG-01** | **Farmer (SH-01)** vs. **Equipment Owner (SH-02)** | Owners demanded a **30% upfront security deposit** (₹3,000–₹5,000) to cover potential damage; small farmers stated this makes rentals unaffordable. | **Resolution:** Replace large cash deposits with **Co-op KYC verification + a flat ₹200 micro-deposit** paired with a **mandatory photo-based Handover/Return Checklist** and a small per-booking Co-op Damage Pool fee (2%).<br>**Rationale:** Protects owners with verifiable evidence and pooled coverage while keeping entry cost low for marginal farmers. |
| **NEG-02** | **Equipment Owner (SH-02)** vs. **Farmer (SH-01)** | Owners wanted **strict hourly late-return penalties**; farmers argued sudden rain or field mud makes returning on time impossible and unfair to penalize. | **Resolution:** Integrate **Weather Data Service (SH-06)**. If rainfall > threshold is recorded in the village pin during the slot, the system grants an automatic **4-hour penalty-free grace/reschedule window**; otherwise, standard late fees apply.<br>**Rationale:** Objective third-party weather data prevents false claims while protecting farmers from natural delays. |
| **NEG-03** | **Co-op Admin (SH-03)** vs. **Farmer (SH-01)** | Admin initially preferred a **smartphone-only real-time web app**; farmers reported poor 4G connectivity in fields and low smartphone literacy. | **Resolution:** Build a **mobile-first responsive UI with icon/regional-language support + automated SMS alerts** for booking confirmation, OTP handover, and return reminders.<br>**Rationale:** Keeps core management online while ensuring critical field workflows succeed without continuous internet. |
| **NEG-04** | **Equipment Owner (SH-02)** vs. **Co-op Admin (SH-03)** | Owners wanted **unrestricted dynamic surge pricing** during peak sowing weeks; Co-op Admin insisted on **fixed low rates**. | **Resolution:** Implement **Co-op-approved seasonal price bands** (e.g., ±15% around base regional rate) where owners can adjust rates within the band.<br>**Rationale:** Gives owners market flexibility during peak demand while preventing price gouging of small farmers. |

---

## 3. Requirements Validation

### 3.1 Validation Techniques Applied
1. **Requirements Review & Walkthrough:** All 4 team members reviewed every functional and non-functional requirement against the IEEE 830 quality criteria.
2. **Prototyping / Scenario Walkthrough:** Walked through 6 end-to-end use-case scenarios (from booking to breakdown handling) to verify no dead-end states exist.
3. **Traceability & Testability Audit:** Confirmed every requirement has a measurable acceptance criterion (e.g., response time < 3s, 4-hour grace period, 24-hour payout SLA).

### 3.2 Validation Checklist Results
| Quality Criterion | Status | Evidence / Verification |
|---|---|---|
| **Completeness** | Pass | All 6 stakeholder groups and all lifecycle stages (onboarding, search, booking, handover, breakdown, payment) are covered. |
| **Consistency** | Pass | Conflicts NEG-01 through NEG-04 resolved; no contradictory rules remain in SRS. |
| **Unambiguity** | Pass | Quantitative thresholds specified (e.g., 2-hr approval timeout, 4-hr weather grace, ₹200 micro-deposit, 99.5% uptime). |
| **Verifiability / Testability** | Pass | Every FR and NFR maps to a concrete pass/fail test condition. |
| **Traceability** | Pass | Full RTM maps Elicitation (`ER-*`) → SRS (`FR-*`/`NFR-*`) → Use Cases (`UC-*`). |

### 3.3 Requirements Traceability Matrix (RTM)
| Elicitation ID | SRS Requirement IDs | Use Case ID | Validation / Test Focus |
|---|---|---|---|
| ER-01 | FR-01, FR-02 | UC-01: Search & Filter Equipment | Verify radius, crop-task, and availability filtering returns accurate results in < 2s. |
| ER-02, ER-11 | FR-03, FR-11 | UC-02: Register & Verify KYC / Equipment | Verify unverified users cannot book or list; Co-op price band enforced. |
| ER-03, ER-04, ER-09 | FR-04, FR-05, NFR-03 | UC-03: Book Equipment Slot | Verify atomic slot locking prevents double-booking; SMS confirmation sent. |
| ER-05 | FR-06, FR-07 | UC-04: Handover & Return Inspection | Verify OTP + photo + meter reading required before status transitions to `ACTIVE`/`RETURNED`. |
| ER-06, ER-07 | FR-08, FR-09 | UC-05: Process Payment & Weather Grace | Verify ₹200 micro-deposit, Weather API grace rule, and 24-hr payout settlement. |
| ER-08, ER-12 | FR-10, FR-12 | UC-06: Report Breakdown & Dispatch Maintenance | Verify billing timer freezes immediately on breakdown ticket and notifies Technician. |
