const fs = require('fs');

// 1. Create openAiService.ts based on claudeService.ts
let claudeData = fs.readFileSync('server/claudeService.ts', 'utf8');

let openaiData = claudeData.replace('import Anthropic from "@anthropic-ai/sdk";', 'import OpenAI from "openai";');
openaiData = openaiData.replace('let aiClient: Anthropic | null = null;', 'let aiClient: OpenAI | null = null;');

const initRegex = /function getClaudeClient\(\)[\s\S]*?return aiClient;\n}/m;
const openaiInit = `function getOpenAIClient(): OpenAI {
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
}`;
openaiData = openaiData.replace(initRegex, openaiInit);

const generateRegex = /async function generateContentWithClaude[\s\S]*?throw error;\n  }\n}/m;
const openaiGenerate = `async function generateContentWithOpenAI(prompt: string, maxTokens = 8192) {
  const ai = getOpenAIClient();
  try {
    const response = await ai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: "You are a specialized AI assistant. You must ONLY output valid JSON. Do not include markdown formatting like \`\`\`json or \`\`\`. Start immediately with { or [ and end with } or ]." },
        { role: "user", content: prompt }
      ],
      temperature: 0.1,
      max_tokens: maxTokens,
    });
    
    const text = response.choices[0]?.message?.content || "";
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
openaiData = openaiData.replace(generateRegex, openaiGenerate);

openaiData = openaiData.replace(/analyzePrdWithClaude/g, 'analyzePrdWithOpenAI');
openaiData = openaiData.replace(/generateScenariosWithClaude/g, 'generateScenariosWithOpenAI');
openaiData = openaiData.replace(/generateLiveMappingsWithClaude/g, 'generateLiveMappingsWithOpenAI');
openaiData = openaiData.replace(/generateApplicationAwareTestCasesWithClaude/g, 'generateApplicationAwareTestCasesWithOpenAI');
openaiData = openaiData.replace(/generateContentWithClaude/g, 'generateContentWithOpenAI');
openaiData = openaiData.replace(/Claude returned/g, 'OpenAI returned');

fs.writeFileSync('server/openAiService.ts', openaiData);

// 2. Update aiService.ts to use openAiService instead of claudeService
let aiData = fs.readFileSync('server/aiService.ts', 'utf8');

aiData = aiData.replace(/claudeService\.js/g, 'openAiService.js');
aiData = aiData.replace(/Claude/g, 'OpenAI');

fs.writeFileSync('server/aiService.ts', aiData);

// 3. Update .env.example
let envData = fs.readFileSync('.env.example', 'utf8');
envData = envData.replace(/ANTHROPIC_API_KEY=""/g, 'OPENAI_API_KEY=""');
if (!envData.includes('OPENAI_API_KEY')) {
  envData += '\nOPENAI_API_KEY=""\n';
}
fs.writeFileSync('.env.example', envData);

console.log("Migration to OpenAI completed.");
