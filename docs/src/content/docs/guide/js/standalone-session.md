---
title: "Standalone Session"
---

A standalone session runs everything in the browser: you create VTK objects, build a pipeline and render to a canvas, with no server. Create one from a [runtime](/vtk-wasm/guide/js/loading/):

```js
const session = runtime.createStandaloneSession();
const vtk = session.vtk;
```

[`session.vtk`](/vtk-wasm/api/vtk-wasm/kitware/vtk-wasm/classes/standalonesession/#vtk) is the namespace you create every object from: `vtk.vtkActor({ ... })` creates the C++ object and returns a proxy you use from JavaScript. The [Primer](/vtk-wasm/guide/js/primer/) shows how to work with these objects and render them. It gets the namespace from `await vtkwasm.ready`, which is the same object as `session.vtk`.

For a C++ API the namespace does not expose, [`session.native`](/vtk-wasm/api/vtk-wasm/kitware/vtk-wasm/classes/standalonesession/#native) gives you the underlying `vtkStandaloneSession`.

## Cleaning up

[`session.dispose()`](/vtk-wasm/api/vtk-wasm/kitware/vtk-wasm/classes/standalonesession/#dispose) frees the C++ session and every object it owns. This, not disposing the runtime, is what frees C++ memory. Sessions also support `using`, which disposes them at the end of the scope:

```js
using session = runtime.createStandaloneSession();
```
