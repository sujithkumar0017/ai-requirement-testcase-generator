import { chromium } from 'playwright';
async function run() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  console.log("Loading login...");
  await page.goto('https://practicesoftwaretesting.com/#/auth/login', {waitUntil: 'networkidle'});
  
  const handles = await page.$$('input');
  for (const h of handles) {
    const id = await h.getAttribute('id');
    const dtest = await h.getAttribute('data-test');
    const type = await h.getAttribute('type');
    console.log(`Input: type=${type}, id=${id}, data-test=${dtest}`);
  }
  await browser.close();
}
run();
