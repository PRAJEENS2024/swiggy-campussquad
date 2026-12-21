import type {
  CampusResearchStat,
  RiskMitigationItem,
  RolloutPhase,
} from "@/types/impact";

export const CAMPUS_RESEARCH_INSIGHTS: CampusResearchStat[] = [
  {
    id: "res-small-cart",
    headlineStat: "78%",
    title: "Small-Cart & Delivery Fee Abandonment",
    finding:
      "78% of surveyed hostellers reported abandoning ₹140–₹210 midnight orders when delivery + small-cart fees pushed totals over ₹250.",
    sampleNote: "Customizable Benchmark • N=120 Campus Survey Template",
    mappedFeature: "Hostel Pool-Drop ₹199 Free Delivery + MOV Progress Meter",
    routeHref: "/pool",
  },
  {
    id: "res-gate-wait",
    headlineStat: "12.4m",
    title: "Security Gate Handoff Bottleneck",
    finding:
      "Solo hostel deliveries average 12.4 minutes waiting at main security gates, depressing rider trips/hour during 8–11 PM peaks.",
    sampleNote: "Customizable Benchmark • Gate Observation Log Template",
    mappedFeature: "Timed 15-Min Drop Windows + Single-Rider Squad Crate OTP",
    routeHref: "/pool",
  },
  {
    id: "res-group-chat",
    headlineStat: "64%",
    title: "Squad Outings Lost in WhatsApp Chaos",
    finding:
      "64% of 6–12 person hostel outings stall over mixed veg/non-veg constraints, per-head budget caps, and scattered polls.",
    sampleNote: "Customizable Benchmark • Student Squad Interview Template",
    mappedFeature: "AI NL Outing Concierge + 1-Click Squad Vote & Dineout Pass",
    routeHref: "/dineout",
  },
  {
    id: "res-rain-cancel",
    headlineStat: "31%",
    title: "Weather & Exam-Crunch Plan Cancellation",
    finding:
      "31% of planned off-campus dinners get cancelled last minute due to rain or lab delays — losing Swiggy Dineout covers entirely.",
    sampleNote: "Customizable Benchmark • Campus Retention Estimate",
    mappedFeature: "Stay-In Hostel Party Flip (Dineout → Food Pool-Drop)",
    routeHref: "/dineout",
  },
];

export const ROLLOUT_PHASES: RolloutPhase[] = [
  {
    phase: "Phase 1",
    timeline: "Weeks 1–4",
    title: "Single-Campus Controlled Gate Pilot",
    scope:
      "Launch Hostel Pool-Drop & Squad Dineout exclusively at Sri Eshwar College of Engineering (Coimbatore) across Boys Hostel & Girls Hostel (Blocks A–F) with 8–10 partner kitchens.",
    estimatedBudgetINR: "₹1.85L",
    dependencies: [
      "Campus gate geo-fence pins & security bay signage",
      "Swiggy Food + Dineout MCP OAuth 2.1 production scopes",
      "10 Student Squad Captains seeded with DineCash credits",
    ],
    northStarKpis: [
      "3.5x+ Pool AOV lift vs. solo baseline",
      "< 4 min average rider wait at hostel gate",
      "18%+ weekly hostel student repeat adoption",
    ],
  },
  {
    phase: "Phase 2",
    timeline: "Months 2–3",
    title: "Tier-2 University Cluster Expansion (25 Campuses)",
    scope:
      "Scale across high-density hostel belts starting from Coimbatore and neighboring Tamil Nadu engineering clusters with automated WhatsApp Squad Bot invites & Hostel Legend tier rewards.",
    estimatedBudgetINR: "₹14.5L",
    dependencies: [
      "Automated @sece.ac.in / .ac.in SSO verification pipeline",
      "Swiggy Rider app labeled Squad Crate SOP rollout",
      "Regional Dineout merchant long-table inventory sync",
    ],
    northStarKpis: [
      "35,000+ batched gate drops / month",
      "65%+ reduction in peak-hour rider gate trips",
      "34% higher Dineout group booking completion",
    ],
  },
  {
    phase: "Phase 3",
    timeline: "Months 4–6",
    title: "National CampusSquad Grid (300+ Campuses)",
    scope:
      "Roll out pan-India CampusSquad inside core Swiggy app with dynamic AI coupon optimization, Stay-In Flip retention, and club sponsorship tooling.",
    estimatedBudgetINR: "₹68L",
    dependencies: [
      "Full Swiggy MCP production rate-limit tiering",
      "Split-UPI auto-settlement integration",
      "Campus ambassador & fest-season promo engine",
    ],
    northStarKpis: [
      "₹35Cr+ monthly incremental Food + Dineout GMV",
      "₹120+ net monthly contribution lift per active student",
      "< 6 week pilot payback per newly onboarded campus",
    ],
  },
];

export const RISK_MITIGATION_MATRIX: RiskMitigationItem[] = [
  {
    id: "risk-no-show",
    riskTitle: "Peer Dropout Before Pool Lock",
    severity: "High",
    category: "Operations",
    mitigationStrategy:
      "Pre-authorize individual Split-UPI intents when joining a pool; auto-apply fallback student coupon if one peer exits before lock.",
    guardrailMetric: "Pool completion rate >= 94%",
  },
  {
    id: "risk-coupon-abuse",
    riskTitle: "Non-Student Coupon Farming",
    severity: "High",
    category: "Abuse & Fraud",
    mitigationStrategy:
      "Gate high-yield tiers behind verified .ac.in/.edu.in domain tokens + campus GPS radius check within 800m of hostel drop gates.",
    guardrailMetric: "Fraudulent redemptions < 0.8%",
  },
  {
    id: "risk-bag-mixup",
    riskTitle: "Roommate Bag Mix-Up at Gate",
    severity: "Medium",
    category: "Operations",
    mitigationStrategy:
      "Merchant prints color-coded room & student labels per sub-order inside one sealed Squad Crate paired with Gate Pickup OTP.",
    guardrailMetric: "Wrong-item complaints < 0.5%",
  },
  {
    id: "risk-mcp-latency",
    riskTitle: "Upstream MCP Auth or Latency Spike",
    severity: "Medium",
    category: "Tech & MCP",
    mitigationStrategy:
      "Session-cached Streamable HTTP transport with deterministic Zod validation and instant fallback notifications if OAuth expires.",
    guardrailMetric: "99.9% checkout flow availability",
  },
];
