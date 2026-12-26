import { chromium } from 'playwright';
import path from 'path';

const ARTIFACT_DIR = 'C:\\Users\\atend\\.gemini\\antigravity\\brain\\27641eba-3fb1-406d-8be2-c59d4a885b53';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function capture() {
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1
  });
  const page = await context.newPage();
  await page.goto('http://localhost:5173/');
  await page.waitForTimeout(500);

  // Scroll to trigger any reveals
  await page.evaluate(async () => {
    const scrollStep = 500;
    while (document.scrollingElement.scrollTop + window.innerHeight < document.scrollingElement.scrollHeight) {
      document.scrollingElement.scrollBy(0, scrollStep);
      await new Promise((r) => setTimeout(r, 50));
    }
    await new Promise((r) => setTimeout(r, 200));
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(500);

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, 'baseline_home_desktop.png'),
    fullPage: true
  });
  console.log('Saved baseline_home_desktop.png');

  await browser.close();
}

capture().catch(err => {
  console.error(err);
  process.exit(1);
});

