---
title: "Standalone Session"
---

A **standalone session** runs everything in the browser: you create VTK objects, build a pipeline, and render to a canvas — all client-side, with no server involved. This is the most common way to use VTK.wasm.

Create one from a [runtime](/vtk-wasm/guide/js/loading/):

```js
import { loadAsync } from "@kitware/vtk-wasm";

const BUNDLE = "https://raw.githack.com/Kitware/vtk-wasm/dist/latest/vtk-wasm32-emscripten.tar.gz";
const runtime = await loadAsync({url: BUNDLE });
const session = runtime.createStandaloneSession();

const vtk = session.vtk; // the namespace
```

## The `vtk` namespace

[`session.vtk`](/vtk-wasm/api/vtk-wasm/kitware/vtk-wasm/classes/standalonesession/#vtk) is the single object you create everything from. Calling `vtk.vtkActor({ ... })` instantiates the corresponding C++ class and returns a proxy you drive with plain JavaScript.

The interaction patterns — creating objects, reading and writing properties, calling methods, observers, and rendering to a `<canvas>` — are covered in the [Primer on VTK.wasm](/vtk-wasm/guide/js/primer/). The primer reaches the namespace through the annotation shortcut (`vtkwasm.ready`); `session.vtk` is the exact same namespace obtained explicitly.

## Cleaning up

When you are done, call [`session.dispose()`](/vtk-wasm/api/vtk-wasm/kitware/vtk-wasm/classes/standalonesession/#dispose) to free the underlying C++ session and every object it owns:

```js
session.dispose();
```

Sessions also implement `Symbol.dispose`, so a `using` declaration disposes automatically at the end of the scope:

```js
using session = runtime.createStandaloneSession();
// ... session.dispose() runs automatically here
```

Disposing a session is what actually reclaims C++ memory — see [Releasing a runtime](/vtk-wasm/guide/js/loading/#releasing-a-runtime) for why disposing the runtime is not enough.

## Escape hatch

If you need a C++ API that the namespace does not surface, [`session.native`](/vtk-wasm/api/vtk-wasm/kitware/vtk-wasm/classes/standalonesession/#native) exposes the raw `vtkStandaloneSession`. Prefer `session.vtk` for everyday use.

---

**Reference:** [`StandaloneSession`](/vtk-wasm/api/vtk-wasm/kitware/vtk-wasm/classes/standalonesession/) · [`VtkWasmRuntime`](/vtk-wasm/api/vtk-wasm/kitware/vtk-wasm/classes/vtkwasmruntime/)
