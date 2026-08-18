import OpenAI from "openai";
import {
  type StructuredRequirement,
  type TestScenario,
  type TestCase,
  type ScenarioType,
} from "../src/types/pipeline.js";
import { type ApplicationSnapshot } from "../src/types/index.js";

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
        { role: "system", content: "You are a specialized AI assistant. You must ONLY output valid JSON. Do not include markdown formatting like ```json or ```. Start immediately with { or [ and end with } or ]." },
        { role: "user", content: prompt }
      ],
      temperature: 0.1,
      max_tokens: maxTokens,
    });
    
    const text = response.choices[0]?.message?.content || "";
    // Strip markdown JSON wrapping if present
    let cleanText = text.trim();
    if (cleanText.startsWith('```json')) cleanText = cleanText.substring(7);
    if (cleanText.startsWith('```')) cleanText = cleanText.substring(3);
    if (cleanText.endsWith('```')) cleanText = cleanText.substring(0, cleanText.length - 3);
    cleanText = cleanText.trim();
    return cleanText;
  } catch (error: any) {
    throw error;
  }
}


// =========================================================================
// 1. DYNAMIC PRD REQUIREMENT EXTRACTION
// =========================================================================
export async function analyzePrdWithOpenAI(prdContent: string): Promise<StructuredRequirement[]> {
  
  const prompt = `You are an expert QA Automation Lead. Analyze the following Product Requirements Document (PRD) and extract all distinct, testable requirements in structured JSON format.

RULES:
1. Do not use pre-baked or hardcoded data. Extract strictly from the provided PRD text.
2. For each requirement, determine its UI observability:
   - "UI_OBSERVABLE": Testable and verifiable through the browser user interface, forms, buttons, or page elements.
   - "NON_UI": Backend-only, database-level, cryptographic, or system-internal requirements not observable in the browser DOM.
   - "PARTIALLY_UI_OBSERVABLE": Indirectly verifiable through UI side-effects or multi-step workflow outcomes.
3. Classify into categories: Functional, Validation, Authentication, Authorization, Navigation, Business Rule, Form Behavior, Data Display, Workflow, Error Handling, Non-UI, Performance, Security.

Required Output Schema (Return a JSON Array of objects):
[
  {
    "id": "REQ-001",
    "title": "Clear Requirement Title",
    "originalText": "Exact text or summary from PRD",
    "category": "Authentication",
    "expectedBehavior": "Specific expected behavior and system response",
    "observability": "UI_OBSERVABLE" | "NON_UI" | "PARTIALLY_UI_OBSERVABLE",
    "mappingStatus": "NOT_MAPPED",
    "coverageStatus": "NOT_COVERED"
  }
]

PRD Content:
${prdContent}

Return ONLY valid JSON array.`;

  const responseText = await generateContentWithOpenAI(prompt);
  if (!responseText) {
    throw new Error("OpenAI returned empty response for PRD requirement analysis.");
  }
  let parsed;
  try {
    parsed = JSON.parse(responseText);
  } catch (err) {
    throw new Error("OpenAI returned invalid JSON for PRD requirement analysis: " + responseText);
  }
  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error("Failed to extract structured requirements from PRD.");
  }

  return parsed.map((item: any, idx: number) => ({
    id: item.id || `REQ-${String(idx + 1).padStart(3, "0")}`,
    title: item.title || `Requirement ${idx + 1}`,
    originalText: item.originalText || item.expectedBehavior || "",
    category: item.category || "Functional",
    expectedBehavior: item.expectedBehavior || "",
    observability: (item.observability as StructuredRequirement["observability"]) || "UI_OBSERVABLE",
    mappingStatus: "NOT_MAPPED",
    coverageStatus: "NOT_COVERED",
  }));
}

