import { chromium } from 'playwright';
async function run() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  console.log("Loading login...");
  await page.goto('https://practicesoftwaretesting.com/#/auth/login', {waitUntil: 'networkidle'});
  
  await page.waitForSelector('#email');
  await page.fill('#email', 'customer@practicesoftwaretesting.com');
  await page.fill('#password', 'welcome01');
  
  console.log("Clicking Login button by data-test");
  await page.click('[data-test="login-submit"]');
  
  await page.waitForLoadState("networkidle", { timeout: 10000 }).catch(e => console.log(e.message));
  
  console.log("URL:", page.url());
  
  await browser.close();
}
run();
