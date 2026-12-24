import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const root = process.cwd();
const failures = [];

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory() && entry.name !== ".git" && entry.name !== "node_modules") return walk(full);
    return entry.isFile() && entry.name.toLowerCase().endsWith(".html") ? [full] : [];
  });
}

const htmlFiles = walk(root);
const requiredAssets = [
  "assets/emap-language-switcher.js",
  "assets/emap-theme-manager.js",
  "assets/emap-global-theme.css",
  "assets/emap-permanent-brand.css",
  "assets/emap-official-logo.jpg",
  "assets/emap-site-tools.js",
  "assets/emap-professional-header.css",
  "assets/emap-corporate-experience.css",
  "assets/site-search-pages.json",
  "sitemap.xml"
];

for (const asset of requiredAssets) {
  if (!fs.existsSync(path.join(root, asset))) failures.push("Missing global asset: " + asset);
}

const languageScriptPath = path.join(root, "assets/emap-language-switcher.js");
const themeScriptPath = path.join(root, "assets/emap-theme-manager.js");
const siteToolsScriptPath = path.join(root, "assets/emap-site-tools.js");
const professionalHeaderPath = path.join(root, "assets/emap-professional-header.css");
const searchManifestPath = path.join(root, "assets/site-search-pages.json");
const sitemapPath = path.join(root, "sitemap.xml");
const languageScript = fs.existsSync(languageScriptPath) ? fs.readFileSync(languageScriptPath, "utf8") : "";
const themeScript = fs.existsSync(themeScriptPath) ? fs.readFileSync(themeScriptPath, "utf8") : "";
const siteToolsScript = fs.existsSync(siteToolsScriptPath) ? fs.readFileSync(siteToolsScriptPath, "utf8") : "";
const professionalHeaderStyle = fs.existsSync(professionalHeaderPath) ? fs.readFileSync(professionalHeaderPath, "utf8") : "";

for (const [label, source] of [["language switcher", languageScript], ["theme manager", themeScript], ["site search and world clock", siteToolsScript]]) {
  if (source) {
    try { new vm.Script(source, { filename: label + ".js" }); }
    catch (error) { failures.push(label + " syntax error: " + error.message); }
  }
}

const languageMatch = languageScript.match(/LANGUAGE_CODES\s*=\s*\[([^\]]+)\]/);
const languageCount = languageMatch ? languageMatch[1].split(",").filter(Boolean).length : 0;
if (languageCount !== 13) failures.push("Expected 13 website language options; found " + languageCount);
if (!languageScript.includes("emap-global-theme.css") || !languageScript.includes("emap-theme-manager.js")) {
  failures.push("Global language loader must load the shared theme CSS and theme manager.");
}
if (!themeScript.includes('getElementById("emap-theme-toggle")') || !themeScript.includes("stopImmediatePropagation")) {
  failures.push("Global theme manager must mount a single accessible toggle and suppress legacy double-toggle handlers.");
}


if (!languageScript.includes("function ensureGlobalMetadata()") ||
    !languageScript.includes("function ensureResponsiveNavigation()") ||
    !languageScript.includes("function ensureImagePerformance()") ||
    !languageScript.includes("emap-global-header-auto-inner") ||
    !languageScript.includes("existingBrandText.indexOf(standardTagline)")) {
  failures.push("Global language loader must mount metadata, responsive navigation and image-performance safeguards.");
}
if (!languageScript.includes("emap-professional-header.css?v=20261214-enterprise6")) {
  failures.push("Global language loader must use the current corporate experience stylesheet version.");
}
if (!languageScript.includes("emap-corporate-experience.css?v=20261225-enterprise01")) {
  failures.push("Global language loader must load the shared corporate experience stylesheet.");
}
const corporateExperiencePath = path.join(root, "assets/emap-corporate-experience.css");
const corporateExperienceStyle = fs.existsSync(corporateExperiencePath)
  ? fs.readFileSync(corporateExperiencePath, "utf8")
  : "";
if (corporateExperienceStyle && (
    !corporateExperienceStyle.includes("Global Corporate Experience Standard v4.0") ||
    !corporateExperienceStyle.includes('body[data-theme="light"]') ||
    !corporateExperienceStyle.includes('body[data-theme="dark"]')
  )) {
  failures.push("Corporate experience stylesheet must provide verified Day/Night design tokens.");
}

