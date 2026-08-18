import fs from 'fs';
let code = fs.readFileSync('server/explorationService.ts', 'utf-8');

code = code.replace(
  'try { await page.waitForLoadState("domcontentloaded", { timeout: 3000 }); await page.waitForTimeout(500); } catch (e) {}',
  'try { await page.waitForLoadState("networkidle", { timeout: 5000 }); } catch (e) {}'
);

// also let's modify the AI prompt to use data-test attributes if they exist, or use Playwright's getByRole
let aiCode = fs.readFileSync('server/openAiService.ts', 'utf-8');
aiCode = aiCode.replace(
  `"selector": "For click/fill: ALWAYS prefer 'text=' or '#' CSS selectors. Examples: 'text=Sign in', '#search-query', 'text=Add to cart'. Do NOT use 'id=' prefix. For navigate: full URL.",`,
  `"selector": "For click/fill: ALWAYS use the exact CSS selector based on the provided controls. Examples: '[data-test=login-submit]', '#email', 'text=Sign in'. For navigate: full URL.",`
);

fs.writeFileSync('server/explorationService.ts', code);
fs.writeFileSync('server/openAiService.ts', aiCode);
