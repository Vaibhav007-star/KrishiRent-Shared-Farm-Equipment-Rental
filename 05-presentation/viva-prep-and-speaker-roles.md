# KrishiRent – Group Presentation Plan & Viva Preparation

**Presentation Duration:** 5–7 Minutes (Target: ~6 Minutes)  
**Course:** BDA402-6N – Software Engineering and Testing  
**Faculty:** Dr. Kuljeet Singh  

---

## 1. Individual Member Role & Time Split (For 2-Mark Viva Evaluation)

| Member | Roll No. | Slides | Topic Owned | Target Time |
|---|---|---|---|---|
| **Kunal** | 24215215 | Slides 1–3 | Problem Statement, Groundwork, Stakeholder Identification & Elicitation | ~1.5 min |
| **Samarth Chaudhary** | 24215221 | Slide 4 | Quality Function Deployment (QFD) & Conflict Negotiation/Resolution | ~1.25 min |
| **Vaibhav** | 24215227 | Slides 5–6 | UML Use-Case Diagram (`<<include>>`/`<<extend>>`) & Detailed Use-Case Flows | ~1.75 min |
| **Divyansh** | 24215229 | Slides 7–8 | IEEE SRS (FRs & NFRs), Validation Checklist & Requirements Traceability Matrix | ~1.5 min |

---

## 2. Likely Viva Questions & Model Answers

1. **Q: Why did you choose a ₹200 micro-deposit instead of a percentage-based deposit?**
   - **A:** During negotiation (`NEG-01`), owners wanted a 30% deposit (₹3,000–₹5,000), which small farmers cannot afford. We replaced it with Co-op KYC verification + ₹200 micro-deposit + mandatory handover/return photos + a 2% Co-op Damage Pool.

2. **Q: How do you prevent double-booking if two farmers book the same tractor at the same time?**
   - **A:** `FR-04` uses an **atomic 10-minute temporary slot lock** during checkout; only the first transaction acquires the lock while the second receives a conflict message.

3. **Q: Explain the difference between `<<include>>` and `<<extend>>` in your Use-Case Diagram.**
   - **A:** `UC-03: Book Equipment Slot` **`<<include>>`s** `UC-02` (KYC check) and `UC-05` (micro-deposit) because they are *mandatory* for every booking. `Apply Weather-API Grace Period` **`<<extend>>`s** `UC-05` and `UC-06: Report Breakdown` **`<<extend>>`s** `UC-04` because they are *optional/conditional* behaviors triggered only by rain or mechanical failure.

4. **Q: How are your non-functional requirements testable?**
   - **A:** Every NFR has a quantitative threshold—for example, `NFR-01` requires search results in **≤ 2.0s** for 95% of requests under 500 concurrent users, `NFR-03` requires SMS dispatch within **30s**, and `NFR-04` specifies **TLS 1.3** and **AES-256**.

5. **Q: What happens if a farmer has no internet in the field when a tractor breaks down?**
   - **A:** Under `UC-06` Exception `E1` and `NFR-03`, the farmer can send an SMS code or call the Co-op helpline; the Co-op Admin logs the breakdown ticket, freezing the billing timer retroactively from the call timestamp.

6. **Q: How did QFD help you prioritize features?**
   - **A:** Our QFD matrix weighted customer needs against technical capabilities: **UPI + Escrow Payout (114)** and **Digital Checklist & Photo Log (84)** scored highest, proving trust and payment fairness were top priorities.

7. **Q: What is the Weather API threshold and why is it needed?**
   - **A:** If the Weather Data Service confirms rainfall **> 5 mm/hr** at the village coordinates during the slot (`FR-09`), the farmer gets a **4-hour penalty-free grace window**, resolving conflict `NEG-02` objectively.

8. **Q: How do you ensure traceability from elicitation to testing?**
   - **A:** Our **Requirements Traceability Matrix (RTM)** maps every Elicitation ID (`ER-01`–`ER-12`) to SRS requirements (`FR-01`–`FR-12`, `NFR-01`–`NFR-07`) and Use Cases (`UC-01`–`UC-06`) with explicit test conditions.
