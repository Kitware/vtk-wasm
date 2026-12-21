---
title: "VTK.wasm"
---

VTK.wasm compiles VTK C++ to [WebAssembly](https://webassembly.org/), so you can build new VTK applications for the web or port existing ones. They run in the browser sandbox, which suits applications that do not need full access to the host device.

Pick the guide that matches your background:

- [**C++ developers**](/vtk-wasm/guide/cpp/): build VTK and your own C++ code for the web with CMake and emscripten.
- [**JavaScript developers**](/vtk-wasm/guide/js/loading/): create 3D scenes from JavaScript with prebuilt VTK.wasm bundles.
- [**Python developers**](/vtk-wasm/guide/trame/): render in the browser from Python with trame, without writing C++ or JavaScript.
- [**Data viewer**](/vtk-wasm/guide/viewer/): embed a static 3D scene in a web page.

The guides use simple VTK code and only cover what is specific to WebAssembly. For VTK itself, see the [VTK examples](https://examples.vtk.org/site/), the [VTK API](https://vtk.org/doc/nightly/html/index.html) and [vtk.org](https://vtk.org/). For CMake, start with the [CMake tutorial](https://cmake.org/cmake/help/latest/guide/tutorial/index.html).