// =========================================================================
// 2. DYNAMIC POSITIVE/NEGATIVE/EDGE SCENARIO GENERATION
// =========================================================================
export async function generateScenariosWithOpenAI(
  requirements: StructuredRequirement[],
  prdContent?: string
): Promise<TestScenario[]> {
  
  const prompt = `You are a Senior QA Automation Architect. Based on the provided structured requirements (and PRD context), generate a comprehensive, production-grade test scenario suite.

REQUIREMENTS FOR SCENARIO SUITE:
1. Preserve and generate all necessary scenario types:
   - "POSITIVE": Happy path scenarios confirming expected functionality when valid inputs are used.
   - "NEGATIVE": Error handling scenarios ensuring improper inputs, invalid states, or unauthorized actions are rejected safely.
   - "VALIDATION": Field-level checks, mandatory field omissions, format checks (e.g. email, postal code, special characters).
   - "BOUNDARY": Minimum/maximum input lengths, numerical boundaries, extreme values.
   - "EDGE": Unusual sequences, multi-item actions, state transitions, session resets.
   - "E2E": Complete end-to-end user journeys spanning multiple modules.
2. Maintain strict traceability: Every scenario must reference the exact \`requirementIds\` it verifies.
3. Group scenarios logically into functional modules.

Structured Requirements:
${JSON.stringify(requirements, null, 2)}

${prdContent ? `Additional PRD Context:\n${prdContent}` : ""}

Required Output Schema (JSON Array):
[
  {
    "id": "SCN-001",
    "number": 1,
    "module": "Authentication",
    "title": "1. Authentication - Valid User Login",
    "description": "Verify successful user login with valid credentials and redirection to landing page",
    "type": "POSITIVE",
    "requirementIds": ["REQ-001"],
    "expectedOutcome": "User is authenticated and redirected to the dashboard/catalog"
  }
]

Return ONLY valid JSON array.`;

  const responseText = await generateContentWithOpenAI(prompt);
  if (!responseText) {
    throw new Error("OpenAI returned empty response for scenario generation.");
  }
  let parsed;
  try {
    parsed = JSON.parse(responseText);
  } catch (err) {
    throw new Error("OpenAI returned invalid JSON for scenario generation: " + responseText);
  }
  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error("Failed to generate test scenarios from requirements.");
  }

  return parsed.map((item: any, idx: number) => ({
    id: item.id || `SCN-${String(idx + 1).padStart(3, "0")}`,
    number: item.number || idx + 1,
    module: item.module || "General",
    title: item.title || `Scenario ${idx + 1}`,
    description: item.description || "",
    type: (item.type as ScenarioType) || "POSITIVE",
    requirementIds: Array.isArray(item.requirementIds) ? item.requirementIds : [],
    expectedOutcome: item.expectedOutcome || "",
  }));
}

