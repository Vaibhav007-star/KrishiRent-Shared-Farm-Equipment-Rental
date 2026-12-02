# Software Requirements Specification (SRS)
## KrishiRent – Shared Farm Equipment & Tractor Rental System

**Prepared in accordance with IEEE Std 830 / ISO/IEC/IEEE 29148**

- **Version:** 1.0
- **Date:** December 2, 2026
- **Course:** BDA402-6N – Software Engineering and Testing
- **Institution:** CHRIST (Deemed to be University), Delhi NCR
- **Faculty:** Dr. Kuljeet Singh
- **Prepared By:**
  - Kunal (24215215)
  - Samarth Chaudhary (24215221)
  - Vaibhav (24215227)
  - Divyansh (24215229)

---

## 1. Introduction

### 1.1 Purpose
This Software Requirements Specification (SRS) defines the complete functional and non-functional requirements for **KrishiRent**, a Shared Farm Equipment & Tractor Rental System. It serves as the authoritative contract between stakeholders (farmers, equipment owners, village co-operatives, maintenance technicians) and the development/testing team.

### 1.2 Scope
KrishiRent enables small and marginal farmers to discover, book, inspect, and pay for tractors and agricultural implements owned by local farmers or Custom Hiring Centres (CHCs). The system encompasses:
- Co-op-moderated KYC verification and seasonal price-band governance.
- Location- and crop-task-based equipment discovery with atomic slot locking.
- OTP- and photo-verified digital handover/return checklists.
- Micro-deposit (₹200) escrow, UPI settlement, and Weather-API-verified rain grace periods.
- Mid-field breakdown reporting with automatic billing freeze and technician dispatch.
- SMS/low-bandwidth fallback notifications for rural connectivity.

### 1.3 Definitions, Acronyms, and Abbreviations
- **CHC:** Custom Hiring Centre (village-level agricultural machinery hub).
- **KYC:** Know Your Customer (Aadhaar / Farmer ID verification).
- **OTP:** One-Time Password used to authorize physical handover and return.
- **QFD:** Quality Function Deployment.
- **RTM:** Requirements Traceability Matrix.
- **SLA:** Service Level Agreement.
- **UPI:** Unified Payments Interface.

### 1.4 References
1. IEEE Std 830-1998, *IEEE Recommended Practice for Software Requirements Specifications*.
2. ISO/IEC/IEEE 29148:2018, *Systems and software engineering — Life cycle processes — Requirements engineering*.
3. KrishiRent Elicitation, QFD, Negotiation & Validation Notes (`01-elicitation/`).
4. KrishiRent UML Use-Case Diagram & Descriptions (`03-use-cases/`).

### 1.5 Overview
Section 2 describes the overall product context, user classes, and operating constraints. Section 3 specifies external interfaces, testable functional requirements (`FR-01` to `FR-12`), quantitative non-functional requirements (`NFR-01` to `NFR-07`), and logical data entities. Section 4 summarizes requirements traceability.

---

## 2. Overall Description

### 2.1 Product Perspective
KrishiRent is a standalone, cloud-hosted, mobile-first web platform integrating with external **UPI Payment Gateways**, a **Weather Data Service**, and an **SMS Gateway** to bridge rural machinery supply and demand.

### 2.2 Product Functions
1. Equipment catalog search and radius/task filtering (`UC-01`).
2. User KYC verification and seasonal price-band management (`UC-02`).
3. Real-time slot locking, booking confirmation, and cancellation (`UC-03`).
4. Digital handover and return inspection checklists (`UC-04`).
5. Micro-deposit escrow, Weather-API grace period evaluation, and 24-hour payout settlement (`UC-05`).
6. Breakdown ticket logging, billing freeze, and technician dispatch (`UC-06`).

### 2.3 User Classes and Characteristics
| User Class | Technical Proficiency | Key Characteristics & Needs |
|---|---|---|
| **Farmer (Renter)** | Low to Moderate | Uses budget Android smartphones on intermittent 2G/3G/4G; prefers regional language, icons, and SMS alerts. |
| **Equipment Owner / CHC** | Moderate | Manages 1–15 machines; prioritizes verified renters, damage protection, and timely payouts. |
| **Village Co-op Admin** | Moderate to High | Manages regional compliance, KYC approvals, price caps, and dispute resolution via web dashboard. |
| **Maintenance Technician** | Low to Moderate | Operates in the field; needs concise fault details, machine ID, and village GPS pin. |

