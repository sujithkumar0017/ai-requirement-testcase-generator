import { ApplicationSnapshot } from "./index.js";
import { TestScenario } from "./pipeline.js";

export interface ExplorationAction {
  type: "click" | "fill" | "navigate" | "check" | "finish";
  selector?: string;
  value?: string;
  reason: string;
  advancedScenarioIds?: string[];
  targetState?: string;
}

export interface ExplorationState {
  id: string;
  url: string;
  snapshot: ApplicationSnapshot;
}

export interface ExplorationTransition {
  fromStateId: string;
  toStateId: string;
  action: ExplorationAction;
}

export interface ExplorationReport {
  success: boolean;
  verdict: "PHASE 2B: PASS" | "PHASE 2B: NOT READY";
  visitedStates: ExplorationState[];
  transitions: ExplorationTransition[];
  scenariosAttempted: string[];
  scenariosMapped: string[];
  scenariosPartiallyMapped: string[];
  scenariosBlocked: string[];
  scenariosNotReached: string[];
  playwrightActionsCount: number;
  aiCallsCount: number;
  blockerReason?: string;
  unsafeActionsAttempted?: number;
}
