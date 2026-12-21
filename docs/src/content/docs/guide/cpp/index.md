---
title: "VTK.wasm for C++ developers"
---

Write parts of your application in C++ to speed up data processing, IO and rendering, or to reuse C++ libraries that used to run only outside the browser.

1. Build VTK for WebAssembly with emscripten by following [Building VTK for WebAssembly](https://docs.vtk.org/en/latest/advanced/build_wasm_emscripten.html#build-project).
2. Connect your C++ code to JavaScript with [Embind](/vtk-wasm/guide/cpp/embind/).
