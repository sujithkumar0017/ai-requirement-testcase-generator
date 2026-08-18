import fs from 'fs';
let code = fs.readFileSync('server/openAiService.ts', 'utf-8');

// Update to ensure the exact text selector works since data-test="login-submit" is missing on this specific login button
code = code.replace(
  `- "selector" MUST be an exact CSS selector. ALWAYS prefer 'data-test' (e.g., '[data-test="login-submit"]'). If missing, use 'id' (e.g., '#email') or text selector (e.g., "text=Sign in"). Do NOT use 'id=...' format, use CSS '#...' format for IDs.`,
  `- "selector" MUST be an exact CSS selector. ALWAYS prefer 'data-test' (e.g., '[data-test="nav-sign-in"]'). If missing, use 'id' (e.g., '#email') or text selector (e.g., "text=Login"). Do NOT use 'id=...' format, use CSS '#...' format for IDs.`
);
fs.writeFileSync('server/openAiService.ts', code);