const requiredHeaderRules = [
  "emap-global-header-auto-inner",
  ".topin>nav",
  "flex-wrap:nowrap",
  "grid-template-areas:\"brand nav actions\"",
  "@media(max-width:1279px)",
  "nav:not(.nav-links)>a",
  "white-space:nowrap",
  "overflow-wrap:normal",
  "word-break:normal"
];
for (const rule of requiredHeaderRules) {
  if (!professionalHeaderStyle.includes(rule)) failures.push("Professional header stylesheet is missing the responsive navigation rule: " + rule);
}

if (!languageScript.includes("emap-site-tools.js")) {
  failures.push("Global language loader must mount the internal website search and world clock tools.");
}

if (siteToolsScript) {
  for (const zone of [
    "Asia/Jakarta",
    "America/Los_Angeles",
    "America/Chicago",
    "America/New_York",
    "Europe/Berlin",
    "Asia/Singapore",
    "Africa/Johannesburg",
    "Europe/Moscow",
    "Asia/Tokyo"
  ]) {
    if (!siteToolsScript.includes(zone)) failures.push("World clock missing time zone: " + zone);
  }
  if (!siteToolsScript.includes("assets/site-search-pages.json?v=20261221-energycc02")) failures.push("Global site search must use the current cache-busted page manifest.");
  if (!siteToolsScript.includes("function runSearch()") || !siteToolsScript.includes("function updateClocks()")) {
    failures.push("Global site tools must provide both internal search and live world clock functions.");
  }
}

let searchPageCount = 0;
if (fs.existsSync(searchManifestPath)) {
  try {
    const manifest = JSON.parse(fs.readFileSync(searchManifestPath, "utf8"));
    const expectedSearchPages = htmlFiles
      .map((file) => path.relative(root, file).split(path.sep).join("/"))
      .filter((page) => page !== "preview.html" && !page.toLowerCase().endsWith("/404.html") && page.toLowerCase() !== "404.html")
      .sort();
    const pages = Array.isArray(manifest.pages) ? manifest.pages : [];
    searchPageCount = pages.length;
    if (manifest.version !== 2) failures.push("Internal search manifest must use version 2.");
    if (pages.length !== expectedSearchPages.length) {
      failures.push("Internal search manifest must index every public HTML page; expected " + expectedSearchPages.length + ", found " + pages.length + ".");
    }
    const invalidPages = pages.filter((page) =>
      typeof page !== "string" || page.startsWith("/") || page.includes("..") ||
      !fs.existsSync(path.join(root, page))
    );
    if (invalidPages.length) failures.push("Internal search manifest contains invalid or missing relative paths: " + invalidPages.join(", "));
    const duplicatePages = [...new Set(pages.filter((page, index) => pages.indexOf(page) !== index))];
    if (duplicatePages.length) failures.push("Internal search manifest contains duplicate pages: " + duplicatePages.join(", "));
    const expectedSet = new Set(expectedSearchPages);
    const actualSet = new Set(pages);
    const missingPages = expectedSearchPages.filter((page) => !actualSet.has(page));
    const stalePages = pages.filter((page) => !expectedSet.has(page));
    if (missingPages.length) failures.push("Internal search manifest is missing public pages: " + missingPages.join(", "));
    if (stalePages.length) failures.push("Internal search manifest includes pages outside the public HTML index: " + stalePages.join(", "));
    if (fs.existsSync(sitemapPath)) {
      const sitemapSource = fs.readFileSync(sitemapPath, "utf8");
      const sitemapUrls = sitemapSource.split("<loc>").slice(1).map((entry) => entry.split("</loc>")[0].trim());
      const expectedSitemapUrls = expectedSearchPages.map((page) => {
        if (page === "index.html") return "https://eramarindocorp-emap.github.io/eramarindo-corporation-website/";
        if (page.toLowerCase().endsWith("/index.html")) return "https://eramarindocorp-emap.github.io/eramarindo-corporation-website/" + page.slice(0, -"index.html".length);
        return "https://eramarindocorp-emap.github.io/eramarindo-corporation-website/" + page;
      });
      const sitemapSet = new Set(sitemapUrls);
      const expectedSitemapSet = new Set(expectedSitemapUrls);
      const missingSitemapUrls = expectedSitemapUrls.filter((url) => !sitemapSet.has(url));
      const staleSitemapUrls = sitemapUrls.filter((url) => !expectedSitemapSet.has(url));
      if (!sitemapSource.includes("<urlset") || !sitemapSource.includes("</urlset>")) failures.push("Sitemap XML is missing a valid urlset wrapper.");
      if (sitemapUrls.length !== expectedSitemapUrls.length) failures.push("Sitemap URL count does not match public page count; expected " + expectedSitemapUrls.length + ", found " + sitemapUrls.length + ".");
      if (new Set(sitemapUrls).size !== sitemapUrls.length) failures.push("Sitemap XML contains duplicate URLs.");
      if (missingSitemapUrls.length) failures.push("Sitemap XML is missing public pages: " + missingSitemapUrls.join(", "));
      if (staleSitemapUrls.length) failures.push("Sitemap XML contains URLs outside the public page index: " + staleSitemapUrls.join(", "));
    } else {
      failures.push("Missing sitemap.xml.");
    }
  } catch (error) {
    failures.push("Internal search manifest is not valid JSON: " + error.message);
  }
}
for (const file of htmlFiles) {
  const relative = path.relative(root, file).split(path.sep).join("/");
  const source = fs.readFileSync(file, "utf8");
  if (!source.includes("assets/emap-language-switcher.js")) failures.push(relative + ": missing global 13-language / branding / theme loader.");
  if (!/<title\b[^>]*>\s*[^<\s][\s\S]*?<\/title>/i.test(source)) failures.push(relative + ": missing a non-empty page title.");

  const visible = source
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (visible.length < 120) failures.push(relative + ": page body appears empty or incomplete (" + visible.length + " visible characters).");
}


