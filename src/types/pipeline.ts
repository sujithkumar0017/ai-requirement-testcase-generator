export interface StructuredRequirement {
  id: string;
  title: string;
  originalText: string;
  category: string;
  expectedBehavior: string;
  observability: "UI_OBSERVABLE" | "NON_UI" | "PARTIALLY_UI_OBSERVABLE";
  mappingStatus?: "MAPPED" | "NOT_MAPPED" | "NOT_UI_VERIFIABLE";
  coverageStatus?: "COVERED" | "NOT_COVERED" | "PARTIALLY_COVERED" | "NOT_UI_VERIFIABLE";
  mappedControls?: string[];
  mappingDetails?: string;
}

export interface QaConfig {
  targetAppUrl: string;
}

export type ScenarioType = "POSITIVE" | "NEGATIVE" | "VALIDATION" | "BOUNDARY" | "EDGE" | "ALTERNATE_FLOW" | "STATE_TRANSITION" | "NAVIGATION" | "AUTHENTICATION" | "AUTHORIZATION" | "DATA_INTEGRITY" | "ERROR_HANDLING" | "RECOVERY" | "WORKFLOW" | "E2E" | "NON_UI" | "CLARIFICATION";

export type ScenarioMappingStatus = "PLANNED" | "TARGETED" | "DISCOVERED" | "EXERCISED" | "MAPPED" | "PARTIALLY_MAPPED" | "TESTCASE_GENERATED" | "BLOCKED" | "NOT_REACHED" | "NOT_UI_VERIFIABLE" | "NEEDS_CLARIFICATION" | "NOT_APPLICABLE" | "EXPLORATION_LIMIT_REACHED";

export interface TestScenario {
  id: string;
  number: number;
  module: string;
  title: string;
  description: string;
  type: ScenarioType;
  requirementIds: string[];
  expectedOutcome: string;
  // Phase 2 Additions
  objective?: string;
  preconditions?: string;
  testIntent?: string;
  suggestedData?: string;
  expectedBusinessOutcome?: string;
  priority?: "High" | "Medium" | "Low";
  applicability?: string;
  mappingStatus?: ScenarioMappingStatus;
  coverageStatus?: string;
  gapReason?: string;
  relatedScenarioIds?: string[];
}

export type Priority = "High" | "Medium" | "Low";
export type ReviewStatus = "Accepted" | "Rejected" | "Unreviewed";

export interface TestCase {
  id: string; // e.g. TC_AUTH_001
  number: number;
  title: string;
  module: string;
  functionalArea?: string;
  scenarioType?: ScenarioType;
  priority: Priority;
  preconditions: string;
  testData: string;
  steps: string[];
  expectedResult: string;
  applicationMapping?: string;
  requirementId: string;
  scenarioId: string;
  coverageStatus?: "COVERED" | "NOT_COVERED" | "PARTIALLY_COVERED" | "NOT_UI_VERIFIABLE";
  reviewStatus: ReviewStatus;
  status?: "PASSED" | "FAILED" | "PENDING";
}

export interface ActivityLogItem {
  id: string;
  timestamp: string;
  message: string;
  type: "system" | "success" | "info" | "warning" | "error" | "pipeline";
}

export interface ApplicationSnapshot {
  url?: string;
  finalUrl?: string;
  title?: string;
  pageTitle?: string;
  timestamp?: string;
  headings?: Array<{ level: number; text: string }>;
  interactiveControls?: Array<{
    id?: string;
    name?: string;
    role?: string;
    tagName?: string;
    type?: string;
    placeholder?: string;
    selector?: string;
    accessibleName?: string;
  }>;
  forms?: Array<{
    id?: string;
    action?: string;
    method?: string;
    controlsCount?: number;
    hasSubmitButton?: boolean;
  }>;
  textContent?: string;
  stats?: {
    totalHeadings: number;
    totalButtons: number;
    totalLinks: number;
    totalInputs: number;
    totalForms: number;
    totalInteractive: number;
  };
}
