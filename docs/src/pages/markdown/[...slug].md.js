import { getCollection } from "astro:content";
import { snippet } from "../../components/snippet.js";

/**
 * Publish the guides and generated API pages that exist in this build.
 * @returns {Promise<Array>} Static Markdown routes and their source entries.
 */
export async function getStaticPaths() {
  const pages = await getCollection("docs", ({ id }) => /^(guide|api)(\/|$)/.test(id));
  const ids = new Set(pages.map(({ id }) => id));
  return pages.map(({ id, data, body, filePath }) => ({
    params: { slug: id },
    props: { title: data.title, text: markdown(body, filePath.endsWith(".mdx"), ids) },
  }));
}

/**
 * Flatten guide components and link to Markdown where available. Leave fenced examples intact.
 * @param {string} body Page text without frontmatter.
 * @param {boolean} mdx Whether the page uses MDX components.
 * @param {Set<string>} ids Pages with Markdown equivalents.
 * @returns {string} Markdown with fenced code in place of source snippets.
 */
function markdown(body, mdx, ids) {
  return body.split(/(^```[^\n]*\n[\s\S]*?^```$)/gm).map((part, index) => {
    if (index % 2) return part;
    const text = part
      .replace(/^:::(\w+)$/gm, "**$1:**")
      .replace(/^:::$/gm, "")
      .replace(/\]\(\/vtk-wasm\/([^#)]+)/g, (_, path) => {
        const id = path.replace(/\/$/, "");
        const target = ids.has(id) ? `markdown/${id}.md` : path;
        return `](${new URL(`/vtk-wasm/${target}`, import.meta.env.SITE)}`;
      });
    if (!mdx) return text;
    return text
      .replace(/^import .* from ".*";$/gm, "")
      .replace(/^<TabItem label="([^"]+)">$/gm, "**$1**")
      .replace(/^<\/?(?:Tabs|TabItem|iframe|div)\b.*$/gm, "")
      .replace(/\n{3,}/g, "\n\n")
      .replace(/^<Snippet (.*) \/>$/gm, (_, attrs) => {
        const { file, region, lang } = Object.fromEntries(
          Array.from(attrs.matchAll(/(\w+)="([^"]+)"/g), ([, key, value]) => [key, value]),
        );
        return `\`\`\`${lang ?? file.split(".").pop()}\n${snippet(file, region)}\n\`\`\``;
      });
  }).join("").trim();
}

/**
 * @param {import("astro").APIContext} context Static page data.
 * @returns {Response} Standalone Markdown with absolute documentation links.
 */
export function GET({ props }) {
  const { title, text } = props;
  return new Response(`# ${title}\n\n${text}\n`, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
