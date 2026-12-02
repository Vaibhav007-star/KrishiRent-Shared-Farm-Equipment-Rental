# KrishiRent – Detailed Use-Case Descriptions

**Project:** KrishiRent – Shared Farm Equipment & Tractor Rental System  
**Course:** BDA402-6N – Software Engineering and Testing  
**Note:** Includes **6 full Use-Case Descriptions** (exceeding the minimum 5 required), complete with Preconditions, Postconditions, Main Flows, Alternate Flows, and Exception Flows.

---

## UC-01: Search & Filter Available Equipment
- **Use Case ID:** UC-01
- **Primary Actor:** Farmer (Renter)
- **Secondary Actors:** None
- **Description:** Allows a farmer to search for available tractors and agricultural implements within a specified village radius, filtered by crop task, date/time slot, and hourly/acre rate.
- **Preconditions:**
  1. Farmer has access to the KrishiRent web/mobile interface.
  2. Equipment catalog contains active, Co-op-verified listings.
- **Postconditions (Success):** Matching available equipment listings are displayed sorted by distance and price.
- **Main Success Flow:**
  1. Farmer selects preferred language (e.g., Hindi/English) and opens the **Find Equipment** screen.
  2. Farmer enters/selects village location (or GPS pin), search radius (e.g., 10 km), equipment type/task (e.g., Tractor + Rotavator), and desired date/time slot.
  3. System queries active listings that are not locked or under maintenance for the requested slot.
  4. System displays matching equipment cards showing hourly/acre rate, owner rating, distance, and verified badge.
  5. Farmer selects an equipment listing to view full specifications and availability calendar.
- **Alternate Flows:**
  - **A1 (No Exact Match in Radius):** If no equipment is available within the selected radius, the system suggests expanding the radius to 20 km or displays the next earliest available slot.
  - **A2 (Low-Bandwidth Mode):** Farmer toggles "Lite View," and the system loads text-only listings without high-resolution images.
- **Exception Flows:**
  - **E1 (Location Service Unavailable):** System prompts Farmer to manually select District and Village from a dropdown list.
- **Related Requirements:** FR-01, FR-02, NFR-01, NFR-06

---

## UC-02: Verify KYC & Manage Price Bands
- **Use Case ID:** UC-02
- **Primary Actor:** Village Co-op Admin
- **Secondary Actors:** Farmer (Renter), Equipment Owner / CHC Operator
- **Description:** Enables the Village Co-op Admin to verify user identities (KYC) and equipment ownership documents, as well as configure seasonal price caps to prevent peak-season exploitation.
- **Preconditions:**
  1. Co-op Admin is authenticated with admin privileges.
  2. Farmer or Equipment Owner has submitted registration and KYC documents (Aadhaar/Farmer ID, RC/Ownership proof).
- **Postconditions (Success):** User account/equipment is marked `VERIFIED` and permitted to transact within approved seasonal price bands.
- **Main Success Flow:**
  1. Co-op Admin opens the **Verification Queue** on the Admin Dashboard.
  2. Admin reviews pending Farmer/Owner KYC details and uploaded equipment ownership proof.
  3. Admin verifies authenticity and clicks **Approve KYC**.
  4. System updates user status to `VERIFIED` and sends an SMS confirmation to the user.
  5. Admin navigates to **Seasonal Price Bands** and sets/updates the allowed ±15% rate range per equipment category for the current season.
- **Alternate Flows:**
  - **A1 (Incomplete Documents):** Admin selects **Request Re-upload**, specifies the missing document, and notifies the user via SMS.
- **Exception Flows:**
  - **E1 (Fraudulent/Mismatched Document):** Admin marks the application `REJECTED`, logs the reason in the audit trail, and blocks the phone/Aadhaar number from re-registering without Co-op review.
- **Related Requirements:** FR-03, FR-11, NFR-04

---

