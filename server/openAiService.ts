import OpenAI from "openai";
import {
  type StructuredRequirement,
  type TestScenario,
  type TestCase,
  type ScenarioType,
} from "../src/types/pipeline.js";
import { type ApplicationSnapshot } from "../src/types/index.js";
import { type ExplorationAction } from "../src/types/exploration.js";

let aiClient: OpenAI | null = null;

function getOpenAIClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "OPENAI_API_KEY environment variable is not configured. Please add your OpenAI API key in Settings > Secrets."
    );
  }
  if (!aiClient) {
    aiClient = new OpenAI({ apiKey });
  }
  return aiClient;
}

async function generateContentWithOpenAI(prompt: string, maxTokens = 8192) {
  const ai = getOpenAIClient();
  try {
    const response = await ai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a senior QA automation engineer and AI explorer.",
        },
        { role: "user", content: prompt },
      ],
      max_tokens: maxTokens,
      temperature: 0.1,
      response_format: { type: "json_object" },
    });
    return response.choices[0].message.content;
  } catch (error: any) {
    console.error("OpenAI API Error:", error);
    throw new Error(error?.message || "Failed to generate content with OpenAI");
  }
}

export async function analyzePrdWithOpenAI(prdContent: string): Promise<StructuredRequirement[]> {
  const prompt = `Extract testable structured requirements from the following PRD. Return a JSON object with a 'requirements' array. Each requirement should have an 'id', 'title', 'originalText', 'category', 'expectedBehavior', and 'observability'.\n\nPRD:\n${prdContent}`;
  const response = await generateContentWithOpenAI(prompt);
  if (!response) return [];
  const parsed = JSON.parse(response);
  return parsed.requirements || [];
}

export async function generateScenariosWithOpenAI(requirements: StructuredRequirement[], prdContent?: string): Promise<TestScenario[]> {
  const prompt = `You are a Senior QA Automation Architect. Based on the provided structured requirements (and PRD context), generate a comprehensive, production-grade test scenario suite.

REQUIREMENTS FOR SCENARIO SUITE:
1. Preserve and generate all necessary scenario types (POSITIVE, NEGATIVE, VALIDATION, BOUNDARY, EDGE, ALTERNATE_FLOW, STATE_TRANSITION, NAVIGATION, AUTHENTICATION, AUTHORIZATION, DATA_INTEGRITY, ERROR_HANDLING, RECOVERY, WORKFLOW, E2E, NON_UI, CLARIFICATION).
2. Maintain strict traceability: Every scenario must reference the exact \`requirementIds\` it verifies.
3. Group scenarios logically into functional modules.
4. **Phase 2 QA Intelligence**: Apply Equivalence Partitioning, Boundary Value Analysis, Positive/Negative Flow coverage, State Transition coverage, and Recovery coverage where meaningful. Avoid combinatorial explosion. 
   - CRITICAL: You MUST explicitly generate ALL of the following scenarios if the PRD supports them: 'Empty Search', 'No-Result Search', 'Combined Filters/Search/Sort', 'Quantity Boundaries (0, 1, max+1)', 'Cart State Changes', 'Login -> Authenticated State', 'Product -> Cart Workflow', and 'Product -> Cart -> Checkout Workflow'.
   - CRITICAL: If any of those specific candidates are truly NOT supported by the requirements, you MUST explicitly generate a scenario for it with type "NOT_APPLICABLE" and state the reason in 'gapReason'. Do not silently omit them.
   - For all other features, generate representative positive AND negative/boundary partitions.
5. Include explicit preconditions, test intent, suggested data, expected business outcome, and gap reason (if applicable).

Structured Requirements:
${JSON.stringify(requirements, null, 2)}

${prdContent ? "Additional PRD Context:\n" + prdContent : ""}

Required Output Schema (JSON Object with 'scenarios' array):
{
  "scenarios": [
    {
      "id": "SCN-001",
      "number": 1,
      "module": "Authentication",
      "title": "Authentication - Valid User Login",
      "description": "Verify successful user login",
      "type": "POSITIVE",
      "requirementIds": ["REQ-001"],
      "expectedOutcome": "User authenticated",
      "objective": "Verify positive auth flow",
      "preconditions": "On login page",
      "testIntent": "Ensure system accepts valid credentials",
      "suggestedData": "username, password",
      "expectedBusinessOutcome": "User gains access",
      "priority": "High",
      "applicability": "All valid users",
      "mappingStatus": "PLANNED"
    }
  ]
}
`;
  const response = await generateContentWithOpenAI(prompt);
  if (!response) return [];
  const parsed = JSON.parse(response);
  return parsed.scenarios || [];
}

export async function generateLiveMappingsWithOpenAI(requirements: StructuredRequirement[], snapshot: ApplicationSnapshot): Promise<any> {
  return { requirements, mappings: [] };
}

export async function generateApplicationAwareTestCasesWithOpenAI(requirements: StructuredRequirement[], scenarios: TestScenario[], snapshot?: ApplicationSnapshot | null, liveMappings?: any): Promise<TestCase[]> {
  return [];
}

