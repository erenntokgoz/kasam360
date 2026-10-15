const { chromium } = require('@playwright/test');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));
  await page.goto('http://localhost:1420/?e2e_owner=1#/floor');
  await page.waitForTimeout(2000);
  console.log('ERRORS:');
  errors.slice(0, 10).forEach((e) => console.log(' - ' + e.slice(0, 400)));
  await browser.close();
})();
