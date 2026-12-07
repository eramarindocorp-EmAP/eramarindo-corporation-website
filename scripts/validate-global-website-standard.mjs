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
  "assets/emap-official-logo.jpg"
];

for (const asset of requiredAssets) {
  if (!fs.existsSync(path.join(root, asset))) failures.push("Missing global asset: " + asset);
}

const languageScriptPath = path.join(root, "assets/emap-language-switcher.js");
const themeScriptPath = path.join(root, "assets/emap-theme-manager.js");
const languageScript = fs.existsSync(languageScriptPath) ? fs.readFileSync(languageScriptPath, "utf8") : "";
const themeScript = fs.existsSync(themeScriptPath) ? fs.readFileSync(themeScriptPath, "utf8") : "";

for (const [label, source] of [["language switcher", languageScript], ["theme manager", themeScript]]) {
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

const loaderPath = "/eramarindo-corporation-website/assets/emap-language-switcher.js";
for (const file of htmlFiles) {
  const relative = path.relative(root, file).split(path.sep).join("/");
  const source = fs.readFileSync(file, "utf8");
  if (!source.includes(loaderPath)) failures.push(relative + ": missing global 13-language / branding / theme loader.");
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

console.log("Eramarindo global website standard");
console.log("HTML pages checked: " + htmlFiles.length);
console.log("Language options: " + languageCount);
console.log("Global assets checked: " + requiredAssets.length);
if (failures.length) {
  console.error("\nValidation failures:");
  for (const failure of failures) console.error(" - " + failure);
  process.exitCode = 1;
} else {
  console.log("PASS — all pages load the shared global experience and contain page content.");
}
