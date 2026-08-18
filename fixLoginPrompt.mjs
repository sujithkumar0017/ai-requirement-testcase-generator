import fs from 'fs';
let code = fs.readFileSync('server/openAiService.ts', 'utf-8');

// Also go back to ID's as the primary hint, it seems data-test is just not working reliably here
code = code.replace(
  `"selector": "For click/fill: ALWAYS prefer 'data-test' attribute selectors (e.g., '[data-test=\"nav-sign-in\"]', '[data-test=\"email\"]', '[data-test=\"password\"]'). If data-test is not available, use ID or text selectors like 'text=Login'. Do NOT guess selectors.",`,
  `"selector": "For click/fill: ALWAYS prefer ID selectors (e.g., '#email', '#password'). If ID is not available or reliable, use 'data-test' or text selectors (e.g., 'text=Login'). Do NOT guess selectors.",`
);
fs.writeFileSync('server/openAiService.ts', code);
