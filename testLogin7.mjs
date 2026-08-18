import { chromium } from 'playwright';
async function run() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  console.log("Loading login...");
  await page.goto('https://practicesoftwaretesting.com/#/auth/login', {waitUntil: 'networkidle'});
  
  await page.waitForSelector('#email');
  await page.fill('#email', 'customer@practicesoftwaretesting.com');
  await page.fill('#password', 'welcome01');
  
  console.log("Clicking Login text");
  await page.click('input[type="submit"][value="Login"]');
  
  await page.waitForLoadState("networkidle", { timeout: 10000 }).catch(e => console.log(e.message));
  
  console.log("URL:", page.url());
  
  await browser.close();
}
run();