// =========================================================================
// 3. REQUIREMENT ↔ LIVE APPLICATION MAPPING (PLAYWRIGHT SNAPSHOT)
// =========================================================================
export async function generateLiveMappingsWithOpenAI(
  requirements: StructuredRequirement[],
  snapshot: ApplicationSnapshot
): Promise<{ requirements: StructuredRequirement[]; mappings: Record<string, any>[] }> {
  
  const prompt = `You are a QA Engineer performing live application DOM mapping.
Correlate the structured requirements against the live Playwright DOM snapshot of the target web application.

Requirements to Map:
${JSON.stringify(requirements, null, 2)}

Live Application DOM Snapshot:
- Target URL: ${snapshot.url}
- Final URL: ${snapshot.finalUrl}
- Page Title: ${snapshot.pageTitle}
- Headings: ${JSON.stringify(snapshot.headings)}
- Interactive Controls (Buttons, Inputs, Links):
${JSON.stringify(
  snapshot.controls.map((c) => ({
    id: c.id,
    type: c.type,
    accessibleName: c.accessibleName,
    role: c.role,
    tagName: c.tagName,
    placeholder: c.placeholder,
    isEnabled: c.isEnabled,
    isVisible: c.isVisible,
  })),
  null,
  2
)}
- Forms: ${JSON.stringify(snapshot.forms)}

MAPPING INSTRUCTIONS:
1. For each requirement, determine if it can be directly or partially verified on this live application page:
   - If UI observable and relevant interactive controls/forms/headings exist on the page: mark \`mappingStatus: "MAPPED"\`, list \`matchedControls\`, and provide \`mappingDetails\`.
   - If UI observable but belongs to a post-login/internal route not visible on this initial page: mark \`mappingStatus: "MAPPED"\`, note required navigation route in \`mappingDetails\`.
   - If non-UI (backend/crypto/database): mark \`mappingStatus: "NOT_UI_VERIFIABLE"\`, \`observability: "NON_UI"\`, and state why in \`mappingDetails\`.
2. Update each requirement object accordingly.

Output Schema:
{
  "updatedRequirements": [
    {
      "id": "REQ-001",
      "title": "...",
      "originalText": "...",
      "category": "...",
      "expectedBehavior": "...",
      "observability": "UI_OBSERVABLE" | "NON_UI" | "PARTIALLY_UI_OBSERVABLE",
      "mappingStatus": "MAPPED" | "NOT_MAPPED" | "NOT_UI_VERIFIABLE",
      "coverageStatus": "NOT_COVERED",
      "mappedControls": ["Username input (id=user-name)", "Password input (id=password)", "Login button"],
      "mappingDetails": "Mapped to live login form at ${snapshot.finalUrl}"
    }
  ],
  "mappings": [
    {
      "requirementId": "REQ-001",
      "status": "MAPPED",
      "targetUrl": "${snapshot.finalUrl}",
      "controls": ["Username input", "Password input", "Login button"],
      "verificationStrategy": "Direct DOM Form Submission"
    }
  ]
}

Return ONLY valid JSON.`;

  const responseText = await generateContentWithOpenAI(prompt);
  if (!responseText) {
    throw new Error("OpenAI returned empty response for live application mapping.");
  }
  let parsed;
  try {
    parsed = JSON.parse(responseText);
  } catch (err) {
    throw new Error("OpenAI returned invalid JSON for live application mapping: " + responseText);
  }
  const updatedReqs: StructuredRequirement[] = parsed.updatedRequirements || requirements;
  const mappings = parsed.mappings || [];

  return {
    requirements: updatedReqs,
    mappings,
  };
}