### 2.4 Operating Environment
- **Client:** Mobile-first responsive web application (Chrome/Android WebView) + SMS fallback.
- **Server:** RESTful backend with relational database supporting ACID transactions for slot locking and payments.
- **External Dependencies:** UPI Payment Gateway API, Weather Data REST API, SMS Gateway.

### 2.5 Design and Implementation Constraints
- **Rural Bandwidth Constraint:** Core search and booking screens must function cleanly on 2G/3G connections (< 500 KB initial payload in Lite View).
- **Financial & Regulatory Constraint:** All bookings must enforce Co-op-approved seasonal price bands (±15% of base rate) and KYC verification prior to transaction.
- **Micro-Deposit Constraint:** Upfront deposit is capped at ₹200 per booking, supplemented by a 2% Co-op Damage Pool fee.

### 2.6 Assumptions and Dependencies
- Farmers and owners possess valid mobile numbers and Aadhaar/Farmer ID for Co-op KYC.
- Weather Data Service provides village/pin-code level hourly rainfall data with ≥ 99% availability.

---

## 3. Specific Requirements

### 3.1 External Interface Requirements
- **User Interfaces:** Icon-assisted, multilingual UI (English and Hindi) with a "Lite View" toggle for low bandwidth.
- **Hardware Interfaces:** Smartphone camera (for handover/return condition photos) and GPS (for village radius search and breakdown pin).
- **Software / API Interfaces:**
  - *Payment & UPI Gateway:* Idempotent REST API for ₹200 micro-deposit hold, final settlement, refund, and 24-hour owner payout.
  - *Weather Data Service:* REST API queried by `(latitude, longitude, timestamp)` to verify rainfall > 5 mm/hr for grace-period claims.
  - *SMS Gateway:* Outbound/inbound SMS for booking confirmations, 4-digit Handover/Return OTPs, and breakdown alerts.

### 3.2 Functional Requirements

| ID | Requirement Statement | Priority | Testable Acceptance Criterion |
|---|---|---|---|
| **FR-01** | **Equipment Search & Filtering:** The system shall allow farmers to search available equipment by village/GPS radius (5–30 km), implement type, date/time slot, and hourly/acre rate. | High | Given valid filters, matching available listings are returned within 2 seconds; unavailable/maintenance machines are excluded. |
| **FR-02** | **Lite View Mode:** The system shall provide a low-bandwidth "Lite View" that renders text-only equipment listings without high-resolution images. | Medium | Enabling Lite View reduces page payload below 500 KB and renders search results on simulated 2G. |
| **FR-03** | **KYC Verification:** The system shall require Village Co-op Admin approval of Aadhaar/Farmer ID and equipment ownership proof before permitting bookings or listings. | High | Unverified users attempting to book or publish equipment receive a `KYC_PENDING` block and cannot proceed. |
| **FR-04** | **Atomic Slot Locking:** The system shall acquire a 10-minute temporary lock during checkout and permanently lock the slot upon `CONFIRMED` status to prevent double-booking. | High | When two concurrent requests target the same slot, exactly one succeeds and the second receives a conflict error. |
| **FR-05** | **Owner Approval Timeout:** The system shall notify the Equipment Owner upon booking and automatically cancel/refund if the owner does not respond within 2 hours. | High | If no owner action occurs within 120 minutes, status transitions to `EXPIRED` and ₹200 refund is initiated automatically. |
| **FR-06** | **Digital Handover Checklist:** At handover, the Owner shall upload 2 condition photos, hour-meter reading, and fuel level, and validate the Farmer's 4-digit Handover OTP to start billing. | High | Booking cannot transition from `CONFIRMED` to `ACTIVE` without photos, meter reading, and valid OTP. |
| **FR-07** | **Digital Return & Dispute Flag:** At return, the Owner shall log return photos and final hour-meter reading with Return OTP, with an option to flag new damage for Co-op Admin review. | High | Flagging damage pauses micro-deposit release and creates a `DISPUTE_OPEN` ticket visible to Co-op Admin. |
| **FR-08** | **Micro-Deposit & Settlement:** The system shall collect a ₹200 refundable micro-deposit at booking, compute final charges (including 2% damage pool fee), refund the deposit on clean return, and trigger Owner payout within 24 hours. | High | On clean `RETURNED` status, ₹200 refund and payout instruction are queued immediately with idempotent transaction IDs. |
| **FR-09** | **Weather-API Grace Period:** When a Farmer claims a weather delay, the system shall query the Weather Data Service; if rainfall > 5 mm/hr is confirmed for the slot location/time, a 4-hour penalty-free grace window shall be applied. | Medium | Mocked/live rainfall > 5 mm/hr waives late fees up to 4 hours; rainfall ≤ 5 mm/hr applies standard late fees. |
| **FR-10** | **Breakdown & Billing Freeze:** The system shall allow an active Farmer to submit a breakdown ticket, immediately freezing the billing timer and alerting the Owner and nearest Technician. | High | Final invoice excludes all minutes between `breakdown_timestamp` and `repair_resumed_timestamp` (or closure). |
| **FR-11** | **Seasonal Price-Band Governance:** The system shall allow Co-op Admin to define ±15% seasonal rate bands per equipment category and reject owner listings outside the band. | Medium | Attempting to save a rate outside `[0.85 * base, 1.15 * base]` fails validation with an informative message. |
| **FR-12** | **Utilization & Maintenance Reports:** The system shall generate monthly utilization, revenue, and breakdown history reports for Owners and Co-op Admins. | Low | Admin/Owner can export a summary table of completed bookings, total hours, and breakdown counts by date range. |

