import {
  type StructuredRequirement,
  type TestScenario,
  type TestCase,
} from "../src/types/pipeline.js";
import { type ApplicationSnapshot } from "../src/types/index.js";

// Currently hardcoded to OpenAI as requested.
// We can switch this to import from geminiService.js later if needed.
import {
  analyzePrdWithOpenAI,
  generateScenariosWithOpenAI,
  generateLiveMappingsWithOpenAI,
  generateApplicationAwareTestCasesWithOpenAI
} from "./openAiService.js";

export async function analyzePrd(prdContent: string): Promise<StructuredRequirement[]> {
  return analyzePrdWithOpenAI(prdContent);
}

export async function generateScenarios(requirements: StructuredRequirement[], prdContent?: string): Promise<TestScenario[]> {
  return generateScenariosWithOpenAI(requirements, prdContent);
}

export async function generateLiveMappings(requirements: StructuredRequirement[], snapshot: ApplicationSnapshot): Promise<{ requirements: StructuredRequirement[], mappings: any[] }> {
  return generateLiveMappingsWithOpenAI(requirements, snapshot);
}

export async function generateApplicationAwareTestCases(
  requirements: StructuredRequirement[],
  scenarios: TestScenario[],
  snapshot?: ApplicationSnapshot | null,
  liveMappings?: any
): Promise<TestCase[]> {
  return generateApplicationAwareTestCasesWithOpenAI(requirements, scenarios, snapshot, liveMappings);
}
