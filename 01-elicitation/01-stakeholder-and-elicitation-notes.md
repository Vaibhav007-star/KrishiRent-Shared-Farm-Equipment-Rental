# KrishiRent – Stakeholder Identification & Elicitation Notes

**Project:** KrishiRent – Shared Farm Equipment & Tractor Rental System  
**Course:** BDA402-6N – Software Engineering and Testing  
**Institution:** CHRIST (Deemed to be University), Delhi NCR  
**Faculty:** Dr. Kuljeet Singh  
**Team Members:**
- Kunal (24215215)
- Samarth Chaudhary (24215221)
- Vaibhav (24215227)
- Divyansh (24215229)

---

## 1. Establishing the Groundwork

### 1.1 Problem Statement
Small and marginal farmers (owning < 2 hectares) often cannot afford capital-intensive agricultural machinery such as tractors, rotavators, seed drills, laser land levelers, and combine harvesters. Consequently, they rely on informal local rentals that suffer from:
- Unpredictable pricing and last-minute cancellations during peak sowing/harvesting windows.
- Idle machinery sitting unused with large farmers or Custom Hiring Centres (CHCs) in neighboring villages.
- Lack of standardized handover/return condition checks, leading to damage and deposit disputes.
- No structured mechanism to handle weather delays or mid-field mechanical breakdowns.

### 1.2 Proposed Solution
**KrishiRent** is a shared agricultural equipment rental platform that connects verified farmers (renters) with local equipment owners and village Custom Hiring Centres (CHCs), supported by a Co-operative Administrator, Maintenance Technicians, digital condition checklists, and weather-aware scheduling.

---

## 2. Stakeholder Identification & Viewpoints

| ID | Stakeholder | Category | Role / Interest | Key Viewpoint & Priorities |
|---|---|---|---|---|
| **SH-01** | **Farmer (Renter)** | Primary | Searches, books, and uses farm machinery for land prep, sowing, or harvesting. | Wants affordable, transparent hourly/acre rates, regional language support, low upfront deposit, offline/SMS booking fallback, and fair weather-delay protection. |
| **SH-02** | **Equipment Owner / CHC Operator** | Primary | Lists tractors/implements, sets availability, approves bookings, and earns rental income. | Wants guaranteed payment, verified renters, protection against equipment misuse/damage, clear return schedules, and automated maintenance reminders. |
| **SH-03** | **Village Co-operative Admin** | Secondary | Verifies users/equipment, moderates price caps, resolves disputes, and monitors regional utilization. | Wants fraud prevention, fair seasonal pricing compliance, audit logs, and district-level utilization reports. |
| **SH-04** | **Maintenance Technician** | Secondary | Responds to breakdown tickets, logs repairs, and certifies equipment readiness. | Wants instant breakdown alerts with GPS/village location, equipment model details, and digital repair sign-off. |
| **SH-05** | **Payment & UPI Gateway** | External System | Processes rental payments, micro-deposits, and refunds. | Requires secure API integration, idempotent transactions, and automated settlement/refund triggers. |
| **SH-06** | **Weather Data Service** | External System | Provides hyperlocal rainfall/storm alerts for booking rescheduling. | Requires reliable REST API polling/webhooks to validate weather-grace claims. |

---

## 3. Elicitation Session Documentation

### 3.1 Session Metadata
- **Technique Used:** Collaborative Requirements Gathering (FAST-style workshop) + Semi-Structured Interviews
- **Participants Represented:** 3 Smallholder Farmers, 2 Tractor/CHC Owners, 1 Village Co-op Coordinator, 1 Local Mechanic
- **Facilitators:** Team KrishiRent (Kunal, Samarth Chaudhary, Vaibhav, Divyansh)

### 3.2 Key Interview Findings & Transcript Highlights

1. **Farmer Perspective (Renter):**
   - *"During peak sowing week, a tractor owner promises me a slot verbally, then gives it to someone paying ₹200/hour more. I need a confirmed booking receipt."*
   - *"In our village, 4G drops frequently in the fields. If the app doesn't load, I should still get booking confirmation and status via SMS."*
   - *"I can't lock ₹5,000 as a security deposit just to rent a rotavator for 3 hours."*

2. **Equipment Owner / CHC Perspective:**
   - *"Renters sometimes return the tractor with a broken PTO shaft or low hydraulic oil and claim it was already like that."*
   - *"If someone keeps my tractor 4 hours late, I lose my next customer's slot."*
   - *"Payments shouldn't get stuck for weeks; once the equipment is returned safely, my payout should be released within 24 hours."*

3. **Co-op Coordinator Perspective:**
   - *"Both sides need KYC verification (Aadhaar/Farmer ID) before transacting, and there must be a cap on peak-season pricing so small farmers aren't exploited."*

4. **Maintenance Technician Perspective:**
   - *"When a tractor breaks down mid-field, I need the exact machine ID, fault description, and location pin so I bring the right spare parts."*

---

## 4. Raw Elicited Requirements Summary

| Elicitation ID | Requirement Summary | Source Stakeholder |
|---|---|---|
| **ER-01** | Search & filter available tractors/implements by village radius, crop task, date, and hourly/acre rate. | SH-01 |
| **ER-02** | KYC verification for farmers and equipment owners via Co-op Admin approval. | SH-02, SH-03 |
| **ER-03** | Real-time slot booking with instant lock to prevent double-booking. | SH-01, SH-02 |
| **ER-04** | Owner approval/rejection workflow with automated timeout (e.g., 2 hours). | SH-02 |
| **ER-05** | Digital Handover & Return Inspection Checklist (photo + fuel/hour-meter reading). | SH-02, SH-03 |
| **ER-06** | Tiered micro-deposit + UPI/digital payment with 24-hour post-return owner payout. | SH-01, SH-02, SH-05 |
| **ER-07** | Weather-triggered grace period / penalty-free rescheduling using Weather API verification. | SH-01, SH-06 |
| **ER-08** | Mid-field breakdown reporting that freezes billing timer and dispatches Technician. | SH-01, SH-04 |
| **ER-09** | Offline/low-bandwidth SMS notification & USSD/missed-call booking status fallback. | SH-01 |
| **ER-10** | Regional language UI (Hindi / local language + voice/icon-assisted navigation). | SH-01 |
| **ER-11** | Co-op Admin seasonal price-band enforcement and dispute resolution dashboard. | SH-03 |
| **ER-12** | Utilization, revenue, and maintenance history reports for Owners and Co-op Admin. | SH-02, SH-03 |
