// Draws the link preview for LinkedIn, Slack and Teams: src/app/opengraph-image.png (1200 × 630).
// Usage: pnpm og-image [output path]. A picture rather than next/og, which only has Geist in one weight.
// The story and its score are the home page checker's "A vague one" example; if that score changes, change it here.
import { chromium } from "@playwright/test";

const out = process.argv[2] ?? "src/app/opengraph-image.png";
const circle = 2 * Math.PI * 42;
const reason = (text) => `<li><b><svg width="18" height="18" viewBox="0 0 18 18"><path d="M3 3l12 12M15 3L3 15" stroke="#b91c1c" stroke-width="3" stroke-linecap="round"/></svg></b>${text}</li>`;

const html = `<!doctype html><html lang="en"><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@500;600;700&display=block">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { width: 1200px; height: 630px; padding: 60px 60px 60px 64px; display: flex; justify-content: space-between; align-items: center;
    font-family: Geist, sans-serif; color: #fff; background: radial-gradient(circle at 78% 20%, #7c74ff, #4f46e5 48%, #3730a3); }
  .left { height: 100%; width: 550px; display: flex; flex-direction: column; justify-content: space-between; }
  .brand { display: flex; align-items: center; gap: 18px; font-size: 42px; font-weight: 600; letter-spacing: -1px; }
  h1 { font-size: 88px; font-weight: 700; line-height: 1; letter-spacing: -4px; }
  .free { font-size: 32px; font-weight: 600; color: #e0e7ff; }
  .card { width: 490px; padding: 36px 38px; border-radius: 32px; background: #fff; color: #18181b; box-shadow: 0 30px 70px rgba(23, 18, 90, .45); }
  .story { font-size: 31px; font-weight: 600; letter-spacing: -.8px; white-space: nowrap; }
  .score { display: flex; align-items: center; gap: 26px; margin: 26px 0 28px; }
  .band { display: flex; align-items: center; gap: 12px; padding: 10px 22px; border-radius: 99px; background: #fee2e2; color: #b91c1c; font-size: 32px; font-weight: 600; white-space: nowrap; }
  .band i { width: 14px; height: 14px; border-radius: 9px; background: #dc2626; }
  ul { list-style: none; display: grid; gap: 16px; }
  li { display: flex; align-items: center; gap: 16px; font-size: 29px; font-weight: 500; }
  li b { width: 40px; height: 40px; border-radius: 20px; background: #fee2e2; display: grid; place-items: center; flex: none; }
</style></head><body>
<div class="left">
  <div class="brand">
    <svg width="62" height="62" viewBox="0 0 24 24"><rect width="24" height="24" rx="7" fill="#fff"/><g fill="none" stroke-width="2" stroke-linecap="round"><path d="M6.5 15.5a5.5 5.5 0 0 1 11 0" stroke="#c7d2fe"/><path d="M6.5 15.5a5.5 5.5 0 0 1 8.4-4.7" stroke="#4f46e5"/></g><circle cx="12" cy="15.5" r="1.4" fill="#4f46e5"/></svg>
    Sprintwise
  </div>
  <h1>Is your story ready for the sprint?</h1>
  <p class="free">Free for Product Owners</p>
</div>
<div class="card">
  <p class="story">Make checkout fast and easy</p>
  <div class="score">
    <svg width="168" height="168" viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="none" stroke="#ececf0" stroke-width="10"/><circle cx="50" cy="50" r="42" fill="none" stroke="#dc2626" stroke-width="10" stroke-linecap="round" stroke-dasharray="${circle / 4} ${circle}" transform="rotate(-90 50 50)"/><text x="50" y="51" text-anchor="middle" dominant-baseline="central" font-size="36" font-weight="700" fill="#18181b">25</text></svg>
    <span class="band"><i></i>Not ready</span>
  </div>
  <ul>${reason("No acceptance criteria")}${reason("No named user")}${reason("Vague words")}</ul>
</div>
</body></html>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(html, { waitUntil: "networkidle" });
  if (!(await page.evaluate(() => document.fonts.check("700 88px Geist")))) throw new Error("The Geist font didn't load. Check the internet connection.");
  await page.screenshot({ path: out });
} finally {
  await browser.close();
}
