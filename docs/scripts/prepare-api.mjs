// Generates the VTK class declarations that the "VTK classes" API pages are
// built from, using the VTK.wasm bundles mirrored on the `dist` branch: the
// latest dev bundle, and the latest release once release bundles ship the
// type manifests `vtk-wasm gen-types` reads.
//
// Writes, under docs/.api/:
//   vtk-dev.d.ts       the latest dev bundle's classes
//   vtk-release.d.ts   the latest release's classes, when it has manifests
//   vtk-versions.json  { dev, release } VTK versions, release null if skipped
//   module-coverage.json  dev bundle manifests matched to VTK headers
import { generate, manifestsFromBundle, readBundleAsync } from "../../bin/vtk-wasm.mjs";
import { moduleCoverage } from "./module-coverage.mjs";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const MANIFEST_URL = "https://raw.githubusercontent.com/Kitware/vtk-wasm/dist/manifest.json";
const MODULE_HEADER = 'declare module "@kitware/vtk-wasm" {';

const outDir = fileURLToPath(new URL("../.api/", import.meta.url));

// TypeDoc expects the declarations outside the module augmentation.
function generateDeclarations(manifests, file) {
  const source = generate(manifests);
  const start = source.indexOf(MODULE_HEADER);
  const end = source.lastIndexOf("}");
  if (start === -1 || end < start) {
    throw new Error(`Unexpected gen-types output: no "${MODULE_HEADER}" block`);
  }
  writeFileSync(file, source.slice(0, start) + source.slice(start + MODULE_HEADER.length, end));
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
const manifests = manifestsFromBundle(await readBundleAsync(dev.urls.raw));
if (!manifests.size) {
  throw new Error(`The latest dev bundle (${dev.version}) has no type manifests`);
}
generateDeclarations(manifests, `${outDir}vtk-dev.d.ts`);
const coverage = moduleCoverage(dev.version, manifests);
writeFileSync(`${outDir}module-coverage.json`, JSON.stringify(coverage));
console.log(`Prepared VTK ${dev.version} (latest dev) class declarations`);

// Only the newest release is checked: older releases predate the manifests.
const [releaseVersion] = Object.keys(manifest.releases)
  .filter((version) => manifest.releases[version].wasm32)
  .sort(compareVersions)
  .reverse();
let release = null;
if (releaseVersion) {
  const bundleUrl = manifest.releases[releaseVersion].wasm32.urls.raw;
  const releaseManifests = manifestsFromBundle(await readBundleAsync(bundleUrl));
  if (releaseManifests.size) {
    generateDeclarations(releaseManifests, `${outDir}vtk-release.d.ts`);
    release = releaseVersion;
    console.log(`Prepared VTK ${release} (latest release) class declarations`);
  } else {
    console.log(`Skipped VTK ${releaseVersion} (latest release): its bundle has no type manifests`);
  }
}

writeFileSync(`${outDir}vtk-versions.json`, `${JSON.stringify({ dev: dev.version, release })}\n`);
