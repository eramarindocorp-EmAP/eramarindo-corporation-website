import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
import { chromium } from "playwright";

const file = "chasana-cash-management/index.html";
const html = fs.readFileSync(file, "utf8");
assert.match(html, /<!doctype html>/i, "HTML5 doctype missing");
assert.match(html, /<meta name="viewport"/i, "responsive viewport missing");
assert.match(html, /@media\s*\(max-width:\s*850px\)/, "tablet breakpoint missing");
assert.match(html, /@media\s*\(max-width:\s*560px\)/, "mobile breakpoint missing");
assert.match(html, /\[dir=rtl\]/, "RTL styles missing");
assert.doesNotMatch(html, /<a\b[^>]*\bdownload\b/i, "download link is not allowed");
assert.doesNotMatch(html, /<button\b[^>]*>\s*(Download|Export)/i, "download/export control is not allowed");

const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
assert.equal(ids.length, new Set(ids).size, "duplicate HTML id found");
const locales = [...html.matchAll(/<option value="([^"]+)"/g)].map(m => m[1]);
assert.deepEqual(locales, ["id","en","zh-CN","ar","ja","ko","de","fr","es","pt","ru","hi","ms"], "13 locale selector mismatch");
for (const match of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)) new vm.Script(match[1], { filename: file });

const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("http://127.0.0.1:4173/chasana-cash-management/", { waitUntil: "networkidle" });
  assert.equal(await page.locator("h1").count(), 1, "page heading missing");
  for (const width of [1440, 1024, 768, 390, 360]) {
    await page.setViewportSize({ width, height: 850 });
    await page.waitForTimeout(100);
    const dimensions = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth }));
    assert.ok(dimensions.document <= dimensions.viewport + 1, `horizontal overflow at ${width}px: ${JSON.stringify(dimensions)}`);
  }
  for (const locale of locales) {
    await page.selectOption("#language", locale);
    assert.equal(await page.locator("html").getAttribute("lang"), locale, `locale failed: ${locale}`);
  }
  assert.equal(await page.locator("html").getAttribute("dir"), "ltr");
  await page.selectOption("#language", "ar");
  assert.equal(await page.locator("html").getAttribute("dir"), "rtl");
  const before = await page.locator("body").getAttribute("data-theme");
  await page.locator("#theme").click();
  assert.notEqual(await page.locator("body").getAttribute("data-theme"), before, "theme toggle failed");
  assert.deepEqual(errors, [], "browser runtime errors found");
} finally {
  await browser.close();
}
console.log("CHASANA static, JavaScript, locale, theme, RTL and responsive checks passed.");
