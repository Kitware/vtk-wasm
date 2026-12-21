---
title: "TypeScript types"
---

`@kitware/vtk-wasm` ships types for its runtime and session API: `loadAsync`, `StandaloneSession`, the proxy members and so on. The types of the VTK classes, every `session.vtk.vtkXxx(...)` and the objects it returns, are generated from the VTK.wasm bundle your app loads.

They are generated rather than shipped because they depend on the bundle: the package version is independent of the VTK version, and the class descriptions (`types/*.json`) ship inside the bundle and differ by VTK version and architecture.

:::note
Only the dated dev bundles include `types/*.json` so far. Release bundles do not.
:::

## Generate the declarations

Run `vtk-wasm gen-types` on the bundle you pass to [`loadAsync`](/vtk-wasm/guide/js/loading/):

```bash
npx vtk-wasm gen-types \
  --url https://raw.githack.com/Kitware/vtk-wasm/dist/latest/vtk-wasm32-emscripten.tar.gz \
  --out src/vtk-wasm.gen.d.ts
```

- `--url` takes a `.tar.gz` bundle, as a local path or an `http(s)` URL.
- `--in <dir>` reads already unpacked `types/*.json` files instead. Repeat it for several directories.
- `--out` defaults to `./vtk-wasm.gen.d.ts`.

Make sure your `tsconfig.json` `include` covers the output file (a file under `src/` usually is). No imports are needed where you use the types:

```ts
import { loadAsync } from "@kitware/vtk-wasm";

const runtime = await loadAsync({
  url: "https://raw.githack.com/Kitware/vtk-wasm/dist/latest/vtk-wasm32-emscripten.tar.gz",
});
const session = runtime.createStandaloneSession();

const cone = session.vtk.vtkConeSource({ resolution: 32 }); // typed vtkConeSource
cone.update(0);
const output = cone.getOutput(); // typed vtkPolyData
```

The generated file is a [module augmentation](https://www.typescriptlang.org/docs/handbook/declaration-merging.html#module-augmentation) of `@kitware/vtk-wasm` that adds every VTK class in the bundle to the `VtkNamespace` interface. Methods that can suspend return `Promise<T>`; see [Call methods](/vtk-wasm/guide/js/primer/#call-methods).

Without generated types, everything still compiles: `session.vtk.vtkAnything(...)` type-checks and returns a plain `vtkObject`, with the proxy members (`$id`, `$set`, `$observe`, ...) typed. You only lose the per-class checks.

## wasm32 and wasm64

The VTK build fixes the size of C++ integer types, so 32-bit integers become `number` and 64-bit integers become `bigint`. The wasm32 and wasm64 bundles therefore differ wherever 64-bit integers appear. If you ship both, generate the types from the one you use most.

## Subclasses and overloads

In the generated types, a parameter or property that takes a VTK object accepts that class and its subclasses, as in C++: a `vtkPolyDataMapper` is accepted where a `vtkMapper` is expected, and a `vtkRenderer` is rejected. TypeScript's structural typing alone would sometimes reject the subclass, because a subclass can redeclare an inherited method with a different signature.

One exception: assigning to such a property directly (`actor.mapper = mapper`) can still be rejected. Pass it to the constructor instead (`vtk.vtkActor({ mapper })`) or use `$set`.
