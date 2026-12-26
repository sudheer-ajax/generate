import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const appPackage = path.join(root, "appPackage");
const zipPath = path.join(appPackage, "gb-bank-loan-assistant.zip");

for (const file of ["manifest.json", "declarativeAgent.json", "ai-plugin.json", "color.png", "outline.png"]) {
  if (!existsSync(path.join(appPackage, file))) {
    throw new Error(`Missing ${file}. Run npm run icons first if the PNG files are absent.`);
  }
}

execFileSync("zip", ["-j", zipPath, "manifest.json", "declarativeAgent.json", "ai-plugin.json", "color.png", "outline.png"], {
  cwd: appPackage,
  stdio: "inherit",
});
console.log(`Created ${zipPath}`);
