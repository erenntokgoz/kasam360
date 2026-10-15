const { chromium } = require('@playwright/test');

const THEMES = ['dark', 'light'];

const PAGES = [
  { name: 'floor', hash: '#/floor' },
  { name: 'pos', hash: '#/pos/tbl_01' },
  { name: 'owner', hash: '#/owner' },
];

(async () => {
  const browser = await chromium.launch();
  for (const theme of THEMES) {
    for (const pageDef of PAGES) {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      await page.goto(`http://localhost:1420/?e2e_owner=1${pageDef.hash}`);
      await page.evaluate((themeName) => {
        document.documentElement.setAttribute('data-theme', themeName);
      }, theme);
      await page.waitForTimeout(1500);
      await page.screenshot({ path: `docs/evidence/f17-${pageDef.name}-${theme}.png` });
      await page.close();
      console.log(`SHOT: ${pageDef.name}-${theme}`);
    }
  }
  await browser.close();
  console.log('SCREENSHOTS_OK');
})();
