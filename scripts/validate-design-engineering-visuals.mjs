import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const pagePath = path.join(root, "design-engineering-department", "index.html");
const page = fs.readFileSync(pagePath, "utf8");
const requiredAssets = [
  "design-engineering-department/Platform Minyak Lepas Pantai Saat Senja-3.png",
  "design-engineering-department/Panorama Tambang Terbuka dan Truk Raksasa-5.png",
  "design-engineering-department/Perkebunan Hijau Saat Matahari Terbit-6.png",
  "design-engineering-department/Kompleks Industri dan Pelabuhan Saat Senja-7.png",
  "assets/images/design-engineering/engineering-sector-atlas.webp",
];
for (const asset of requiredAssets) {
  if (!fs.existsSync(path.join(root, asset))) throw new Error(`Missing local visual asset: ${asset}`);
  // Photographs beside this page are correctly referenced by filename in
  // page-relative CSS URLs; shared assets use an explicit ../assets path.
  const pageReference = asset.startsWith("assets/")
    ? "../" + asset
    : path.basename(asset);
  if (!page.includes(pageReference)) {
    throw new Error(`Page does not reference local visual asset: ${pageReference}`);
  }
}
const lifecycle = page.match(/<div class="value-chain-grid">([\s\S]*?)<\/div>\s*<h3>Engineering Interface/);
if (!lifecycle) throw new Error("Lifecycle visual grid not found.");
const cards = (lifecycle[1].match(/class="value-chain-card"/g) || []).length;
if (cards !== 3) throw new Error(`Expected 3 lifecycle cards, found ${cards}`);
for (const label of ["Upstream Management", "Midstream Management", "Downstream Management"]) {
  if (!lifecycle[1].includes(label)) throw new Error(`Missing lifecycle division: ${label}`);
}
for (const filename of [
  "Platform Minyak Lepas Pantai Saat Senja-3.png",
  "Panorama Tambang Terbuka dan Truk Raksasa-5.png",
  "Perkebunan Hijau Saat Matahari Terbit-6.png",
  "Kompleks Industri dan Pelabuhan Saat Senja-7.png",
]) {
  if (!page.includes(filename)) throw new Error(`Sector card does not reference verified local photograph: ${filename}`);
}
if (!page.includes("background-size:cover")) throw new Error("Sector photo cover sizing rule missing.");
if (!page.includes("../assets/images/design-engineering/engineering-sector-atlas.webp")) throw new Error("Repository-relative lifecycle image URL missing.");
if (!page.includes("@media(max-width:720px)")) throw new Error("Responsive mobile visual rule missing.");
if (!page.includes("emap-language-switcher.js") || !page.includes("emap-global-theme.css")) {
  throw new Error("Global language/theme integration missing.");
}
if (/url\(["']?https?:\/\//i.test(page) || /<img[^>]+src=["']https?:\/\//i.test(page)) {
  throw new Error("External image dependency detected on Design Engineering page.");
}
console.log("Design Engineering visual QA passed: local assets, 3 lifecycle divisions, responsive styles, global experience and no external image hosts.");
