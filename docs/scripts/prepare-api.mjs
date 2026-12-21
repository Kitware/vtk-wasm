// Generates the VTK class declarations that the "VTK classes" API pages are
// built from, using the VTK.wasm bundles mirrored on the `dist` branch: the
// latest dev bundle, and the latest release once release bundles ship the
// type manifests `vtk-wasm gen-types` reads.
//
// Writes, under docs/.api/:
//   vtk-dev.d.ts       the latest dev bundle's classes
//   vtk-release.d.ts   the latest release's classes, when it has manifests
//   vtk-versions.json  { dev, release } VTK versions, release null if skipped
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const MANIFEST_URL = "https://raw.githubusercontent.com/Kitware/vtk-wasm/dist/manifest.json";
const MODULE_HEADER = 'declare module "@kitware/vtk-wasm" {';
const NO_MANIFESTS = "No vtk*.json manifests found";

const outDir = fileURLToPath(new URL("../.api/", import.meta.url));
const cli = fileURLToPath(new URL("../../bin/vtk-wasm.mjs", import.meta.url));

// Runs gen-types on a bundle and unwraps its output. Returns false when the
// bundle has no type manifests; throws on any other failure.
function generateDeclarations(bundleUrl, file) {
  try {
    execFileSync(process.execPath, [cli, "gen-types", "--url", bundleUrl, "--out", file], {
      stdio: ["ignore", "inherit", "pipe"],
    });
  } catch (error) {
    const stderr = error.stderr?.toString() ?? "";
    if (stderr.includes(NO_MANIFESTS)) {
      return false;
    }
    process.stderr.write(stderr);
    throw error;
  }

  // gen-types emits a module augmentation of @kitware/vtk-wasm. TypeDoc files
  // augmentations under the augmented module, which is not an entry point of
  // the VTK class pages, so unwrap the declarations into this file's exports.
  const source = readFileSync(file, "utf-8");
  const start = source.indexOf(MODULE_HEADER);
  const end = source.lastIndexOf("}");
  if (start === -1 || end < start) {
    throw new Error(`Unexpected gen-types output: no "${MODULE_HEADER}" block`);
  }
  writeFileSync(file, source.slice(0, start) + source.slice(start + MODULE_HEADER.length, end));
  return true;
}

const compareVersions = (a, b) => {
  const [pa, pb] = [a, b].map((v) => v.split(".").map(Number));
  return pa.map((n, i) => n - pb[i]).find((d) => d !== 0) ?? 0;
};

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const response = await fetch(MANIFEST_URL);
if (!response.ok) {
  throw new Error(`Could not fetch the VTK.wasm bundle manifest: ${response.status}`);
}
const manifest = await response.json();

const dev = manifest.latest.wasm32;
if (!generateDeclarations(dev.urls.raw, `${outDir}vtk-dev.d.ts`)) {
  throw new Error(`The latest dev bundle (${dev.version}) has no type manifests`);
}
console.log(`Prepared VTK ${dev.version} (latest dev) class declarations`);

// Only the newest release is checked: older releases predate the manifests.
const [releaseVersion] = Object.keys(manifest.releases)
  .filter((version) => manifest.releases[version].wasm32)
  .sort(compareVersions)
  .reverse();
let release = null;
if (releaseVersion) {
  const bundleUrl = manifest.releases[releaseVersion].wasm32.urls.raw;
  if (generateDeclarations(bundleUrl, `${outDir}vtk-release.d.ts`)) {
    release = releaseVersion;
    console.log(`Prepared VTK ${release} (latest release) class declarations`);
  } else {
    console.log(`Skipped VTK ${releaseVersion} (latest release): its bundle has no type manifests`);
  }
}

writeFileSync(`${outDir}vtk-versions.json`, `${JSON.stringify({ dev: dev.version, release })}\n`);
