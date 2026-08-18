import fs from 'fs';
let code = fs.readFileSync('server/openAiService.ts', 'utf-8');

// The AI keeps trying to click 'id=link-59' or '#username'. We need to be more explicit about data-test attributes.
code = code.replace(
  `"selector": "For click/fill: ALWAYS use exact CSS selectors. Use 'data-test' if provided (e.g., '[data-test=nav-sign-in]'). Use ID if provided (e.g., '#email'). Otherwise use 'text='. For navigate: full URL.",`,
  `"selector": "For click/fill: ALWAYS prefer 'data-test' attribute selectors (e.g., '[data-test=\"nav-sign-in\"]', '[data-test=\"email\"]', '[data-test=\"password\"]', '[data-test=\"login-submit\"]'). If data-test is not available, use ID or text selectors. Do NOT guess selectors.",`
);

fs.writeFileSync('server/openAiService.ts', code);
