import { chromium } from 'playwright';
async function run() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  console.log("Loading login...");
  await page.goto('https://practicesoftwaretesting.com/#/auth/login', {waitUntil: 'networkidle'});
  
  await page.fill('[data-test="email"]', 'customer@practicesoftwaretesting.com');
  await page.fill('[data-test="password"]', 'welcome01');
  
  const buttons = await page.$$('input[type="submit"]');
  console.log("Found submit buttons:", buttons.length);
  for (const b of buttons) {
      console.log(await b.getAttribute('value'));
      await b.click();
  }
  
  await page.waitForLoadState("networkidle", { timeout: 10000 }).catch(e => console.log(e.message));
  
  console.log("URL:", page.url());
  
  await browser.close();
}
run();
