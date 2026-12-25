import path from "node:path";

const sources = import.meta.glob(
  [
    "../../../examples/**/*.{py,cpp,txt,html,js,ts,json,css}",
    "../../public/demo/*.{html,js}",
    "../../public/demo/cpp-app-1/*.html",
    "!**/{node_modules,build,dist}/**",
  ],
  { query: "?raw", import: "default", eager: true },
);
const sourcesByRepoPath = Object.fromEntries(
  Object.entries(sources).map(([key, text]) => [path.posix.join("docs/src/components", key), text]),
);

/**
 * Read the same example code for the site and its Markdown guides.
 * @param {string} file Path from the repository root.
 * @param {string} [region] Named region to extract instead of the whole file.
 * @returns {string} Source code without its trailing newline.
 */
export function snippet(file, region) {
  const source = sourcesByRepoPath[file];
  if (source === undefined) {
    throw new Error(`Snippet: no such file ${file}`);
  }

  const code = source.replace(/\n$/, "");
  if (!region) return code;
  const lines = code.split("\n");
  const marker = (kind) => new RegExp(`^\\s*(#|//)\\s*${kind}\\s+${region}\\s*$`);
  const start = lines.findIndex((line) => marker("region").test(line));
  const end = lines.findIndex((line) => marker("endregion").test(line));
  if (start === -1 || end < start) {
    throw new Error(`Snippet: no region "${region}" in ${file}`);
  }
  const body = lines.slice(start + 1, end);
  const indent = Math.min(...body.filter((line) => line.trim()).map((line) => line.search(/\S/)));
  return body.map((line) => line.slice(indent)).join("\n");
}
