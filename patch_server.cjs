const fs = require('fs');
const file = 'server.ts';
let data = fs.readFileSync(file, 'utf8');

data = data.replace(
  /import \{\n  analyzePrdWithGemini,\n  generateScenariosWithGemini,\n  generateLiveMappingsWithGemini,\n  generateApplicationAwareTestCasesWithGemini,\n\} from ".\/server\/geminiService.js";/g,
  `import {
  analyzePrd,
  generateScenarios,
  generateLiveMappings,
  generateApplicationAwareTestCases,
} from "./server/aiService.js";`
);

data = data.replace(/analyzePrdWithGemini/g, 'analyzePrd');
data = data.replace(/generateScenariosWithGemini/g, 'generateScenarios');
data = data.replace(/generateLiveMappingsWithGemini/g, 'generateLiveMappings');
data = data.replace(/generateApplicationAwareTestCasesWithGemini/g, 'generateApplicationAwareTestCases');

fs.writeFileSync(file, data);