## UC-03: Book Equipment Slot
- **Use Case ID:** UC-03
- **Primary Actor:** Farmer (Renter)
- **Secondary Actors:** Equipment Owner / CHC Operator, Payment & UPI Gateway
- **Includes:** UC-02 (KYC Verification check), UC-05 (Micro-Deposit Payment)
- **Description:** Allows a verified farmer to reserve an available equipment slot, pay the ₹200 micro-deposit, and receive a confirmed booking receipt from the owner.
- **Preconditions:**
  1. Farmer is logged in and KYC status is `VERIFIED`.
  2. Selected equipment slot is currently `AVAILABLE`.
- **Postconditions (Success):** Slot is locked (`CONFIRMED`), ₹200 micro-deposit is held in escrow, and SMS/app confirmation with Handover OTP is sent to both parties.
- **Main Success Flow:**
  1. Farmer selects an equipment listing and chooses the start date, duration (hours/acres), and delivery/pickup option.
  2. System checks availability, acquires a 10-minute temporary slot lock, and displays total estimated cost (within Co-op price band) + ₹200 refundable micro-deposit.
  3. Farmer confirms booking and completes ₹200 micro-deposit via UPI/Payment Gateway (`UC-05`).
  4. System marks booking as `PENDING_APPROVAL` and notifies the Equipment Owner via app + SMS.
  5. Equipment Owner reviews and clicks **Accept Booking** within 2 hours.
  6. System transitions booking to `CONFIRMED`, generates a 4-digit Handover OTP, and sends confirmation to both Farmer and Owner.
- **Alternate Flows:**
  - **A1 (Owner Rejects or 2-Hour Timeout):** System automatically releases the slot lock, triggers an instant ₹200 refund to the Farmer, and suggests 2 nearby alternative machines.
  - **A2 (Farmer Cancels > 12 Hours Before Slot):** System cancels the booking and refunds 100% of the micro-deposit.
- **Exception Flows:**
  - **E1 (Concurrent Booking Race Condition):** If another farmer locks the slot milliseconds earlier, system aborts lock acquisition and displays "Slot just booked; please select another time."
  - **E2 (UPI Payment Failure):** Temporary lock expires after 10 minutes and slot returns to `AVAILABLE`.
- **Related Requirements:** FR-04, FR-05, NFR-02, NFR-03

---

## UC-04: Handover & Return Inspection
- **Use Case ID:** UC-04
- **Primary Actor:** Equipment Owner / CHC Operator
- **Secondary Actors:** Farmer (Renter)
- **Extended By:** UC-06 (Report Breakdown & Dispatch Technician)
- **Description:** Standardizes equipment handover and return using OTP verification, timestamped condition photos, and hour-meter/fuel readings to eliminate damage disputes.
- **Preconditions:**
  1. Booking status is `CONFIRMED`.
  2. Farmer and Equipment Owner (or CHC representative) are physically present at handover/return.
- **Postconditions (Success):**
  - At Handover: Booking transitions to `ACTIVE` and billing timer starts.
  - At Return: Booking transitions to `RETURNED`, condition is logged, and final settlement (`UC-05`) is triggered.
- **Main Success Flow (Handover & Return):**
  1. At scheduled start time, Owner opens the booking and taps **Start Handover**.
  2. Owner captures 3 checklist items: (a) 2 condition photos, (b) current hour-meter reading, and (c) fuel level.
  3. Farmer verifies the checklist on their screen/SMS and shares the 4-digit **Handover OTP**.
  4. Owner enters OTP; system validates it, marks booking `ACTIVE`, and starts the usage timer.
  5. Upon completion of work, Owner taps **Complete Return**, captures return photos and final hour-meter reading, and enters the Farmer's **Return OTP**.
  6. System marks booking `RETURNED` and triggers final billing calculation (`UC-05`).
- **Alternate Flows:**
  - **A1 (Minor Pre-existing Wear Noted):** Owner tags pre-existing scratches/wear in handover notes so Farmer is not charged for them at return.
  - **A2 (Damage Reported at Return):** If new damage is detected, Owner flags **Damage Dispute** and attaches return photos; Co-op Admin is notified and deposit release is paused pending review.
- **Exception Flows:**
  - **E1 (Invalid OTP Entered 3 Times):** Handover is temporarily locked for 15 minutes and an alert is sent to the Farmer's registered phone.
