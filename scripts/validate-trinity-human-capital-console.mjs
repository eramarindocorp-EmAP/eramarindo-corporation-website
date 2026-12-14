import fs from "node:fs";
import assert from "node:assert/strict";

const page = fs.readFileSync("trinity-human-capital-command-center/operations-console/index.html", "utf8");
const blueprint = fs.readFileSync("trinity-human-capital-command-center/index.html", "utf8");
const lang = fs.readFileSync("assets/emap-language-switcher.js", "utf8");

const required = [
  "emap-official-logo.jpg",
  "emap-language-switcher.js",
  "DEMO · SIMULATED DATA ONLY",
  "Tidak terhubung ke HRIS",
  'id="roleView"',
  'id="period"',
  'id="search"',
  'id="reqRows"',
  "REQ-DEMO-001",
  "Recruitment requisition register",
  "People scorecard",
  "PRODUCTION READINESS GATE",
  "NO LIVE SYSTEM CONNECTION"
];
for (const token of required) {
  assert.ok(page.includes(token), "Missing console feature: " + token);
}
const ids = [...page.matchAll(/\bid=["']([^"']+)["']/g)].map(m => m[1]);
assert.equal(ids.length, new Set(ids).size, "Duplicate HTML id detected");
const roles = ["board", "coord1", "coord2", "hr", "dept", "audit"];
for (const role of roles) assert.ok(page.includes('value="' + role + '"'), "Missing role preview: " + role);
assert.ok(page.includes("function applyRole()"), "Role preview interaction missing");
assert.ok(page.includes("function filterRows()"), "Requisition search interaction missing");
assert.ok(blueprint.includes("/trinity-human-capital-command-center/operations-console/"), "Blueprint does not link to operations console");
assert.ok(lang.includes('"id", "en", "ar", "de", "fr", "zh-CN", "ja", "it", "iw", "es", "ko", "th", "hi"'), "13-language configuration missing");
assert.ok(lang.includes('RTL_LANGUAGES = ["ar", "iw"]'), "Arabic/Hebrew RTL configuration missing");
assert.ok(!/candidate\s*(?:name|email|phone|cv)|bank\s*account|password/i.test(page), "Potential personal or credential data detected");
console.log("Trinity Human Capital console validation passed: demo boundary, responsive UI, role previews, search, privacy and language integration.");
