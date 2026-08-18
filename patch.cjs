const fs = require('fs');
const file = 'server/geminiService.ts';
let data = fs.readFileSync(file, 'utf8');
const replacement = `  return aiClient;
}

async function generateContentWithQuotaHandling(ai: GoogleGenAI, request: any) {
  try {
    return await ai.models.generateContent(request);
  } catch (error: any) {
    if (error?.status === 429 || (error?.message && error.message.toLowerCase().includes("quota"))) {
      throw new Error("Gemini API quota exceeded. Please try again after the quota resets.");
    }
    throw error;
  }
}
`;
data = data.replace('  return aiClient;\n}', replacement);
fs.writeFileSync(file, data);