- **Related Requirements:** FR-06, FR-07

---

## UC-05: Process Payment & Micro-Deposit (with Weather Grace)
- **Use Case ID:** UC-05
- **Primary Actor:** Payment & UPI Gateway (External) / System
- **Secondary Actors:** Farmer (Renter), Equipment Owner, Weather Data Service (External)
- **Extends:** Applies `Apply Weather-API Grace Period` when rain/storm conditions are verified.
- **Description:** Calculates final rental charges, applies Weather API grace rules if applicable, settles the Farmer's balance, refunds the ₹200 micro-deposit, and releases the Owner's payout within 24 hours.
- **Preconditions:**
  1. Booking is `RETURNED` (or `CANCELLED` with refund eligibility).
  2. Payment Gateway API is reachable.
- **Postconditions (Success):** Final invoice is generated, micro-deposit is refunded, and Owner receives payout minus platform/Co-op damage-pool fee (2%).
- **Main Success Flow:**
  1. System computes total usage duration (excluding any frozen breakdown time) × approved rate.
  2. System checks if return exceeded the scheduled end time.
  3. If on time, system deducts any pending balance via UPI, refunds the ₹200 micro-deposit to the Farmer, and queues Owner payout (24-hour SLA).
  4. System generates digital GST/Co-op invoice and sends SMS receipts to both parties.
- **Alternate Flows:**
  - **A1 (Weather-API Grace Period Extension):** If return is delayed due to rain, Farmer taps **Claim Weather Delay**. System queries **Weather Data Service** for the village coordinates; if rainfall > 5 mm/hr is confirmed during the slot, system grants a **4-hour penalty-free grace window** and waives late fees.
  - **A2 (Standard Late Return):** If Weather API shows no adverse weather and return is > 30 minutes late, standard hourly late fee is added to the invoice.
- **Exception Flows:**
  - **E1 (Payment Gateway Timeout):** System queues transaction for automatic idempotent retry every 5 minutes and notifies Farmer/Owner of `SETTLEMENT_PENDING`.
- **Related Requirements:** FR-08, FR-09, NFR-02, NFR-05

---

## UC-06: Report Breakdown & Dispatch Technician
- **Use Case ID:** UC-06
- **Primary Actor:** Farmer (Renter)
- **Secondary Actors:** Equipment Owner, Maintenance Technician
- **Extends:** UC-04 (Handover & Return Inspection during `ACTIVE` rental)
- **Description:** Allows a farmer to report a mid-field mechanical breakdown, immediately freezing the billing timer and dispatching the nearest Maintenance Technician.
- **Preconditions:**
  1. Booking status is `ACTIVE`.
- **Postconditions (Success):** Billing timer is frozen at breakdown timestamp, equipment status is set to `UNDER_MAINTENANCE`, and Technician is assigned.
- **Main Success Flow:**
  1. Farmer taps **Report Breakdown** on the active booking screen (or sends breakdown SMS code).
  2. Farmer selects fault category (e.g., Engine, Hydraulic, Tire/PTO) and optionally attaches a photo; system captures GPS/village location.
  3. System immediately **freezes the billing timer**, logs the timestamp, and marks the machine `UNDER_MAINTENANCE`.
  4. System sends an urgent alert with machine model, fault, and location to the Equipment Owner and nearest **Maintenance Technician**.
  5. Technician accepts the ticket, repairs the equipment on-site, and submits a digital **Repair Sign-off** (or recommends replacement).
  6. If repaired, Farmer/Owner can resume the remaining slot or close the booking billed only for active working hours.
- **Alternate Flows:**
  - **A1 (Unrepairable On-Site):** Technician marks machine `UNUSABLE`; system closes the booking at the frozen timestamp, refunds unused deposit/balance, and offers the Farmer a priority replacement machine nearby.
- **Exception Flows:**
  - **E1 (No Network in Field):** Farmer calls/SMS the Co-op helpline; Co-op Admin logs the breakdown ticket on Farmer's behalf, freezing the timer retroactively from call timestamp.
- **Related Requirements:** FR-10, FR-12