const programPath = path.join(root, "human-capital-sdm-1-juta/index.html");
if (!fs.existsSync(programPath)) {
  failures.push("Missing Human Capital SDM 1 Juta program page.");
} else {
  const program = fs.readFileSync(programPath, "utf8");
  const chapterSections = [...program.matchAll(/<section\b([^>]*)>([\s\S]*?)<\/section>/gi)]
    .filter((match) => /\bclass=["'][^"']*\bchapter\b/.test(match[1]));
  const chapterNumbers = chapterSections
    .map((match) => {
      const kicker = match[2].match(/<div class=["']kicker["']>\s*BAB\s+(\d+)/i);
      return kicker ? Number(kicker[1]) : null;
    })
    .filter((number) => number !== null);
  const expectedChapters = Array.from({ length: 36 }, (_, index) => index + 1);
  if (chapterNumbers.length !== 36 || chapterNumbers.some((number, index) => number !== expectedChapters[index])) {
    failures.push("Human Capital program must contain BAB 01–36 in exact sequence; found " + chapterNumbers.join(",") + ".");
  }

  const ids = [...program.matchAll(/\bid=["']([^"']+)["']/g)].map((match) => match[1]);
  const duplicateIds = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
  if (duplicateIds.length) failures.push("Human Capital program has duplicate HTML IDs: " + duplicateIds.join(", "));

  const idSet = new Set(ids);
  const brokenAnchors = [...new Set([...program.matchAll(/href=["']#([^"']+)["']/g)]
    .map((match) => match[1]).filter((id) => !idSet.has(id)))];
  if (brokenAnchors.length) failures.push("Human Capital program has broken in-page anchors: " + brokenAnchors.join(", "));

  for (const required of [
    'href="#change-control"',
    'value="#change-control"',
    'href="#compensation"',
    'value="#compensation"',
    'id="programNavMobile"',
    'id="themeToggle"'
  ]) {
    if (!program.includes(required)) failures.push("Human Capital program missing required navigation/control marker: " + required);
  }

  if (/<a\b[^>]*\bdownload(?:\s|=|>)/i.test(program) || /<button\b[^>]*>[\s\S]{0,100}(?:download|unduh)/i.test(program)) {
    failures.push("Human Capital public page must not expose document download controls.");
  }

  const imageTags = [...program.matchAll(/<img\b([^>]*)>/gi)];
  const imagesWithoutAlt = imageTags.filter((match) => !/\balt=["'][^"']*["']/i.test(match[1]));
  if (imagesWithoutAlt.length) failures.push("Human Capital page contains images without alt text: " + imagesWithoutAlt.length);

  if (!program.includes("assets/emap-language-switcher.js") || !languageScript.includes('"ar"') || !languageScript.includes('"iw"') || !languageScript.includes("applyLanguageDirection") || !languageScript.includes("ensureLanguageDirection")) {
    failures.push("Human Capital page must load the shared 13-language experience with Arabic and Hebrew support.");
  }
}

const heritageVideoPath = path.join(root, "corporate-video-heritage-center/index.html");
const homepagePath = path.join(root, "index.html");
const spiritualAffairsPath = path.join(root, "spiritual-cultural-affairs/index.html");
if (!fs.existsSync(heritageVideoPath)) {
  failures.push("Missing Corporate Video & Heritage Center page for approved audiovisual assets.");
} else {
  const heritageVideoHtml = fs.readFileSync(heritageVideoPath, "utf8");
  const approvedVideoEmbed = "https://www.youtube-nocookie.com/embed/yeIT_zLctvg?rel=0&amp;playsinline=1";
  const embedCount = heritageVideoHtml.split(approvedVideoEmbed).length - 1;
  if (!heritageVideoHtml.includes('id="kasih-setia-mu-akan-mengikutiku"')) failures.push("Corporate Video & Heritage Center is missing the Kasih Setia-Mu feature anchor.");
  if (embedCount !== 1) failures.push("Kasih Setia-Mu video must be embedded exactly once in the heritage center; found " + embedCount + ".");
  if (!heritageVideoHtml.includes("Kasih Setia Mu Akan Mengikutiku")) failures.push("Featured video title must match the source title: Kasih Setia Mu Akan Mengikutiku.");
  if (!heritageVideoHtml.includes("Mazmur 23:6")) failures.push("Kasih Setia-Mu video entry must include its source-backed scripture reference.");
  if (!heritageVideoHtml.includes("youtube-nocookie.com")) failures.push("Featured video must use the privacy-enhanced YouTube embed host.");
}
if (fs.existsSync(homepagePath)) {
  const homepageHtml = fs.readFileSync(homepagePath, "utf8");
  if (!homepageHtml.includes("corporate-video-heritage-center/#kasih-setia-mu-akan-mengikutiku")) failures.push("Homepage is missing the direct Kasih Setia-Mu video feature link.");
}
if (fs.existsSync(spiritualAffairsPath)) {
  const spiritualHtml = fs.readFileSync(spiritualAffairsPath, "utf8");
  if (!spiritualHtml.includes("corporate-video-heritage-center/#kasih-setia-mu-akan-mengikutiku")) failures.push("Spiritual & Cultural Affairs page is missing the direct worship video link.");
}

const papuaPagePath = path.join(root, "papua-strategic-initiative/index.html");
if (fs.existsSync(papuaPagePath)) {
  const papuaHtml = fs.readFileSync(papuaPagePath, "utf8");
  const footerMatch = papuaHtml.match(/<footer\b[\s\S]*?<\/footer>/i);
  const footerHtml = footerMatch ? footerMatch[0] : "";
  const footerBrandMatch = footerHtml.match(/<a\b[^>]*class=["'][^"']*\bbrand\b[^"']*["'][^>]*>[\s\S]*?<\/a>/i);
  const footerBrand = footerBrandMatch ? footerBrandMatch[0] : "";
  const footerImages = footerBrand.match(/<img\b/gi) || [];
  if (!footerBrand) failures.push("Papua Strategic Initiative footer must contain one identifiable corporate brand lockup.");
  if (footerImages.length !== 1) failures.push("Papua Strategic Initiative footer brand must contain exactly one logo image; found " + footerImages.length + ".");
  if (!/src=["'][^"']*emap-official-logo\.jpg(?:\?[^"']*)?["']/i.test(footerBrand)) failures.push("Papua Strategic Initiative footer must use the official EMAP logo asset.");
  if (/class=["'][^"']*\bbrand-mark\b/i.test(footerBrand)) failures.push("Papua Strategic Initiative footer must not retain the legacy duplicate brand-mark emblem.");
}

console.log("Eramarindo global website standard");
console.log("HTML pages checked: " + htmlFiles.length);
console.log("Language options: " + languageCount);
console.log("Global assets checked: " + requiredAssets.length);
console.log("Global header navigation rules checked: " + 9);
console.log("Featured Eramarindo video integration checked: " + 1);
console.log("Public search pages indexed: " + searchPageCount);
console.log("Sitemap URLs checked: " + searchPageCount);
if (failures.length) {
  console.error("\nValidation failures:");
  for (const failure of failures) console.error(" - " + failure);
  process.exitCode = 1;
} else {
  console.log("PASS — all pages load the shared global experience and contain page content.");
}
