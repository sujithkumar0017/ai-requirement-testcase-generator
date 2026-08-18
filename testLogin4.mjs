import { chromium } from 'playwright';
async function run() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  console.log("Loading login...");
  await page.goto('https://practicesoftwaretesting.com/#/auth/login', {waitUntil: 'networkidle'});
  
  await page.fill('[data-test="email"]', 'customer@practicesoftwaretesting.com');
  await page.fill('[data-test="password"]', 'welcome01');
  
  // Submit by simulating an Enter keypress in the password field instead of trying to find the button
  await page.press('[data-test="password"]', 'Enter');
  
  await page.waitForLoadState("networkidle", { timeout: 10000 }).catch(e => console.log(e.message));
  
  console.log("URL:", page.url());
  
  await browser.close();
}
run();
