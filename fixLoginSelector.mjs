import fs from 'fs';
let code = fs.readFileSync('server/explorationService.ts', 'utf-8');

// I notice Playwright keeps failing to find '[data-test="email"]'
// It seems the UI doesn't have these data-tests when we use the chromium engine here or it is slow to render.
// Let's change the wait to also include a specific check for the email field.
code = code.replace(
  `try { await page.waitForLoadState("networkidle", { timeout: 10000 }); } catch (e) {}
        try { await page.waitForTimeout(2000); } catch (e) {}`,
  `try { await page.waitForLoadState("networkidle", { timeout: 10000 }); } catch (e) {}
        try { await page.waitForTimeout(2000); } catch (e) {}
        try { await page.waitForSelector('input', { timeout: 5000 }); } catch (e) {}`
);
fs.writeFileSync('server/explorationService.ts', code);
