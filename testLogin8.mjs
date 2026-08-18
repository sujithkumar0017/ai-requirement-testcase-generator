import { chromium } from 'playwright';
async function run() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  console.log("Loading home...");
  await page.goto('https://practicesoftwaretesting.com/', {waitUntil: 'networkidle'});
  
  console.log("Clicking Sign in...");
  await page.click('text=Sign in');
  
  console.log("Waiting for #email...");
  await page.waitForSelector('#email');
  
  console.log("Dumping buttons...");
  const handles = await page.$$('button, input[type=submit], input[type=button], .btn');
  for (const h of handles) {
    const text = await h.innerText();
    const id = await h.getAttribute('id');
    const dtest = await h.getAttribute('data-test');
    const val = await h.getAttribute('value');
    console.log(`Control: text="${text.trim()}", value="${val}", id=${id}, data-test=${dtest}`);
  }
  await browser.close();
}
run();
