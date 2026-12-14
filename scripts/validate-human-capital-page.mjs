import fs from "node:fs";
import assert from "node:assert/strict";

const file = "human-capital-executive-search/index.html";
const html = fs.readFileSync(file, "utf8");
const lang = fs.readFileSync("assets/emap-language-switcher.js", "utf8");

const required = [
  "assets/emap-official-logo.jpg",
  "assets/emap-language-switcher.js",
  'id="strategy"', 'id="structure"', 'id="headhunting"', 'id="kpi"', 'id="roadmap"',
  'id="funnelChart"', 'id="weightChart"',
  "chart-fallback", "weight-fallback", "data-chart-ready", ".nav.open",
  "prefers-reduced-motion", "Executive Search", "Trinity Command Center"
];
for (const token of required) assert.ok(html.includes(token), \`Missing required Human Capital page feature: \${token}\`);

const ids = [...html.matchAll(/\\bid=["']([^"']+)["']/g)].map(m => m[1]);
assert.equal(ids.length, new Set(ids).size, "Duplicate HTML id detected");
const anchors = [...html.matchAll(/href="#([^"]+)"/g)].map(m => m[1]);
for (const anchor of anchors) assert.ok(ids.includes(anchor), \`Broken in-page anchor: #\${anchor}\`);
assert.ok(/@media\\s*\\(max-width:\\s*800px\\)/.test(html), "Missing tablet/mobile layout breakpoint");
assert.ok(/@media\\s*\\(max-width:\\s*520px\\)/.test(html), "Missing small-screen layout breakpoint");
assert.ok(lang.includes('"id", "en", "ar", "de", "fr", "zh-CN", "ja", "it", "iw", "es", "ko", "th", "hi"'), "13-language configuration changed or missing");
assert.ok(lang.includes('RTL_LANGUAGES = ["ar", "iw"]'), "Arabic/Hebrew RTL configuration missing");
assert.ok(!/candidate\\s*(?:name|email|phone|cv)|bank\\s*account|password/i.test(html), "Potential personal or credential data found in public page");
assert.ok(html.includes("Data kandidat") && html.includes("tidak dipublikasikan"), "Public/private data boundary notice missing");
console.log("Human Capital page validation passed: structure, navigation, responsive layout, charts, language configuration and public-data boundary.");
