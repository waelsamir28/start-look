import { chromium } from 'playwright';
import fs from 'fs';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error' && !m.text().includes('net::')) errors.push(m.text()); });
await page.goto('http://localhost:4173', { waitUntil: 'networkidle', timeout: 60000 });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(900);
for (let y = 0; y < 14000; y += 450) { await page.evaluate(v => window.scrollTo({top:v,behavior:'instant'}), y); await page.waitForTimeout(55); }
await page.waitForTimeout(300);
// copy preview PNG (download fallback path)
await page.locator('#demo').scrollIntoViewIfNeeded();
await page.waitForTimeout(400);
let png = null;
const dl = page.waitForEvent('download', { timeout: 8000 }).catch(() => null);
await page.locator('#demo [data-floating-window] button[aria-label="نسخ المعاينة PNG"]').click();
const grab = await dl;
if (grab) { const p = await grab.path(); const stat = fs.statSync(p); png = { name: grab.suggestedFilename(), bytes: stat.size }; }
// opacity popover
await page.locator('#demo').hover();
await page.locator('#demo [data-floating-window] button[aria-label="الشفافية"]').click();
await page.waitForTimeout(300);
const opacityVisible = await page.locator('#demo').getByText('شفافية النافذة').count();
await page.locator('#demo .mock-shadow').screenshot({ path: '/tmp/final-opacity.png' });
// pdf viewer via toolbar
await page.keyboard.press('Escape');
await page.waitForTimeout(300);
await page.locator('#demo button:has-text("ملصق-الحملة.pdf")').last().click();
await page.waitForTimeout(900);
const pdfPage = await page.locator('#demo [data-floating-window]').getByText('صفحة').count();
await page.locator('#demo .mock-shadow').screenshot({ path: '/tmp/final-pdf.png' });
// archive expand
await page.locator('#demo button:has-text("الهوية.zip")').last().click();
await page.waitForTimeout(700);
await page.locator('#demo [data-floating-window] button').filter({ hasText: 'دليل-الهوية.pdf' }).count().catch(()=>{});
await page.locator('#demo .mock-shadow').screenshot({ path: '/tmp/final-zip.png' });
// light theme + settings appearance section
await page.locator('#settings').scrollIntoViewIfNeeded();
await page.locator('#settings button:has-text("المظهر")').first().click();
await page.locator('#settings button:has-text("نهاري")').first().click();
await page.waitForTimeout(600);
await page.locator('#settings .mock-shadow').screenshot({ path: '/tmp/final-light-appearance.png' });
// full page light
await page.evaluate(() => window.scrollTo({top:0,behavior:'instant'}));
await page.waitForTimeout(400);
await page.screenshot({ path: '/tmp/final-light-hero.png' });
// dark reset for shipping state
await page.locator('#settings').scrollIntoViewIfNeeded();
await page.locator('#settings button:has-text("ليلي")').first().click();
await page.waitForTimeout(300);
console.log(JSON.stringify({ png, opacityVisible, pdfPage, errors }));
await browser.close();
