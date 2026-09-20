import AdmZip from "adm-zip";
import { existsSync, mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const archive = resolve("calidry-static-site.zip");
const output = resolve("dist");

if (!existsSync(archive)) {
  throw new Error("calidry-static-site.zip is missing.");
}

rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
new AdmZip(archive).extractAllTo(output, true);
console.log("Calidry static website is ready in dist/");
