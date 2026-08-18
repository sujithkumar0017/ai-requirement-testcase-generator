import fs from 'fs';
let code = fs.readFileSync('server/openAiService.ts', 'utf-8');

code = code.replace(
  `"selector": "For click/fill: ALWAYS prefer ID selectors (e.g., '#email', '#password'). If ID is not available or reliable, use 'data-test' or text selectors (e.g., 'text=Login'). Do NOT guess selectors.",`,
  `"selector": "For click/fill: YOU MUST ALWAYS prefer 'data-test' attribute selectors IF THEY EXIST in the control (e.g., '[data-test=\"nav-sign-in\"]', '[data-test=\"email\"]', '[data-test=\"password\"]'). If data-test is missing, use ID or text selectors like 'text=Login'. Do NOT guess selectors.",`
);
fs.writeFileSync('server/openAiService.ts', code);
