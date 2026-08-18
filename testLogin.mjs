import { chromium } from 'playwright';
async function run() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  console.log("Navigating...");
  await page.goto('https://practicesoftwaretesting.com/#/auth/login', {waitUntil: 'networkidle'});
  
  console.log("Filling form...");
  await page.fill('[data-test="email"]', 'customer@practicesoftwaretesting.com');
  await page.fill('[data-test="password"]', 'welcome01');
  
  console.log("Submitting...");
  await page.click('[data-test="login-submit"]');
  
  console.log("Waiting for networkidle...");
  await page.waitForLoadState("networkidle", { timeout: 10000 }).catch(e => console.log(e.message));
  
  console.log("URL:", page.url());
  const title = await page.title();
  console.log("Title:", title);
  
  const html = await page.content();
  if (html.includes('customer@practicesoftwaretesting.com') || html.includes('Jane Doe') || html.includes('Jane') || html.includes('My account')) {
    console.log("Login SUCCESS, found user text.");
  } else {
    console.log("Could not find user text.");
    console.log(html.substring(0, 1000));
  }
  
  await browser.close();
}
run();
