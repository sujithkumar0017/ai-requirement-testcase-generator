const fs = require('fs');
const file = 'server/aiService.ts';
let data = fs.readFileSync(file, 'utf8');

data = data.replace('import { GoogleGenAI } from "@google/genai";', 'import Anthropic from "@anthropic-ai/sdk";');
data = data.replace('let aiClient: GoogleGenAI | null = null;', 'let aiClient: Anthropic | null = null;');

const initRegex = /function getGeminiClient\(\)[\s\S]*?return aiClient;\n}/m;
const claudeInit = `function getClaudeClient(): Anthropic {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error(
      "ANTHROPIC_API_KEY environment variable is not configured. Please add your Anthropic API key in Settings > Secrets."
    );
  }
  if (!aiClient) {
    aiClient = new Anthropic({ apiKey });
  }
  return aiClient;
}`;

data = data.replace(initRegex, claudeInit);

const generateRegex = /async function generateContentWithQuotaHandling[\s\S]*?throw error;\n  }\n}/m;
const claudeGenerate = `async function generateContentWithClaude(prompt: string, maxTokens = 8192) {
  const ai = getClaudeClient();
  try {
    const response = await ai.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: maxTokens,
      temperature: 0.1,
      system: "You are a specialized AI assistant. You must ONLY output valid JSON. Do not include markdown formatting like \`\`\`json or \`\`\`. Start immediately with { or [ and end with } or ].",
      messages: [{ role: "user", content: prompt }]
    });
    
    const text = response.content[0].type === 'text' ? response.content[0].text : '';
    // Strip markdown JSON wrapping if present
    let cleanText = text.trim();
    if (cleanText.startsWith('\`\`\`json')) cleanText = cleanText.substring(7);
    if (cleanText.startsWith('\`\`\`')) cleanText = cleanText.substring(3);
    if (cleanText.endsWith('\`\`\`')) cleanText = cleanText.substring(0, cleanText.length - 3);
    cleanText = cleanText.trim();
    return cleanText;
  } catch (error: any) {
    throw error;
  }
}`;

data = data.replace(generateRegex, claudeGenerate);

data = data.replace(/analyzePrdWithGemini/g, 'analyzePrdWithClaude');
data = data.replace(/generateScenariosWithGemini/g, 'generateScenariosWithClaude');
data = data.replace(/generateLiveMappingsWithGemini/g, 'generateLiveMappingsWithClaude');
data = data.replace(/generateApplicationAwareTestCasesWithGemini/g, 'generateApplicationAwareTestCasesWithClaude');

// Replace usages of generateContentWithQuotaHandling
const reqRegex = /const response = await generateContentWithQuotaHandling\(ai, \{[\s\S]*?temperature: 0\.1,\n    \},\n  \}\);\n\n  if \(!response\.text\) \{\n    throw new Error\("Gemini returned empty response for PRD requirement analysis."\);\n  \}\n\n  const parsed = JSON\.parse\(response\.text\);/m;
const reqClaude = `const responseText = await generateContentWithClaude(prompt);
  if (!responseText) {
    throw new Error("Claude returned empty response for PRD requirement analysis.");
  }
  let parsed;
  try {
    parsed = JSON.parse(responseText);
  } catch (err) {
    throw new Error("Claude returned invalid JSON for PRD requirement analysis: " + responseText);
  }`;
data = data.replace(reqRegex, reqClaude);

const scenRegex = /const response = await generateContentWithQuotaHandling\(ai, \{[\s\S]*?temperature: 0\.2,\n    \},\n  \}\);\n\n  if \(!response\.text\) \{\n    throw new Error\("Gemini returned empty response for scenario generation."\);\n  \}\n\n  const parsed = JSON\.parse\(response\.text\);/m;
const scenClaude = `const responseText = await generateContentWithClaude(prompt);
  if (!responseText) {
    throw new Error("Claude returned empty response for scenario generation.");
  }
  let parsed;
  try {
    parsed = JSON.parse(responseText);
  } catch (err) {
    throw new Error("Claude returned invalid JSON for scenario generation: " + responseText);
  }`;
data = data.replace(scenRegex, scenClaude);

const mapRegex = /const response = await generateContentWithQuotaHandling\(ai, \{[\s\S]*?temperature: 0\.1,\n    \},\n  \}\);\n\n  if \(!response\.text\) \{\n    throw new Error\("Gemini returned empty response for live application mapping."\);\n  \}\n\n  const parsed = JSON\.parse\(response\.text\);/m;
const mapClaude = `const responseText = await generateContentWithClaude(prompt);
  if (!responseText) {
    throw new Error("Claude returned empty response for live application mapping.");
  }
  let parsed;
  try {
    parsed = JSON.parse(responseText);
  } catch (err) {
    throw new Error("Claude returned invalid JSON for live application mapping: " + responseText);
  }`;
data = data.replace(mapRegex, mapClaude);

const tcRegex = /const response = await generateContentWithQuotaHandling\(ai, \{[\s\S]*?temperature: 0\.2,\n    \},\n  \}\);\n\n  if \(!response\.text\) \{\n    throw new Error\("Gemini returned empty response for test case generation."\);\n  \}\n\n  const parsed = JSON\.parse\(response\.text\);/m;
const tcClaude = `const responseText = await generateContentWithClaude(prompt);
  if (!responseText) {
    throw new Error("Claude returned empty response for test case generation.");
  }
  let parsed;
  try {
    parsed = JSON.parse(responseText);
  } catch (err) {
    throw new Error("Claude returned invalid JSON for test case generation: " + responseText);
  }`;
data = data.replace(tcRegex, tcClaude);

// Remove the `const ai = getGeminiClient();` from each function since we don't need it passed around anymore
data = data.replace(/const ai = getGeminiClient\(\);\n/g, '');


fs.writeFileSync(file, data);
