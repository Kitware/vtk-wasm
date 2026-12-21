---
title: "Loading VTK.wasm"
---

Everything starts with [`loadAsync(options)`](/vtk-wasm/api/vtk-wasm/kitware/vtk-wasm/functions/loadasync/). It loads the WebAssembly module and returns a [`VtkWasmRuntime`](/vtk-wasm/api/vtk-wasm/kitware/vtk-wasm/classes/vtkwasmruntime/), which creates sessions.

```js
import { loadAsync } from "@kitware/vtk-wasm";

const runtime = await loadAsync({
  url: "https://raw.githack.com/Kitware/vtk-wasm/dist/latest/vtk-wasm32-emscripten.tar.gz",
});
```

To get `loadAsync` onto your page, with a `<script>` tag or a bundler, see [Adding VTK.wasm to a Project](/vtk-wasm/guide/js/integration/).

## Options

The [API reference](/vtk-wasm/api/vtk-wasm/kitware/vtk-wasm/functions/loadasync/) lists every option with its type. The common ones:

- **`url`**: a directory or a `.tar.gz` bundle to load from. Leave it out when the module is already loaded by a script. `wasmBaseName` (default `"vtk"`) and `urlIsGzip` adjust how the bundle is found.
- **`rendering`**: `"webgl"` (default) or `"webgpu"`. WebGPU switches `exec` to `"async"`.
- **`exec`**: `"sync"` (default) or `"async"`. Async enables WebGPU and non-blocking calls, and needs browser support for [JavaScript Promise Integration (JSPI)](https://v8.dev/blog/jspi).
- **`print`** and **`printErr`**: receive the C++ `std::cout` and `std::cerr` output.

Runtimes are cached per `(url, wasmBaseName, rendering, exec)`: calling `loadAsync` again with the same options returns the same runtime instead of loading a second copy.

## Sessions

A runtime creates sessions, which hold the VTK objects:

```js
const session = runtime.createStandaloneSession();
const remote = runtime.createRemoteSession();
```

- A [standalone session](/vtk-wasm/guide/js/standalone-session/) creates and renders VTK objects entirely in the browser. This is the common case.
- A [remote session](/vtk-wasm/guide/js/remote-session/) mirrors a scene that a server owns. Use it when the data is large, produced on the server, or shared between clients. [trame](/vtk-wasm/guide/trame/) and the [data viewer](/vtk-wasm/guide/viewer/) use it.

[`runtime.dispose()`](/vtk-wasm/api/vtk-wasm/kitware/vtk-wasm/classes/vtkwasmruntime/#dispose) removes the runtime from the cache, but emscripten cannot free its memory before the page reloads. To free C++ memory, [dispose the sessions](/vtk-wasm/guide/js/standalone-session/#cleaning-up).