// =========================================================================
// 4. APPLICATION-AWARE DETAILED MANUAL TEST CASE GENERATION
// =========================================================================
export async function generateApplicationAwareTestCasesWithOpenAI(
  requirements: StructuredRequirement[],
  scenarios: TestScenario[],
  snapshot?: ApplicationSnapshot | null,
  liveMappings?: any
): Promise<TestCase[]> {
  
  const prompt = `You are a Lead QA Engineer writing detailed, application-aware manual test cases.

CORE PRINCIPLE:
- Requirements determine WHAT should be tested.
- The Live Application (DOM snapshot, interactive controls, buttons, fields) determines HOW it should be tested.

INPUTS:
Structured Requirements:
${JSON.stringify(requirements, null, 2)}

Test Scenarios:
${JSON.stringify(scenarios, null, 2)}

Live Application DOM Context:
${
  snapshot
    ? `
- Target URL: ${snapshot.url}
- Final URL: ${snapshot.finalUrl}
- Page Title: ${snapshot.pageTitle}
- Discovered Controls:
${JSON.stringify(
  snapshot.controls.map((c) => ({
    id: c.id,
    type: c.type,
    accessibleName: c.accessibleName,
    placeholder: c.placeholder,
  })),
  null,
  2
)}
`
    : "Live snapshot not available; use realistic standard web application steps based on PRD requirements."
}

CRITICAL RULES FOR TEST CASES:
1. Every testcase MUST include:
   - "id": Test Case ID (e.g. "TC_AUTH_001", "TC_PROD_001", "TC_001")
   - "number": Integer sequence index
   - "title": Clear, descriptive test case title
   - "module": Functional area/module name (e.g. "Authentication", "Inventory", "Checkout")
   - "functionalArea": Functional Area (matches module)
   - "scenarioType": "POSITIVE" | "NEGATIVE" | "VALIDATION" | "BOUNDARY" | "EDGE" | "E2E"
   - "priority": "High" | "Medium" | "Low"
   - "preconditions": Explicit starting condition, including URL and session state
   - "testData": Concrete input values used in the test steps
   - "steps": Detailed, step-by-step human-executable manual steps.
     * MUST reference actual live application control names, field labels, placeholders, and buttons.
     * STRICT PROHIBITION: Do NOT include Playwright/MCP/internal syntax (e.g., no 'await page.locator', no 'page.click()', no XPath or CSS selectors).
     * Write clear manual QA instructions (e.g., "1. Open https://... in browser.", "2. In the 'Username' field, enter 'standard_user'.", "3. Click the 'Login' button.", "4. Verify that...").
   - "expectedResult": Specific, observable verification outcome on the UI
   - "applicationMapping": Plain text description of which live URL and controls/elements are verified
   - "requirementId": Traceable requirement ID (e.g. "REQ-001")
   - "scenarioId": Traceable scenario ID (e.g. "SCN-001")
   - "coverageStatus": "COVERED" (or "NOT_UI_VERIFIABLE" if non-UI)
   - "reviewStatus": "Unreviewed"
   - "status": "PASSED"

Required Output Schema (JSON Array):
[
  {
    "id": "TC_001",
    "number": 1,
    "title": "Valid User Login Verification",
    "module": "Authentication",
    "functionalArea": "Authentication",
    "scenarioType": "POSITIVE",
    "priority": "High",
    "preconditions": "User is on the login page at [URL] with no active session",
    "testData": "Username: valid_user | Password: ValidPassword123",
    "steps": [
      "1. Navigate to the login page at [URL].",
      "2. Enter 'valid_user' into the 'Username' input field.",
      "3. Enter 'ValidPassword123' into the 'Password' input field.",
      "4. Click the 'Login' button.",
      "5. Verify that the user is redirected to the home dashboard and the page title is displayed."
    ],
    "expectedResult": "User is logged in successfully and lands on the home dashboard.",
    "applicationMapping": "Login form (Username, Password fields, Login button) on target URL",
    "requirementId": "REQ-001",
    "scenarioId": "SCN-001",
    "coverageStatus": "COVERED",
    "reviewStatus": "Unreviewed",
    "status": "PASSED"
  }
]

Return ONLY valid JSON array.`;

  const responseText = await generateContentWithOpenAI(prompt);
  if (!responseText) {
    throw new Error("OpenAI returned empty response for test case generation.");
  }
  let parsed;
  try {
    parsed = JSON.parse(responseText);
  } catch (err) {
    throw new Error("OpenAI returned invalid JSON for test case generation: " + responseText);
  }
  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error("Failed to generate application-aware test cases.");
  }

  return parsed.map((item: any, idx: number) => ({
    id: item.id || `TC_${String(idx + 1).padStart(3, "0")}`,
    number: item.number || idx + 1,
    title: item.title || `Test Case ${idx + 1}`,
    module: item.module || item.functionalArea || "General",
    functionalArea: item.functionalArea || item.module || "General",
    scenarioType: (item.scenarioType as ScenarioType) || "POSITIVE",
    priority: item.priority || "High",
    preconditions: item.preconditions || "Application is loaded in a supported browser",
    testData: item.testData || "N/A",
    steps: Array.isArray(item.steps) ? item.steps : [item.steps || "Execute test steps"],
    expectedResult: item.expectedResult || "Expected result met",
    applicationMapping: item.applicationMapping || (snapshot ? `Verified on ${snapshot.finalUrl}` : "Live Application"),
    requirementId: item.requirementId || "REQ-001",
    scenarioId: item.scenarioId || "SCN-001",
    coverageStatus: item.coverageStatus || "COVERED",
    reviewStatus: "Unreviewed",
    status: "PASSED",
  }));
}
