import fs from 'fs';
let code = fs.readFileSync('server/openAiService.ts', 'utf-8');

code = code.replace(
  `- "selector" MUST be the exact 'id' (e.g., "id=btn-1") or a text selector (e.g., "text=Sign in") if id is not reliable.`,
  `- "selector" MUST be an exact CSS selector. ALWAYS prefer 'data-test' (e.g., '[data-test="login-submit"]'). If missing, use 'id' (e.g., '#email') or text selector (e.g., "text=Sign in"). Do NOT use 'id=...' format, use CSS '#...' format for IDs.`
);

fs.writeFileSync('server/openAiService.ts', code);
