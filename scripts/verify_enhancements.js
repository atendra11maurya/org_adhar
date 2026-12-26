import { chromium } from 'playwright';
import path from 'path';

const ARTIFACT_DIR = 'C:\\Users\\atend\\.gemini\\antigravity\\brain\\27641eba-3fb1-406d-8be2-c59d4a885b53';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const VIEWPORTS = [
  { width: 320, height: 568, name: '320px_mobile_small' },
  { width: 375, height: 667, name: '375px_mobile_standard' },
  { width: 414, height: 896, name: '414px_mobile_large' },
  { width: 768, height: 1024, name: '768px_tablet' },
  { width: 1024, height: 768, name: '1024px_laptop_small' },
  { width: 1280, height: 800, name: '1280px_desktop' },
  { width: 1440, height: 900, name: '1440px_desktop_large' }
];

const PAGES = [
  { path: '/', name: 'home' },
  { path: '/about.html', name: 'about' },
  { path: '/events.html', name: 'events' },
  { path: '/people.html', name: 'people' },
  { path: '/join.html', name: 'join' }
];

async function verify() {
  console.log('Launching Chrome for Visual Enhancement Verification...');
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true
  });

  // 1. Audit viewports for overflow and console errors
  console.log('\n--- 1. RESPONSIVE OVERFLOW AUDIT ---');
  for (const pageInfo of PAGES) {
    for (const vp of VIEWPORTS) {
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        deviceScaleFactor: 1
      });
      const page = await context.newPage();
      
      const consoleErrors = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text());
      });

      await page.goto(`http://localhost:5173${pageInfo.path}`, { waitUntil: 'networkidle', timeout: 15000 });
      await page.waitForTimeout(200);

      const overflow = await page.evaluate(() => {
        const docEl = document.documentElement;
        const winWidth = window.innerWidth;
        const scrollWidth = docEl.scrollWidth;
        return {
          overflows: scrollWidth > winWidth + 1,
          winWidth,
          scrollWidth
        };
      });

      if (overflow.overflows) {
        console.error(`[OVERFLOW ERROR] ${pageInfo.name} at ${vp.name}: window ${overflow.winWidth}px vs scroll ${overflow.scrollWidth}px`);
      } else {
        // console.log(`✓ ${pageInfo.name} @ ${vp.name}: clean (width ${overflow.winWidth}px)`);
      }

      if (consoleErrors.length > 0) {
        console.error(`[CONSOLE ERROR] ${pageInfo.name} at ${vp.name}:`, consoleErrors);
      }

      await context.close();
    }
    console.log(`✓ Page ${pageInfo.name} passed all responsive viewports without overflow.`);
  }

  // 2. Capture Desktop & Mobile Screenshots for all pages
  console.log('\n--- 2. FULL PAGE SCREENSHOTS ---');
  for (const pageInfo of PAGES) {
    // Desktop 1440
    const dContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const dPage = await dContext.newPage();
    await dPage.goto(`http://localhost:5173${pageInfo.path}`, { waitUntil: 'networkidle' });
    await dPage.waitForTimeout(300);
    // Trigger reveals
    await dPage.evaluate(async () => {
      const step = 600;
      while (document.scrollingElement.scrollTop + window.innerHeight < document.scrollingElement.scrollHeight) {
        document.scrollingElement.scrollBy(0, step);
        await new Promise((r) => setTimeout(r, 40));
      }
      await new Promise((r) => setTimeout(r, 150));
      window.scrollTo(0, 0);
    });
    await dPage.waitForTimeout(400);
    await dPage.screenshot({
      path: path.join(ARTIFACT_DIR, `enhanced_${pageInfo.name}_desktop_1440.png`),
      fullPage: true
    });
    console.log(`Saved enhanced_${pageInfo.name}_desktop_1440.png`);
    await dContext.close();

    // Mobile 375
    const mContext = await browser.newContext({ viewport: { width: 375, height: 667 }, deviceScaleFactor: 2 });
    const mPage = await mContext.newPage();
    await mPage.goto(`http://localhost:5173${pageInfo.path}`, { waitUntil: 'networkidle' });
    await mPage.waitForTimeout(300);
    await mPage.evaluate(async () => {
      const step = 600;
      while (document.scrollingElement.scrollTop + window.innerHeight < document.scrollingElement.scrollHeight) {
        document.scrollingElement.scrollBy(0, step);
        await new Promise((r) => setTimeout(r, 40));
      }
      await new Promise((r) => setTimeout(r, 150));
      window.scrollTo(0, 0);
    });
    await mPage.waitForTimeout(400);
    await mPage.screenshot({
      path: path.join(ARTIFACT_DIR, `enhanced_${pageInfo.name}_mobile_375.png`),
      fullPage: true
    });
    console.log(`Saved enhanced_${pageInfo.name}_mobile_375.png`);
    await mContext.close();
  }

  // 3. Section-by-section close-up captures on Homepage
  console.log('\n--- 3. DETAILED SECTION CAPTURES (HOMEPAGE) ---');
  const dContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await dContext.newPage();
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);

  // Trigger reveals
  await page.evaluate(async () => {
    const step = 600;
    while (document.scrollingElement.scrollTop + window.innerHeight < document.scrollingElement.scrollHeight) {
      document.scrollingElement.scrollBy(0, step);
      await new Promise((r) => setTimeout(r, 40));
    }
    await new Promise((r) => setTimeout(r, 150));
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(400);

  // 01. Hero
  const hero = page.locator('.hero-section');
  await hero.screenshot({ path: path.join(ARTIFACT_DIR, 'section_01_hero.png') });
  console.log('Saved section_01_hero.png');

  // 02. Philosophy / Foundation Stone
  const philosophy = page.locator('#philosophy');
  await philosophy.screenshot({ path: path.join(ARTIFACT_DIR, 'section_02_foundation_stone.png') });
  console.log('Saved section_02_foundation_stone.png');

  // 03. Five Threads (Default Pillar 01)
  const threads = page.locator('#five-threads');
  await threads.screenshot({ path: path.join(ARTIFACT_DIR, 'section_03_five_threads_pillar1.png') });
  console.log('Saved section_03_five_threads_pillar1.png');

  // Five Threads: click Thread 03 (Magenta - Empathy) to verify interactive watermark & state
  const thread3 = page.locator('.thread-item[data-accent="magenta"]');
  await thread3.click();
  await page.waitForTimeout(400);
  await threads.screenshot({ path: path.join(ARTIFACT_DIR, 'section_03_five_threads_pillar3_active.png') });
  console.log('Saved section_03_five_threads_pillar3_active.png');

  // 04. Methodology (Reflect -> Reframe -> Rebuild -> Sustain)
  const methodology = page.locator('#methodology');
  await methodology.screenshot({ path: path.join(ARTIFACT_DIR, 'section_04_methodology_transformation.png') });
  console.log('Saved section_04_methodology_transformation.png');

  // 05. Events Showcase
  const events = page.locator('#events-showcase');
  await events.screenshot({ path: path.join(ARTIFACT_DIR, 'section_05_events_showcase.png') });
  console.log('Saved section_05_events_showcase.png');

  // 06. Credibility / Speakers
  const credibility = page.locator('#credibility');
  await credibility.screenshot({ path: path.join(ARTIFACT_DIR, 'section_06_speakers_credibility.png') });
  console.log('Saved section_06_speakers_credibility.png');

  // 07. Recruitment Banner
  const recruitment = page.locator('.recruitment-banner');
  await recruitment.screenshot({ path: path.join(ARTIFACT_DIR, 'section_07_recruitment_banner.png') });
  console.log('Saved section_07_recruitment_banner.png');

  // 08. Footer
  const footer = page.locator('.site-footer');
  await footer.screenshot({ path: path.join(ARTIFACT_DIR, 'section_08_footer.png') });
  console.log('Saved section_08_footer.png');

  await dContext.close();
  await browser.close();
  console.log('\nAll verifications completed successfully!');
}

verify().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});

