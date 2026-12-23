import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, posix, resolve } from "node:path";

const reasonsPath = "Utilities/Marshalling/ignore_reasons.json";
const notApplicable = new Set([
  "deprecated",
  "is-internal",
  "is-redundant",
  "not-vtk-object",
  "serialization-infrastructure",
]);

// The weekly package version comes from the nightly stamp in vtkVersion.cmake.
// Use a temporary clone so a local VTK checkout can stay on its current branch.
function checkoutModules(root, version) {
  const [, year, month, day] = version.match(/^\d+\.\d+\.(\d{4})(\d{2})(\d{2})$/);
  const date = `${year}-${month}-${day}`;
  const git = (...args) =>
    execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
  const repository = process.env.VTK_SOURCE_DIR
    ? resolve(process.env.VTK_SOURCE_DIR)
    : "https://github.com/Kitware/VTK.git";
  git("clone", "--no-checkout", repository, ".");
  const stamps = git("log", "origin/master", "--first-parent", "--format=%cs %H", "--", "CMake/vtkVersion.cmake");
  const revision = stamps.split("\n").find((line) => line.startsWith(date))?.split(" ")[1];
  if (!revision) throw new Error(`Cannot locate VTK nightly stamp for ${version}`);

  git("checkout", "--quiet", "--detach", revision);
  const files = git("ls-files", "*/vtk.module").trim().split("\n");
  const read = (path) => readFileSync(join(root, path), "utf8");
  const stamp = read("CMake/vtkVersion.cmake");
  const actual = ["MAJOR", "MINOR", "BUILD"]
    .map((part) => stamp.match(new RegExp(`set\\(VTK_${part}_VERSION (\\d+)\\)`))[1])
    .join(".");
  if (actual !== version) throw new Error(`Expected VTK ${version}, found ${actual}`);

  const modules = [];
  for (const path of files) {
    const metadata = read(path).replace(/#.*/g, "");
    if (!/^INCLUDE_MARSHAL\s*$/m.test(metadata)) continue;
    const name = metadata.match(/^NAME\s+(\S+)/m)[1];
    modules.push({ name, dir: posix.dirname(path) });
  }
  return { modules, revision };
}

function classifyHeaders(root, path, manifests, ignored) {
  // Ignore comments on includes and the definitions in vtkWrappingHints.h.
  const source = readFileSync(join(root, path), "utf8")
    .replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|^\s*#.*$/gm, "");
  const hint = source.match(/\bVTK_MARSHAL(AUTO|MANUAL)\b/);
  const name = posix.basename(path, ".h");
  if (hint) {
    const mode = hint[1] === "AUTO" ? "Auto" : "Manual";
    // Common/Core/vtkTypeArrays.cmake expands each annotated array template
    // for all fixed-width numeric types, even if a bundle omits a manifest.
    let names = [name];
    if (path.endsWith(".h.in")) {
      const prefix = posix.basename(path, "TypedArray.h.in").replace(/^vtkAOS$/, "vtk");
      const types = [
        "Int8", "UInt8", "Int16", "UInt16", "Int32", "UInt32", "Int64", "UInt64", "Float32", "Float64",
      ];
      names = types.map((type) => `${prefix}Type${type}Array`);
    }
    return names.map((name) => ({ name, available: manifests.has(name), mode }));
  }
  if (path.endsWith(".h.in")) return [];
  const available = manifests.has(name);
  const entry = ignored.headers?.[path];
  if (available || !entry) return [{ name, available }];
  return [{
    name,
    available,
    reason: entry.reason,
    details: [ignored.reasons[entry.reason], entry.note].filter(Boolean).join(". "),
    excluded: notApplicable.has(entry.reason),
  }];
}

/**
 * @param {string} version Weekly VTK version from the bundle index.
 * @param {Map<string, object>} manifests Type manifests keyed by class name.
 * @returns {object} Source revision and per-module coverage for the bundle.
 */
export function moduleCoverage(version, manifests) {
  const root = mkdtempSync(join(tmpdir(), "vtk-coverage-"));
  try {
    const { modules, revision } = checkoutModules(root, version);
    const reasons = join(root, reasonsPath);
    const ignored = existsSync(reasons) ? JSON.parse(readFileSync(reasons, "utf8")) : {};
    const unmatched = new Set(manifests.keys());
    const coverage = modules.map(({ name, dir }) => {
      const classes = readdirSync(join(root, dir))
        .filter((file) => file.endsWith(".h") || file.endsWith("TypedArray.h.in"))
        .flatMap((file) => classifyHeaders(root, posix.join(dir, file), manifests, ignored))
        .sort((a, b) => a.name.localeCompare(b.name));
      for (const entry of classes) unmatched.delete(entry.name);
      const available = classes.filter((entry) => entry.available).length;
      const applicable = classes.filter((entry) => !entry.excluded).length;
      const status = !available ? "Unavailable" : available === applicable ? "Available" : "Partial";
      const percent = applicable ? (100 * available) / applicable : 0;
      return { name, classes, available, applicable, status, percent };
    });
    if (unmatched.size) {
      console.warn(`Unmatched VTK type manifests (${unmatched.size}): ${[...unmatched].sort().join(", ")}`);
    }
    return { version, revision, modules: coverage.sort((a, b) => a.name.localeCompare(b.name)) };
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}