### 3.3 Non-Functional Requirements

| ID | Category | Requirement & Measurable Target |
|---|---|---|
| **NFR-01** | **Performance** | Search queries (`FR-01`) shall return results in **≤ 2.0 seconds** for 95% of requests under 500 concurrent users. |
| **NFR-02** | **Availability** | Platform uptime shall be **≥ 99.5%** during peak Kharif and Rabi sowing/harvesting months. |
| **NFR-03** | **Offline / SMS Resilience** | Critical state transitions (Booking Confirmed, Handover OTP, Breakdown Logged) shall dispatch SMS alerts within **30 seconds**, even if the user's app session drops. |
| **NFR-04** | **Security & Privacy** | All API traffic shall use **TLS 1.3**; Aadhaar/KYC documents shall be encrypted at rest (**AES-256**) and accessible only to authorized Co-op Admins. |
| **NFR-05** | **Reliability (Idempotency)** | Payment and refund webhooks shall be **100% idempotent**, ensuring zero duplicate charges or double payouts on network retries. |
| **NFR-06** | **Usability** | A first-time farmer shall be able to complete an equipment search and booking request in **≤ 4 steps** with regional language (Hindi/English) support. |
| **NFR-07** | **Auditability** | All KYC approvals, price-band edits, OTP handovers, and dispute resolutions shall be recorded in an immutable audit log with user ID and UTC timestamp. |

### 3.4 Logical Data Model (Key Entities)
1. **User:** `user_id`, `name`, `phone`, `role (FARMER | OWNER | ADMIN | TECHNICIAN)`, `village`, `kyc_status`, `kyc_doc_hash`
2. **Equipment:** `equipment_id`, `owner_id`, `category`, `model`, `hourly_rate`, `village_lat_lon`, `status (AVAILABLE | BOOKED | UNDER_MAINTENANCE)`
3. **Booking:** `booking_id`, `farmer_id`, `equipment_id`, `start_time`, `end_time`, `status`, `handover_otp`, `return_otp`, `frozen_minutes`
4. **InspectionChecklist:** `checklist_id`, `booking_id`, `stage (HANDOVER | RETURN)`, `photo_urls`, `hour_meter`, `fuel_level`, `damage_flag`
5. **PaymentTransaction:** `txn_id`, `booking_id`, `type (MICRO_DEPOSIT | SETTLEMENT | REFUND | PAYOUT)`, `amount`, `status`, `idempotency_key`
6. **BreakdownTicket:** `ticket_id`, `booking_id`, `technician_id`, `fault_type`, `gps_pin`, `reported_at`, `resolved_at`

---

## 4. Verification & Traceability

Every functional and non-functional requirement in Section 3 maps directly to our Use Cases (`UC-01` through `UC-06`) and Elicitation Notes (`ER-01` through `ER-12`) as documented in the Requirements Traceability Matrix in `01-elicitation/02-qfd-negotiation-and-validation.md`.
