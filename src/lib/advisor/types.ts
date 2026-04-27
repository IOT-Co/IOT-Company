export type ProjectState = {
  // --- core fields ---
  project_type: string;
  structure_type: string;
  sector: string;
  location_environment: string;
  project_phase: string;
  monitoring_goal: string;
  primary_risks: string[];
  required_accuracy: string;
  project_scale: string;
  critical_zones_count: number | null;
  duration: string;
  real_time_required: boolean | null;
  budget_sensitivity: string;
  power_available: boolean | null;
  connectivity_available: boolean | null;
  environmental_conditions: string[];
  assumptions: string[];
  missing_information: string[];
  zones_description: string[];       // e.g. ["North abutment", "South abutment", "Central pier"]
  wireless_preference: string;       // "preferred" | "required" | "wired-only" | ""
  redundancy_required: boolean | null;
  budget_range: string;              // e.g. "50k–100k CAD", "< 200k USD"
  monitoring_goals: string[];        // structured array version of monitoring_goal
  // --- advanced structure details ---
  structure_material: string;        // e.g. "prestressed concrete", "steel", "earth fill"
  foundation_type: string;           // e.g. "pile", "raft", "spread footing", "caisson"
  structure_length_m: number | null; // metres, if stated
  span_count: number | null;         // number of spans (bridges/viaducts)
  // --- advanced environment details ---
  temperature_range: string;         // e.g. "-20°C to +40°C", "tropical"
  corrosion_risk: string;            // "high" | "medium" | "low" | ""
  vibration_level: string;           // "high" | "medium" | "low" | ""
  // --- advanced monitoring requirements ---
  sampling_frequency: string;        // e.g. "every 15 minutes", "continuous", "hourly"
  data_resolution: string;           // e.g. "0.01 mm", "high"
};

export type SensorRecommendation = {
  sensor: string;
  score: number;
  reason: string;
  confidence: "high" | "medium" | "low";
  quantities: { min: number; recommended: number; advanced: number };
};

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  id: string;
};

export type ClarificationQuestion = {
  id: string;
  question: string;
  priority: "critical" | "high";
};

export type MonitoringDecision = {
  priority: "strongly recommended" | "recommended" | "optional";
  rationale: string;
};

export type AnalyticsResult = {
  risk: {
    scenario: string;
    severity: "low" | "medium" | "high";
    consequence: string;
  }[];
  roi: { point: string }[];
  deployment: {
    phase: number;
    title: string;
    actions: string[];
  }[];
  data_strategy: {
    sampling_frequency: string;
    alert_concepts: string[];
  };
  failure_points: string[];
};

// ---------------------------------------------------------------------------
// Scoring Engine
// ---------------------------------------------------------------------------

export type NecessityScoreBreakdown = {
  criticalInfrastructure: number;    // max +30
  longTermMonitoring: number;        // max +20
  structuralRisks: number;           // max +25 (+7 per risk, capped)
  realTimeRequired: number;          // max +10
  harshEnvironment: number;          // max +10
  multipleCriticalZones: number;     // max +10
};

export type NecessityScore = {
  total: number;                     // 0–100
  breakdown: NecessityScoreBreakdown;
  label: "not needed" | "optional" | "recommended" | "strongly recommended";
  explanation: string;
};

// ---------------------------------------------------------------------------
// Pricing Engine
// ---------------------------------------------------------------------------

export type PriceRange = { min: number; max: number; currency: "USD" };

export type BomItem = {
  sensor: string;
  quantity: number;
  unitPrice: PriceRange;
  totalPrice: PriceRange;
};

export type CostEstimate = {
  min: number;
  recommended: number;
  advanced: number;
  currency: "USD";
  note: string;
};

// ---------------------------------------------------------------------------
// Stream events
// ---------------------------------------------------------------------------

export type AdvisorContextSource =
  | "rules"
  | "openai"
  | "django_insights"
  | "django_assistant";

export type AdvisorStreamEvent =
  | {
      type: "meta";
      sources: AdvisorContextSource[];
    }
  | { type: "delta"; text: string }
  | {
      type: "state";
      projectState: Partial<ProjectState>;
      recommendations: SensorRecommendation[];
      confidence: "high" | "medium" | "low";
      missingFields: string[];
    }
  | { type: "clarification"; questions: ClarificationQuestion[] }
  | {
      type: "analytics";
      analytics: AnalyticsResult;
      monitoringDecision: MonitoringDecision;
      systemArchitecture: string;
    }
  | {
      type: "bom";
      necessityScore: NecessityScore;
      bom: BomItem[];
      costEstimate: CostEstimate;
    }
  | { type: "done" }
  | { type: "error"; message: string };
