import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import { createStarlightTypeDocPlugin } from "starlight-typedoc";

const fromHere = (path) => fileURLToPath(new URL(path, import.meta.url));

// Written by scripts/prepare-api.mjs (npm run docs:api) next to the VTK class
// declarations it generates. `release` is null until a release bundle ships
// the type manifests, and its pages are left out until then.
const vtkVersionsFile = fromHere("./.api/vtk-versions.json");
const vtkVersions = existsSync(vtkVersionsFile)
  ? JSON.parse(readFileSync(vtkVersionsFile, "utf-8"))
  : { dev: "latest", release: null };
const vtkChannels = [
  { id: "release", label: "latest release", version: vtkVersions.release },
  { id: "dev", label: "latest dev", version: vtkVersions.dev },
].filter((channel) => channel.version);

const [wasmTypeDoc, wasmTypeDocSidebar] = createStarlightTypeDocPlugin();

export default defineConfig({
  site: "https://kitware.github.io",
  base: "/vtk-wasm",
  redirects: {
    "/api/vtk-wasm/": "/vtk-wasm/api/",
    "/api/vtk-wasm/readme/": "/vtk-wasm/api/",
    "/api/vtk-wasm/kitware/vtk-wasm/": "/vtk-wasm/api/kitware/vtk-wasm/",
    "/api/vtk-wasm/kitware/vtk-wasm/viewer/": "/vtk-wasm/api/kitware/vtk-wasm/viewer/",
    ...Object.fromEntries(
      vtkChannels.map(({ id }) => [`/api/vtk/${id}/readme/`, `/vtk-wasm/api/vtk/${id}/`]),
    ),
  },
  integrations: [
    {
      name: "vtk-release-api-fallback",
      hooks: {
        "astro:config:setup": ({ injectRoute }) => {
          if (!vtkVersions.release) {
            injectRoute({
              pattern: "/api/vtk/release/",
              entrypoint: fromHere("./src/api/vtk-release.astro"),
            });
          }
        },
      },
    },
    starlight({
      title: "VTK.wasm",
      description: "Guides and documentation around VTK.wasm",
      logo: { src: "./src/assets/logo.svg", replacesTitle: true },
      favicon: "/logos/favicon-32x32.png",
      customCss: ["./src/styles/custom.css"],
      lastUpdated: true,
      routeMiddleware: "./src/route-middleware.mjs",
      // Every heading link icon is an inline SVG; on ~1,700 API pages they
      // made up about half of the HTML.
      markdown: { headingLinks: false },
      social: [
        { icon: "github", label: "GitHub", href: "https://github.com/Kitware/vtk-wasm" },
      ],
      head: [
        {
          tag: "link",
          attrs: {
            rel: "apple-touch-icon",
            sizes: "196x196",
            href: "/vtk-wasm/logos/favicon-196x196.png",
          },
        },
        {
          tag: "script",
          attrs: { async: true, src: "https://www.googletagmanager.com/gtag/js?id=G-LLSX9WG6YK" },
        },
        {
          tag: "script",
          content: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-LLSX9WG6YK');`,
        },
      ],
      plugins: [
        wasmTypeDoc({
          entryPoints: [fromHere("../types/index.d.ts"), fromHere("../types/viewer.d.ts")],
          tsconfig: fromHere("../tsconfig.json"),
          output: "api/kitware",
          // Keep the readme so starlight-typedoc retains the module overview pages.
          typeDoc: {
            entryFileName: "index",
            excludeScopesInPaths: true,
            mergeReadme: true,
            readme: fromHere("./src/api/vtk-wasm.md"),
          },
          sidebar: { label: "vtk-wasm API" },
        }),
        // The VTK classes are left out of the sidebar: ~1,700 entries rendered
        // into every page. They are reached through search and their index page.
        ...vtkChannels.map(({ id, label, version }) => {
          const [vtkTypeDoc] = createStarlightTypeDocPlugin();
          return vtkTypeDoc({
            entryPoints: [fromHere(`./.api/vtk-${id}.d.ts`)],
            tsconfig: fromHere("./tsconfig.vtk-api.json"),
            output: `api/vtk/${id}`,
            typeDoc: {
              entryFileName: "index",
              name: `VTK ${version} (${label})`,
              // Every class is "defined in" the same generated file.
              disableSources: true,
              plugin: [fromHere("./scripts/typedoc-vtk-classes.mjs")],
            },
          });
        }),
      ],
      sidebar: [
        {
          label: "Introduction",
          items: [{ label: "Getting started", link: "/guide/" }],
        },
        {
          label: "For C++ developers",
          items: [
            { label: "Getting started", link: "/guide/cpp/" },
            { label: "Embind", link: "/guide/cpp/embind/" },
          ],
        },
        {
          label: "For JavaScript developers",
          items: [
            { label: "Loading VTK.wasm", link: "/guide/js/loading/" },
            { label: "Standalone Session", link: "/guide/js/standalone-session/" },
            { label: "Primer on VTK.wasm", link: "/guide/js/primer/" },
            { label: "Remote Session", link: "/guide/js/remote-session/" },
            { label: "TypeScript types", link: "/guide/js/typescript/" },
            { label: "Adding VTK.wasm to a Project", link: "/guide/js/integration/" },
          ],
        },
        {
          label: "For trame users",
          items: [
            { label: "Getting started", link: "/guide/trame/" },
            { label: "3D Widgets", link: "/guide/trame/widget/" },
            { label: "Method call", link: "/guide/trame/picking/" },
          ],
        },
        {
          label: "As a data viewer",
          items: [
            { label: "Getting started", link: "/guide/viewer/" },
            { label: "Generating data", link: "/guide/viewer/data/" },
          ],
        },
        {
          label: "API",
          items: [
            { label: "API reference", link: "/api/" },
            wasmTypeDocSidebar,
            ...vtkChannels.map(({ id, label, version }) => ({
              label: `VTK classes, ${label} (${version})`,
              link: `/api/vtk/${id}/`,
            })),
          ],
        },
        {
          label: "Roadmap",
          items: [
            { label: "Feature Status", link: "/roadmap/" },
            { label: "Module Availability", link: "/roadmap/modules/" },
          ],
        },
        { label: "Try", link: "/playground/" },
        { label: "News", link: "/news/" },
        { label: "Downloads", link: "/downloads/" },
        {
          label: "Resources",
          items: [
            { label: "AI agent index (llms.txt)", link: "/llms.txt" },
            { label: "Blogs", link: "https://www.kitware.com/blog/" },
            { label: "Issue Tracker", link: "https://github.com/Kitware/vtk-wasm/issues" },
            { label: "Webinars", link: "https://www.kitware.com/webinars/" },
            { label: "Services", link: "https://www.kitware.com/support" },
          ],
        },
      ],
    }),
  ],
});
