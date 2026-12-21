import { defineRouteMiddleware } from "@astrojs/starlight/route-data";

// Keeps the latest-release VTK class pages out of search: their titles match
// the latest-dev pages, so results would list every class twice with nothing
// telling the versions apart.
export const onRequest = defineRouteMiddleware(({ locals }) => {
  const { entry } = locals.starlightRoute;
  if (entry.id.startsWith("api/vtk/release/")) {
    entry.data.pagefind = false;
  }
});
