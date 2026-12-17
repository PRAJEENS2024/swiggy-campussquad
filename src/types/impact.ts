export type ScalePresetKey =
  | "single-pilot"
  | "tier2-cluster"
  | "top-50"
  | "national-300";

export interface CampusEconomicsInput {
  presetKey: ScalePresetKey;
  campusCount: number;
  activeHostelStudentsPerCampus: number;
  weeklyPoolAdoptionPercent: number;
  avgPoolSize: number;
  monthlySquadOutingsPerCampus: number;
  avgSquadSize: number;
  stayInFlipRatePercent: number;
}

export interface OrderUnitEconomicsComparison {
  soloOrderValueINR: number;
  poolOrderValueINR: number;
  aovLiftMultiplier: number;
  soloRiderPayoutINR: number;
  batchedRiderPayoutPerDropINR: number;
  effectiveRiderPayoutPerStudentINR: number;
  soloGateWaitMinutes: number;
  batchedGateWaitMinutes: number;
  gateWaitCostSoloINR: number;
  gateWaitCostBatchedINR: number;
  soloCouponBurnINR: number;
  poolCouponBurnPerStudentINR: number;
  soloContributionMarginINR: number;
  poolContributionMarginPerDropINR: number;
  marginDeltaPerStudentINR: number;
  soloStudentSpendINR: number;
  poolStudentSpendPerHeadINR: number;
  studentSavingsPerOrderINR: number;
}

export interface FoodEconomicsResult {
  weeklyPooledStudents: number;
  monthlyBatchedDrops: number;
  monthlyFoodGmvINR: number;
  monthlyRecoveredAbandonmentOrders: number;
  monthlyRiderTripsSaved: number;
  monthlyRiderHoursSaved: number;
  monthlyNetMarginDeltaINR: number;
  monthlyStudentSavingsINR: number;
  perOrderComparison: OrderUnitEconomicsComparison;
}

export interface DineoutEconomicsResult {
  monthlySquadOutings: number;
  monthlyIncrementalCovers: number;
  avgSpendPerCoverINR: number;
  monthlyDineoutGmvINR: number;
  monthlyDineoutCommissionRevenueINR: number;
  studentDineCashConversionLiftPercent: number;
  monthlyStayInFlipsCount: number;
  monthlyStayInFoodGmvRetainedINR: number;
  totalEcosystemMonthlyGmvINR: number;
}

export interface ScaleProjectionPoint {
  tierKey: "pilot" | "regional" | "national";
  label: string;
  campuses: number;
  monthlyGmvINR: number;
  monthlyBatchedDrops: number;
  monthlyRiderHoursSaved: number;
  monthlyContributionMarginINR: number;
  estimatedPilotPaybackWeeks: number;
}

export interface CampusResearchStat {
  id: string;
  headlineStat: string;
  title: string;
  finding: string;
  sampleNote: string;
  mappedFeature: string;
  routeHref: "/pool" | "/dineout" | "/impact" | "/mcp";
}

export interface RolloutPhase {
  phase: string;
  timeline: string;
  title: string;
  scope: string;
  estimatedBudgetINR: string;
  dependencies: string[];
  northStarKpis: string[];
}

export interface RiskMitigationItem {
  id: string;
  riskTitle: string;
  severity: "High" | "Medium";
  category: "Operations" | "Abuse & Fraud" | "Tech & MCP";
  mitigationStrategy: string;
  guardrailMetric: string;
}

export interface DemoTourStep {
  stepNumber: number;
  id: string;
  title: string;
  route: string;
  presenterCue: string;
  mcpToolsHighlighted: string[];
  durationHint: string;
}
