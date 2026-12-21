// TypeDoc plugin: drops inherited members so each VTK class page lists only
// what the class declares, and its "Extends" link leads to the rest. With every
// subclass repeating its bases' members, the pages outgrow what Astro's content
// store can serialize.
import { Converter, ReflectionKind } from "typedoc";

export function load(app) {
  app.converter.on(Converter.EVENT_RESOLVE_END, (context) => {
    const { project } = context;
    const members = project.getReflectionsByKind(
      ReflectionKind.Property | ReflectionKind.Method | ReflectionKind.Accessor,
    );
    for (const member of members) {
      if (member.inheritedFrom) {
        project.removeReflection(member);
      }
    }
  });
}
