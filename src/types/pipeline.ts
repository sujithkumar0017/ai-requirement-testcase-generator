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
  sauceUsername: string;
  sauceAccessKey: string;
  jiraProjectUrl: string;
  jiraApiToken: string;
  jiraEmail: string;
  reportEmail: string;
  targetAppUrl: string;
}

export type ScenarioType = "POSITIVE" | "NEGATIVE" | "VALIDATION" | "BOUNDARY" | "EDGE" | "E2E";

export interface TestScenario {
  id: string;
  number: number;
  module: string;
  title: string;
  description: string;
  type: ScenarioType;
  requirementIds: string[];
  expectedOutcome: string;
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

export interface PlaywrightScriptFile {
  id: string;
  number: number;
  filename: string;
  badge: string; // e.g. "Playwright Configuration", "Login Module Test Suite", "Page Object Model"
  code: string;
  language: string;
}

export interface ExecutionResult {
  total: number;
  passed: number;
  failed: number;
  durationMs: number;
  environment: string;
  logs: string[];
  testStatuses: Array<{
    testId: string;
    title: string;
    status: "PASSED" | "FAILED";
    durationMs: number;
    error?: string;
  }>;
}

export interface JiraDefect {
  key: string;
  summary: string;
  description: string;
  issueType: string;
  priority: string;
  affectedRequirement: string;
  status: string;
  createdTime: string;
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
  stats?: {
    totalHeadings: number;
    totalButtons: number;
    totalLinks: number;
    totalInputs: number;
    totalForms: number;
    totalInteractive: number;
  };
}