export async function evaluateExplorationProgress(
  previousState: any,
  actionTaken: any,
  currentState: any,
  scenarios: any[]
): Promise<any[]> {
  const prompt = `You are a rigorous QA Agent evaluating exploration progress.

PREVIOUS STATE (Before Action):
URL: ${previousState.url}
Title: ${previousState.snapshot.pageTitle}

ACTION TAKEN:
${JSON.stringify(actionTaken, null, 2)}

CURRENT STATE (After Action):
URL: ${currentState.url}
Title: ${currentState.snapshot.pageTitle}
Page Text: ${currentState.snapshot.textContent ? currentState.snapshot.textContent.substring(0, 500) : ""}
Headings: ${JSON.stringify(currentState.snapshot.headings)}
Interactive Controls Sample: ${JSON.stringify(currentState.snapshot.controls.slice(0, 20).map((c:any) => ({ id: c.id, accessibleName: c.accessibleName, type: c.type })))}

SCENARIOS TO EVALUATE:
${JSON.stringify(scenarios.map((s:any) => ({ id: s.id, title: s.title, currentStatus: s.mappingStatus })), null, 2)}

Strict Rules for Scenario Statuses:
- TARGETED: The agent selected an action because it is relevant to the scenario.
- DISCOVERED: The application state/control required for the scenario was found.
- EXERCISED: The required interaction/state transition was actually performed (e.g. submitted the form).
- MAPPED: The required application behavior/state for the scenario was sufficiently observed in the resulting state. Examples: 
  - Login scenario -> After submitting credentials, you see the user profile/name or a successful login indicator. 
  - Add to Cart scenario -> After clicking add to cart, you see the cart count increase or a success toast.
  - Cart View scenario -> After clicking cart, you see the cart contents.
  - Search scenario -> After clicking search, you see valid search results.
  - Product Details View scenario -> After clicking a product, you see its details.

Evaluate the current status of each scenario. Output ONLY a JSON object with 'evaluations' array:
{
  "evaluations": [
    {
      "id": "SCN-001",
      "status": "MAPPED",
      "evidence": "Observed transition from login to authenticated dashboard after submitting credentials."
    }
  ]
}
`;
  const response = await generateContentWithOpenAI(prompt, 1500);
  if (!response) return [];
  const parsed = JSON.parse(response);
  return parsed.evaluations || [];
}

export async function getNextExplorationAction(
  currentState: any,
  outstandingScenarios: any[],
  history: any[],
  credentials?: any
): Promise<any> {
  const prompt = `You are an autonomous QA Agent exploring a web application to satisfy testing scenarios.

CURRENT APPLICATION STATE:
URL: ${currentState.url}
Title: ${currentState.snapshot.pageTitle}
Interactive Controls (Actionable Elements):
${JSON.stringify(currentState.snapshot.controls.map((c:any) => ({
  id: c.id,
  type: c.type,
  role: c.role,
  accessibleName: c.accessibleName,
  href: c.href,
  inputType: c.inputType
})), null, 2)}

OUTSTANDING SCENARIOS (Status: PLANNED, TARGETED, DISCOVERED, EXERCISED):
${JSON.stringify(outstandingScenarios.map(s => ({
  id: s.id,
  title: s.title,
  type: s.type,
  mappingStatus: s.mappingStatus,
  objective: s.objective,
  suggestedData: s.suggestedData
})), null, 2)}

HISTORY OF ACTIONS:
${JSON.stringify(history, null, 2)}

DEMO CREDENTIALS:
${JSON.stringify(credentials || { username: 'customer@practicesoftwaretesting.com', password: 'welcome01' })}

YOUR TASK:
Determine the safest and most relevant action to take next to advance one or more outstanding scenarios towards MAPPED.
- If you need to search, fill the search input and click the search button.
- If you need to login positively, use the DEMO CREDENTIALS.
- If you need to login negatively, use synthetic invalid credentials (e.g., wrong@example.com / wrongpass).
- Prioritize dependencies: Login before checkout, Add to cart before view cart.
- Do NOT perform brute force, destructive actions, or navigate out of the origin.
- If no more useful actions remain, or budget exhausted, choose "finish".
- "selector" MUST be an exact CSS selector. ALWAYS prefer 'data-test' (e.g., '[data-test="nav-sign-in"]'). If missing, use 'id' (e.g., '#email') or text selector (e.g., "text=Login"). Do NOT use 'id=...' format, use CSS '#...' format for IDs.

Output ONLY a JSON object matching this schema:
{
  "action": {
    "type": "click" | "fill" | "navigate" | "finish",
    "selector": "For click/fill: YOU MUST ALWAYS prefer 'data-test' attribute selectors IF THEY EXIST in the control (e.g., '[data-test="nav-sign-in"]', '[data-test="email"]', '[data-test="password"]'). If data-test is missing, use ID or text selectors like 'text=Login'. Do NOT guess selectors.",
    "value": "string for fill actions",
    "reason": "Explain why this advances specific scenarios",
    "advancedScenarioIds": ["SCN-001"],
    "targetState": "Expected resulting semantic state"
  }
}
`;

  const responseText = await generateContentWithOpenAI(prompt, 1000);
  if (!responseText) throw new Error("Empty response");
  
  let parsed;
  try {
    const cleanStr = responseText.replace(/\`\`\`json/g, "").replace(/\`\`\`/g, "");
    parsed = JSON.parse(cleanStr);
  } catch (err) {
    throw new Error("Invalid JSON: " + responseText);
  }
  return parsed.action;
}
