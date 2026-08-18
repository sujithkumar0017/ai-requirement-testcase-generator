import fs from 'fs';
let code = fs.readFileSync('server/openAiService.ts', 'utf-8');

code = code.replace(
  `"selector": "For click/fill: ALWAYS prefer 'data-test' attribute selectors (e.g., '[data-test=\"nav-sign-in\"]', '[data-test=\"email\"]', '[data-test=\"password\"]', '[data-test=\"login-submit\"]'). If data-test is not available, use ID or text selectors. Do NOT guess selectors.",`,
  `"selector": "For click/fill: ALWAYS prefer 'data-test' attribute selectors (e.g., '[data-test=\"nav-sign-in\"]', '[data-test=\"email\"]', '[data-test=\"password\"]'). If data-test is not available, use ID or text selectors like 'text=Login'. Do NOT guess selectors.",`
);
fs.writeFileSync('server/openAiService.ts', code);
