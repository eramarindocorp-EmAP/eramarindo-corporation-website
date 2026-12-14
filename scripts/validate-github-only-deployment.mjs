import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const failures = [];

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory() && entry.name !== ".git" && entry.name !== "node_modules") return walk(full);
    return entry.isFile() ? [path.relative(root, full).split(path.sep).join("/")] : [];
  });
}

const files = walk(root);
const fileSet = new Set(files);

const forbiddenDeploymentFiles = [
  "vercel.json",
  "netlify.toml",
  "netlify.json",
  "wrangler.toml",
  "wrangler.json",
  "wrangler.jsonc",
  "firebase.json",
  ".firebaserc",
  "render.yaml",
  "fly.toml",
  "railway.json",
  "amplify.yml",
  "amplify.yaml"
];

for (const candidate of forbiddenDeploymentFiles) {
  if (fileSet.has(candidate)) failures.push("Alternative hosting configuration is not permitted: " + candidate);
}

for (const file of files) {
  if (/(^|\/)\.vercel\//i.test(file) || /(^|\/)\.netlify\//i.test(file)) {
    failures.push("Alternative hosting provider directory is not permitted: " + file);
  }
}

const workflowFiles = files.filter((file) => file.startsWith(".github/workflows/") && /\.ya?ml$/i.test(file));
if (!workflowFiles.length) failures.push("GitHub Actions workflow files are required for repository quality governance.");

const forbiddenActions = [
  /uses:\s*vercel\//i,
  /uses:\s*netlify\//i,
  /uses:\s*cloudflare\/wrangler-action/i,
  /uses:\s*FirebaseExtended\//i,
  /uses:\s*fly-apps\//i,
  /uses:\s*railwayapp\//i,
  /uses:\s*render-actions\//i
];

const forbiddenDeployCommands = [
  /\bvercel\s+(?:--prod|deploy)\b/i,
  /\bnetlify\s+deploy\b/i,
  /\bwrangler\s+pages\s+deploy\b/i,
  /\bfirebase\s+deploy\b/i,
  /\bamplify\s+publish\b/i,
  /\bflyctl?\s+deploy\b/i,
  /\brailway\s+up\b/i,
  /\brender\s+deploy\b/i
];

for (const file of workflowFiles) {
  const source = fs.readFileSync(path.join(root, file), "utf8");
  for (const pattern of forbiddenActions) {
    if (pattern.test(source)) failures.push("Alternative deployment action found in " + file + ": " + pattern);
  }
  for (const pattern of forbiddenDeployCommands) {
    if (pattern.test(source)) failures.push("Alternative production deployment command found in " + file + ": " + pattern);
  }
}

for (const packageFile of files.filter((file) => file.endsWith("package.json"))) {
  try {
    const manifest = JSON.parse(fs.readFileSync(path.join(root, packageFile), "utf8"));
    const scripts = manifest.scripts || {};
    for (const [name, command] of Object.entries(scripts)) {
      const value = String(command);
      if (forbiddenDeployCommands.some((pattern) => pattern.test(value))) {
        failures.push("Alternative hosting deploy script found in " + packageFile + " (" + name + ").");
      }
    }
  } catch (error) {
    failures.push("Invalid package manifest " + packageFile + ": " + error.message);
  }
}

const requiredFiles = [
  ".nojekyll",
  "README.md",
  "GITHUB-ONLY-WEBSITE-POLICY.md",
  ".github/workflows/website-experience-standard.yml",
  "scripts/validate-global-website-standard.mjs"
];
for (const required of requiredFiles) {
  if (!fileSet.has(required)) failures.push("Missing GitHub-only website governance file: " + required);
}

if (fileSet.has("CNAME")) {
  const cname = fs.readFileSync(path.join(root, "CNAME"), "utf8").trim();
  if (cname) {
    console.log("GitHub Pages custom domain configured: " + cname);
    console.log("Custom domains remain on GitHub Pages; they are not alternative hosts.");
  }
}

console.log("Eramarindo GitHub-only website governance");
console.log("Tracked files inspected: " + files.length);
console.log("GitHub Actions workflows inspected: " + workflowFiles.length);
console.log("Alternative hosting configuration files checked: " + forbiddenDeploymentFiles.length);
if (failures.length) {
  console.error("\nGitHub-only policy violations:");
  for (const failure of failures) console.error(" - " + failure);
  process.exitCode = 1;
} else {
  console.log("PASS — no alternative website hosting or deployment configuration detected.");
  console.log("PASS — GitHub repository, Actions and Pages remain the approved website platform.");
}
