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
assert.doesNotMatch(html, /<a\b[^>]*\bdownload\b/i, "download link is prohibited");
assert.doesNotMatch(html, /<button\b[^>]*>\s*(Download|Export)/i, "download/export control is prohibited");
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
assert.equal(ids.length, new Set(ids).size, "duplicate HTML id found");
const chapters = [...html.matchAll(/<section class="chapter" id="([^"]+)"/g)].map(m => m[1]);
assert.equal(chapters.length, 12, "expected 12 reader chapters");
assert.ok(chapters.includes("racidoa") && chapters.includes("regional"), "governance chapters missing");
const locales = [...html.matchAll(/<option value="([^"]+)"/g)].map(m => m[1]);
assert.deepEqual(locales, ["id","en","zh-CN","ar","ja","ko","de","fr","es","pt","ru","hi","ms"], "13 local language options mismatch");
for (const match of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)) {
  if (match[1].trim()) new vm.Script(match[1], { filename: file });
}

const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("http://127.0.0.1:4173/chasana-cash-management/", { waitUntil: "domcontentloaded" });
  await page.locator("#chasana-language").waitFor();
  assert.equal(await page.locator("main section.chapter").count(), 12);
  for (const width of [1440, 1024, 768, 390, 360]) {
    await page.setViewportSize({ width, height: 850 });
    await page.waitForTimeout(120);
    const size = await page.evaluate(() => ({ viewport: innerWidth, page: document.documentElement.scrollWidth }));
    assert.ok(size.page <= size.viewport + 1, `horizontal overflow at ${width}px: ${JSON.stringify(size)}`);
  }
  for (const locale of locales) {
    await page.selectOption("#chasana-language", locale);
    assert.equal(await page.locator("html").getAttribute("lang"), locale, `language switch failed: ${locale}`);
    assert.equal(await page.locator("main section.chapter h2").count(), 12);
  }
  assert.equal(await page.locator("html").getAttribute("dir"), "ltr");
  await page.selectOption("#chasana-language", "ar");
  assert.equal(await page.locator("html").getAttribute("dir"), "rtl");
  const themeButton = page.locator("#emap-theme-toggle");
  await themeButton.waitFor();
  const before = await page.locator("body").getAttribute("data-theme");
  await themeButton.click();
  await page.waitForFunction(old => document.body.getAttribute("data-theme") !== old, before);
  assert.deepEqual(errors, [], "browser runtime errors found");
} finally {
  await browser.close();
}
console.log("PASS: HTML structure, inline JavaScript, 13 locale controls, RTL, theme and 5 responsive viewports.");
