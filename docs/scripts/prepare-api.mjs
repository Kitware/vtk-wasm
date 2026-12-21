// Generates the VTK class declarations that the "VTK classes" API pages are
// built from, using the latest VTK.wasm bundle mirrored on the `dist` branch.
//
// Writes, under docs/.api/:
//   vtk-classes.d.ts  the `vtk-wasm gen-types` output as a plain module
//   vtk-version.txt   the bundle's VTK version, shown in the sidebar
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const DIST_URL = "https://raw.githubusercontent.com/Kitware/vtk-wasm/dist/latest";
const MODULE_HEADER = 'declare module "@kitware/vtk-wasm" {';

const outDir = fileURLToPath(new URL("../.api/", import.meta.url));
const cli = fileURLToPath(new URL("../../bin/vtk-wasm.mjs", import.meta.url));
const declarationsFile = `${outDir}vtk-classes.d.ts`;

mkdirSync(outDir, { recursive: true });

const response = await fetch(`${DIST_URL}/wasm32.version`);
if (!response.ok) {
  throw new Error(`Could not fetch the VTK.wasm version: ${response.status}`);
}
const version = (await response.text()).trim();

execFileSync(
  process.execPath,
  [cli, "gen-types", "--url", `${DIST_URL}/vtk-wasm32-emscripten.tar.gz`, "--out", declarationsFile],
  { stdio: "inherit" },
);

// gen-types emits a module augmentation of @kitware/vtk-wasm. TypeDoc files
// augmentations under the augmented module, which is not an entry point of the
// VTK class pages, so unwrap the declarations into this file's own exports.
const source = readFileSync(declarationsFile, "utf-8");
const start = source.indexOf(MODULE_HEADER);
const end = source.lastIndexOf("}");
if (start === -1 || end < start) {
  throw new Error(`Unexpected gen-types output: no "${MODULE_HEADER}" block`);
}
writeFileSync(
  declarationsFile,
  source.slice(0, start) + source.slice(start + MODULE_HEADER.length, end),
);
writeFileSync(`${outDir}vtk-version.txt`, `${version}\n`);

console.log(`Prepared VTK ${version} class declarations in ${declarationsFile}`);
