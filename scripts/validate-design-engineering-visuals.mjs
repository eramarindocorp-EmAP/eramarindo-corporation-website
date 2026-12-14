import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const pagePath = path.join(root, "design-engineering-department", "index.html");
const page = fs.readFileSync(pagePath, "utf8");
const requiredAssets = [
  "assets/images/design-engineering/engineering-sector-atlas.webp",
];
for (const asset of requiredAssets) {
  if (!fs.existsSync(path.join(root, asset))) throw new Error(`Missing local visual asset: ${asset}`);
  if (!page.includes(asset)) throw new Error(`Page does not reference local visual asset: ${asset}`);
}
const lifecycle = page.match(/<div class="value-chain-grid">([\s\S]*?)<\/div>\s*<h3>Engineering Interface/);
if (!lifecycle) throw new Error("Lifecycle visual grid not found.");
const cards = (lifecycle[1].match(/class="value-chain-card"/g) || []).length;
if (cards !== 3) throw new Error(`Expected 3 lifecycle cards, found ${cards}`);
for (const label of ["Upstream Management", "Midstream Management", "Downstream Management"]) {
  if (!lifecycle[1].includes(label)) throw new Error(`Missing lifecycle division: ${label}`);
}
if (!page.includes("background-size:200% 100%!important") && !page.includes("background-size:200% 100%")) throw new Error("Photo atlas sizing rule missing.");
if (!page.includes("../assets/images/design-engineering/engineering-sector-atlas.webp")) throw new Error("Repository-relative image URL missing.");
if (!page.includes("@media(max-width:720px)")) throw new Error("Responsive mobile visual rule missing.");
if (!page.includes("emap-language-switcher.js") || !page.includes("emap-global-theme.css")) {
  throw new Error("Global language/theme integration missing.");
}
if (/url\(["']?https?:\/\//i.test(page) || /<img[^>]+src=["']https?:\/\//i.test(page)) {
  throw new Error("External image dependency detected on Design Engineering page.");
}
console.log("Design Engineering visual QA passed: local assets, 3 lifecycle divisions, responsive styles, global experience and no external image hosts.");
