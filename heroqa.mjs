import { chromium } from 'playwright';
const browser = await chromium.launch();
for (const [w,h,name,full] of [[1440,960,'hero-final',false],[390,844,'hero-mobile',false],[1440,960,'hero-mobile-menu',false]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto('http://localhost:4173', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(900);
  if (name === 'hero-mobile-menu') {
    await page.locator('header button[aria-label="القائمة"]').click();
    await page.waitForTimeout(400);
  }
  await page.screenshot({ path: `/tmp/${name}.png`, fullPage: full });
  await page.close();
}
await browser.close();
