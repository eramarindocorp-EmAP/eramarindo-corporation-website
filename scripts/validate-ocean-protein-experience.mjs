import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const root = process.cwd();
const failures = [];
const marineDir = path.join(root, "ocean-protein-industry");
const libraryPath = path.join(marineDir, "index.html");
const dashboardDir = path.join(marineDir, "oceansight-dashboard");
const dashboardPath = path.join(dashboardDir, "index.html");
const configPath = path.join(dashboardDir, "oceansight-config.js");
const integrationPath = path.join(dashboardDir, "oceansight-integration.js");
const languageSwitcherPath = path.join(root, "assets", "emap-language-switcher.js");

function fail(message) { failures.push(message); }
function read(file, label) {
  if (!fs.existsSync(file)) {
    fail("Missing " + label + ": " + path.relative(root, file));
    return "";
  }
  return fs.readFileSync(file, "utf8");
}
function validateScript(source, label) {
  try { new vm.Script(source, { filename: label }); }
  catch (error) { fail(label + " syntax error: " + error.message); }
}
function inspectHtml(source, label) {
  if (!/<title\b[^>]*>\s*[^<\s][\s\S]*?<\/title>/i.test(source)) fail(label + ": missing page title.");
  if (!source.includes("assets/emap-language-switcher.js")) fail(label + ": missing shared 13-language experience.");
  if (!source.includes("assets/emap-theme-manager.js")) fail(label + ": missing shared Day/Night theme manager.");
  if (!source.includes("emap-official-logo.jpg")) fail(label + ": missing official Eramarindo logo reference.");
  const ids = [...source.matchAll(/\bid=["']([^"']+)["']/g)].map(match => match[1]);
  const duplicates = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
  if (duplicates.length) fail(label + ": duplicate IDs: " + duplicates.join(", "));
  const idSet = new Set(ids);
  const brokenAnchors = [...new Set([...source.matchAll(/href=["']#([^"']+)["']/g)]
    .map(match => match[1]).filter(id => !idSet.has(id)))];
  if (brokenAnchors.length) fail(label + ": broken in-page anchors: " + brokenAnchors.join(", "));
  if (/<a\b[^>]*\bdownload(?:\s|=|>)/i.test(source)) fail(label + ": public page exposes a download link.");
  const images = [...source.matchAll(/<img\b([^>]*)>/gi)];
  images.forEach((match, index) => {
    if (!/\bsrc=["'][^"']+["']/i.test(match[1])) fail(label + ": image " + (index + 1) + " has no source.");
    if (!/\balt=["'][^"']*["']/i.test(match[1])) fail(label + ": image " + (index + 1) + " has no alt text.");
  });
  if (!/@media\s*\(/i.test(source)) fail(label + ": missing responsive CSS breakpoints.");
  return { ids, images: images.length };
}

const library = read(libraryPath, "Ocean Protein strategic library");
const dashboard = read(dashboardPath, "OceanSight dashboard");
const config = read(configPath, "OceanSight public configuration");
const integration = read(integrationPath, "OceanSight Trinity integration script");
const languageSwitcher = read(languageSwitcherPath, "Global 13-language switcher");

const libraryStats = inspectHtml(library, "ocean-protein-industry/index.html");
const dashboardStats = inspectHtml(dashboard, "ocean-protein-industry/oceansight-dashboard/index.html");

const chapters = [...library.matchAll(/<section\b([^>]*)>/gi)]
  .filter(match => /\bclass=["'][^"']*\bchapter\b/.test(match[1]));
if (chapters.length !== 20) fail("Ocean Protein library must contain 20 chapters; found " + chapters.length + ".");
if (!library.includes('id="facilityMap"')) fail("Ocean Protein library is missing the candidate facility map.");
if (!library.includes("Candidate for feasibility screening only")) fail("Marine locations must be labelled as feasibility candidates.");
if (!library.includes("images.unsplash.com")) fail("Ocean Protein library is missing its realistic marine imagery references.");

if (!dashboard.includes('id="oceanMap"')) fail("OceanSight dashboard is missing its marine map.");
if (!dashboard.includes('id="emap-language-control"') || !dashboard.includes('id="emap-language-switcher"')) fail("OceanSight dashboard must expose the shared language selector in its header.");
if (!dashboard.includes('id="oceanMapFallback"') || !library.includes('id="facilityMapFallback"')) fail("Marine maps must provide a readable fallback when map tiles or the map library fail.");
const requiredLanguages = ["id", "en", "ar", "de", "fr", "zh-CN", "ja", "it", "iw", "es", "ko", "th", "hi"];
for (const language of requiredLanguages) {
  if (!languageSwitcher.includes('"' + language + '"' )) fail("Global language switcher is missing configured language: " + language + ".");
}
if (!languageSwitcher.includes('var RTL_LANGUAGES = ["ar", "iw"]') || !languageSwitcher.includes("ensureLanguageDirection")) {
  fail("Global language switcher must retain Arabic/Hebrew right-to-left direction handling.");
}
if (!dashboard.includes("DATA GOVERNANCE NOTICE")) fail("OceanSight dashboard must visibly identify demonstration data.");
if (!dashboard.includes("DEMO")) fail("OceanSight dashboard must visibly identify demo status.");
if (!dashboard.includes("./oceansight-config.js") || !dashboard.includes("./oceansight-integration.js")) {
  fail("OceanSight dashboard must load its separate public config and integration modules.");
}
if (!/apiBaseUrl:\s*["']["']/.test(config)) {
  fail("OceanSight public config must remain unconfigured until an approved backend endpoint is supplied.");
}
if (/\b(api[_-]?key|client[_-]?secret|access[_-]?token)\s*[:=]\s*["'][^"']+["']/i.test(config)) {
  fail("OceanSight public config must not contain credentials or secrets.");
}
validateScript(config, "oceansight-config.js");
validateScript(integration, "oceansight-integration.js");
validateScript(languageSwitcher, "emap-language-switcher.js");
if (!integration.includes('credentials:"include"')) fail("Trinity API requests must use the authenticated session cookie.");
if (!integration.includes("response.status===401") || !integration.includes("response.status===403")) {
  fail("Trinity integration must handle unauthenticated and forbidden API responses.");
}
if (!integration.includes('cache:"no-store"')) fail("Trinity API responses must bypass browser caching.");
if (!integration.includes("sessionAuthorized")) fail("Trinity KPI refresh must be gated by a verified session.");
if (!integration.includes('"/audit/events?resource=oceansight&limit=12"')) {
  fail("Trinity integration must request the OceanSight audit event feed.");
}
if (libraryStats.images < 2) fail("Ocean Protein library should contain multiple supporting images.");
if (dashboardStats.images < 1) fail("OceanSight dashboard should display the official brand image.");

console.log("Eramarindo Ocean Protein / OceanSight quality gates");
console.log("Ocean Protein chapters: " + chapters.length);
console.log("Ocean Protein images: " + libraryStats.images);
console.log("OceanSight images: " + dashboardStats.images);
console.log("OceanSight integration modules: 2");
console.log("Configured languages: " + requiredLanguages.length + " (Arabic/Hebrew RTL checked)");
console.log("Map fallback panels: 2");
if (failures.length) {
  console.error("\nValidation failures:");
  for (const failure of failures) console.error(" - " + failure);
  process.exitCode = 1;
} else {
  console.log("PASS — marine library, dashboard, assets, demo boundary and Trinity client safeguards are valid.");
}
