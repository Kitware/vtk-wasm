// TypeDoc plugin for the VTK class pages: keeps only the members each class
// declares, and its "Extends" link leads to the rest. With every subclass
// repeating its bases' members, the pages outgrow what Astro's content store
// can serialize. Also drops `$brands`, the type-level member that only gives
// the generated interfaces C++-like nominal typing.
import { Converter, ReflectionKind } from "typedoc";

export function load(app) {
  app.converter.on(Converter.EVENT_RESOLVE_END, (context) => {
    const { project } = context;
    const members = project.getReflectionsByKind(
      ReflectionKind.Property | ReflectionKind.Method | ReflectionKind.Accessor,
    );
    for (const member of members) {
      if (member.inheritedFrom || member.name === "$brands") {
        project.removeReflection(member);
      }
    }
  });
}
