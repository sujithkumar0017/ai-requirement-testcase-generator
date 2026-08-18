import { chromium } from 'playwright';
async function run() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('https://practicesoftwaretesting.com/#/auth/login', {waitUntil: 'networkidle'});
  const html = await page.content();
  console.log(html.substring(0, 500));
  // extract button
  const handles = await page.$$('button, input[type=submit], input[type=button], a, .btn');
  for (const h of handles) {
    const text = await h.innerText();
    const id = await h.getAttribute('id');
    const dtest = await h.getAttribute('data-test');
    console.log(`Control: text="${text.trim()}", id=${id}, data-test=${dtest}`);
  }
  await browser.close();
}
run();
