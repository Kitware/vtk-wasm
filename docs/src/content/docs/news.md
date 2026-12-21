---
title: "News"
---

## Defer render window resizes requested during a frame in the webgpu backend

__December 20, 2026__

The webgpu render window now defers a `SetSize()` that arrives while a frame is suspended on an asynchronous WebGPU call and applies it at the next `Render()`. Previously, the viewport and scissor of the in-flight frame changed while its attachments kept the old size, so WebGPU rejected the command buffer. See [vtk/vtk!14158](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14158) for details.

## Render volumes with the WebGPU backend in VTK.wasm

__December 19, 2026__

VTK.wasm now links _RenderingVolumeWebGPU_, so when you prefer the WebGPU backend, `vtkGPUVolumeRayCastMapper` hands out `vtkWebGPUVolumeRayCastMapper` instead of the OpenGL mapper and your volumes render. That mapper is also serializable now, letting you reach settings such as adaptive sampling and empty space skipping from JavaScript, including the per-port volume properties stored under `VolumeProperties`. See [vtk/vtk!14235](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14235) for details.

## 9.7.3 is now available!

__December 20, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.7.3"
```

The WASM bundle is available here:
1. [vtk-9.7.3-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/8503/download)
2. [vtk-9.7.3-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/8509/download)

## 9.7.20261220 is now available!

__December 20, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.7.20261220.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.7.20261220-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/8493/download)
2. [vtk-9.7.20261220-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/8494/download)

## Move serialization tests next to the classes they test

__December 19, 2026__

VTK now places serialization tests in the modules of the classes they cover, such as _CommonCore_, _CommonDataModel_, _RenderingCore_ and _ChartsCore_, so they run without requiring Python wrapping. A new `vtkTestSerDesSession` helper in _TestingCore_ sends an object between two independent marshal contexts, replacing the hand-written round-trip functions in existing C++ tests, while _SerializationManager_ keeps only the tests of `vtkObjectManager` itself. See [vtk/vtk!14216](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14216) for details.

## Extend WebGPU Slang customization with storage buffers, Python mappers and surface LIC

__December 19, 2026__

You can now feed arbitrary data arrays to Slang shader hooks as read-only or compute-filled storage buffers, draw instanced templates with explicit bounds, and let a mapper install its own shader property, including from pure Python through `VTKPythonMapperBase`. VTK also adds `vtkWebGPUSurfaceLIC`, which runs image-space line integral convolution on what Slang hooks write into the ids target, plus interactive fragment uniforms that take over while the desired update rate is high. See [vtk/vtk!14171](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14171) for details.

## Preserve scalar and backface opacity in composite rendering

__December 19, 2026__

`vtkCompositePolyDataMapper` now honors per-vertex, per-cell and lookup-table alpha as well as backface property opacity when rendering with the webgl2 backend, matching desktop OpenGL output. Previously, `vtkOpenGLLowMemoryBatchedPolyDataMapper` overrode the computed fragment opacity with the block opacity, even when no block opacity was set. See [vtk/vtk!14271](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14271) for details.

## Ship WebGPU support in VTK Python wheels

__December 18, 2026__

Installing VTK with `pip install vtk` now also pulls in `vtkdawn-binaries`, which provides Google's Dawn implementation of WebGPU. Until WebGPU becomes the default rendering backend, you can select it through the existing mechanisms, and importing _RenderingWebGPU_ points `VTK_WEBGPU_LIBRARY` at Dawn unless you already set that variable yourself. See [vtk/vtk!13981](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13981) for details.

## Speed up pixel read-back from WebGPU render windows

__December 18, 2026__

Reading pixels back from a `vtkWebGPURenderWindow` is now several times faster at every resolution, which speeds up `GetPixelData`, `GetRGBACharPixelData`, `vtkWindowToImageFilter`, screenshots, image regression tests and hardware selection. Unsigned char and selection id values now copy row by row, either as a block copy or a tight swizzle, instead of converting every component through a `std::function`. See [vtk/vtk!14191](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14191) for details.

## Skip presenting frames in hidden WebGPU render windows

__December 18, 2026__

A WebGPU render window with `ShowWindow` off no longer copies to its surface or presents, so rendering no longer waits for the display refresh; on an Apple M1 Max, a hidden window rendering a 130k triangle sphere went from 8.2 ms to 0.3 ms per frame. You still read pixels from the offscreen color attachment as before, presenting resumes once the window is shown, and custom surfaces, externally owned windows, and web builds behave as they did. See [vtk/vtk!14194](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14194) for details.

## Fix GLSL ES type errors in the volume ray cast shader

__December 18, 2026__

`vtkOpenGLGPUVolumeRayCastMapper` now compiles its shaders correctly under WebGL 2, so volumes using label map masks, isosurface or average-intensity blending, single-component 2D transfer functions, clipped voxel intensity shading, and opacity-derived normals render as expected. The generated GLSL now uses float literals and explicit `float()` conversions instead of relying on implicit int-to-float conversions that GLSL ES rejects. See [vtk/vtk!14234](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14234) for details.

## Speed up TestSkyboxBlurToggle by dropping image-based lighting

__December 18, 2026__

The _RenderingCore_ test `TestSkyboxBlurToggle` no longer enables image-based lighting or a physically based material, since neither is needed to verify skybox blur toggling, gradient backgrounds, or tone mapping. The test now runs in 0.45 s with OpenGL and 1.21 s with WebGPU, instead of 3.40 s and 5.76 s, and no longer times out on macOS x86_64. See [vtk/vtk!14227](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14227) for details.

## Clip actors sharing a mapper in their own model coordinates with the WebGPU backend

__December 18, 2026__

Actors that share a single mapper now apply clipping planes in their own model coordinates under the WebGPU backend, so each actor clips independently as expected. See [vtk/vtk!14248](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14248) for details.

## Ray cast WebGPU volumes from Slang

__December 17, 2026__

`vtkWebGPUVolumeRayCastMapper` now compiles its ray caster and cell classification from Slang when you enable Slang globally with `VTK_WEBGPU_SLANG=1` or request it through `vtkWebGPUShaderProperty`. The Slang programs render identically to the WGSL ones in every supported blend mode, and the mapper falls back to WGSL if a program fails to compile. See [vtk/vtk!14155](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14155) for details.

## Compile the WebGPU backend's own passes from Slang

__December 17, 2026__

The WebGPU backend now compiles its internal passes - background rendering, window presentation, depth readback, A-buffer resolve, cell-to-primitive conversion, culling, 2D context drawing, skybox and point cloud depth copies - from Slang, so `VTK_WEBGPU_SLANG=1` covers an entire frame instead of only mapper shaders. Each pass falls back to its WGSL source if the Slang compile fails, and `vtkWebGPUComputePass` gains `SetSlangShaderSource()` and `SetSlangShaderSourceFromPath()` along with shader rebuilding when the source changes. See [vtk/vtk!14154](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14154) for details.

## Use indexed draws for opaque triangle meshes in the webgpu backend

__December 16, 2026__

The webgpu backend now draws eligible opaque triangle meshes with indexed draws on devices that support `PrimitiveIndex`, reusing point attributes across triangles and deriving original cell IDs from the fragment primitive index. Devices, geometry, or rendering modes that cannot use indexed draws keep the existing rendering path, and each actor records the indexed-draw decision in its pipeline keys so command recording always matches the pipeline's vertex-input behavior. See [vtk/vtk!14108](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14108) for details.

## Composite translucent geometry through WebGPU render passes

__December 16, 2026__

Translucent geometry now draws correctly when a WebGPU renderer renders through render passes with deep framebuffer transparency enabled. `vtkWebGPUCameraPass` and `vtkWebGPUSSAAPass` now composite the A-buffer themselves, and `vtkWebGPUDeepFramebuffer` tracks its own allocation width so supersampled passes index fragments correctly. See [vtk/vtk!14173](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14173) for details.

## Slice images on the GPU with vtkWebGPUImageResliceMapper

__December 16, 2026__

VTK now provides `vtkWebGPUImageResliceMapper` in the new _RenderingImageWebGPU_ module, which uploads the image once as a 3D texture and computes the slice in the fragment shader. Because `vtkImageResliceMapper` now instantiates through the object factory, you get GPU reslicing automatically when you link _RenderingImageWebGPU_, and the mapper falls back to the CPU reslice whenever the shader cannot reproduce the same result. See [vtk/vtk!14087](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14087) for details.

## Render continuous cell boundaries in the WebGPU backend

__December 15, 2026__

Recovered edges of higher-order cells no longer look dashed in the WebGPU backend. `vtkRecoverGeometryWireframe` now preserves original point identity on its edge-flag array, and the WebGPU polydata mapper groups triangles into patches and strokes each patch boundary continuously, falling back to the previous per-triangle edges when device limits are exceeded. See [vtk/vtk!14067](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14067) for details.

## Report a missing WebGPU implementation instead of crashing

__December 15, 2026__

When the WebGPU implementation library cannot be loaded, the WebGPU render window now reports once that it cannot render and skips its frames instead of crashing on the first render. `vtkWebGPURenderer` skips device rendering, pixel reads return zeros with an error rather than hanging, and `vtkWebGPUConfiguration::ProcessEvents()` does nothing without an instance. See [vtk/vtk!14189](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14189) for details.

## Request a fallback software adapter in vtkWebGPUConfiguration

__December 15, 2026__

You can now set `ForceFallbackAdapter` on `vtkWebGPUConfiguration` to request the WebGPU implementation's software rasterizer, such as SwiftShader with Dawn, so rendering works on machines without a GPU. The environment variables `VTK_WEBGPU_BACKEND` and `VTK_WEBGPU_FORCE_FALLBACK_ADAPTER` select the backend and fallback adapter for new configurations without any code changes. See [vtk/vtk!14148](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14148) for details.

## Fix impostor vertex construction with MSVC

__December 15, 2026__

Impostor vertex construction now works correctly when VTK is built with MSVC, which fixes the failing WebGPU impostor rendering test. See [vtk/vtk!14186](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14186) for details.

## Update WebGPU polydata mapper inputs during rendering

__December 14, 2026__

`vtkWebGPUPolyDataMapper` now updates its producer's output port during GPU resource synchronization and tracks which mesh its buffers represent, so replacing the input or editing an upstream filter takes effect on the next render. Composite glyphs also upload instance data after the previous mesh's GPU resources are released, which keeps them visible and pickable when their scale or source mesh changes. See [vtk/vtk!14166](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14166) for details.

## Fix smeared label glyphs in vtkBatchedLabeledDataMapper under WebGPU backend

__December 14, 2026__

Labels drawn by `vtkBatchedLabeledDataMapper` now render correctly with the WebGPU backend, including the tick labels of grid axes. Previously, the label quads were drawn as a triangle strip, so the joining triangles spanned the glyph, background, and frame quads and smeared copies of the glyph atlas beside each label; they are now drawn as a triangle list. See [vtk/vtk!14190](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14190) for details.

## Fix composite block opacity in the WebGPU backend

__December 14, 2026__

Composite block opacity now behaves correctly in the WebGPU backend: explicit parent and leaf overrides replace the actor opacity, while blocks without an override inherit the current actor opacity, even when several actors share a mapper. Previously, block opacity could be ignored when scalar coloring was enabled, or applied twice on top of the actor opacity. See [vtk/vtk!14184](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14184) for details.

## Compile out unused WebGPU volume features for faster shader compilation

__December 14, 2026__

The WebGPU volume ray cast shader now tests its pipeline constants first, so code for features that no volume in a pipeline uses drops out instead of remaining in the shader. You get much faster shader compilation, especially on software adapters such as SwiftShader, with no change in rendering. See [vtk/vtk!14149](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14149) for details.

## Draw billboard text on the first frame with the webgpu backend

__December 14, 2026__

Billboard text, such as grid axes titles drawn with `vtkBillboardTextActor3D`, now appears in the very first frame rendered by the webgpu backend. The renderer re-checks for translucent geometry after props update, and placeholder buffers now match the binding sizes the shaders require, so the first frame no longer fails WebGPU validation. See [vtk/vtk!14193](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14193) for details.

## Fix composite block opacity in the WebGPU backend

__December 14, 2026__

Composite block opacity now behaves correctly in the WebGPU backend: explicit parent and leaf overrides replace the actor opacity, while blocks without an override follow the current actor opacity, even when several actors share a mapper. Previously, block opacity could be ignored when scalar coloring was enabled or applied twice on top of the actor opacity. See [vtk/vtk!14184](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14184) for details.

## Compile out unused WebGPU volume features for faster shader builds

__December 14, 2026__

The WebGPU volume ray cast shader now tests its pipeline constants before the runtime flags, so code for features that no volume in a pipeline uses is dropped at compile time. This cuts shader compilation time dramatically on software adapters, shortening the _RenderingVolumeWebGPU_ tests from 127 s to 25 s on SwiftShader with no change in rendering. See [vtk/vtk!14149](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14149) for details.

## Render billboard text on the first frame with the webgpu backend

__December 14, 2026__

Billboard text drawn with `vtkBillboardTextActor3D`, such as grid axes titles, now appears in the very first frame rendered by the webgpu backend. The renderer re-checks for translucent geometry after props update, and placeholder buffers now match the binding sizes the shaders require, so the first frame no longer fails validation. See [vtk/vtk!14193](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14193) for details.

## Fix back face normals in the WebGPU surface shaders

__December 12, 2026__

The WGSL and Slang surface shaders now negate a back face's normal and leave a front face's untouched, matching `vtkOpenGLPolyDataMapper`. Previously, normals were forced towards the camera, so lights other than a headlight lit surfaces from the wrong side near silhouettes and produced seams across translucent geometry. See [vtk/vtk!14005](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14005) for details.

## Add FXAA antialiasing to the WebGPU backend

__December 12, 2026__

You can now enable FXAA antialiasing in the WebGPU backend through the existing `vtkRenderer::UseFXAA` and `vtkFXAAOptions` APIs, which remain disabled by default. VTK applies the filter per renderer before volumes and overlays, preserving depth, selection, and normal-mode alpha, and it honors the same tuning and debug options as the OpenGL implementation. See [vtk/vtk!13998](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13998) for details.

## Shrink window size of WebGPU tube rendering tests

__December 12, 2026__

The `TestRenderLinesAsTubes` and `TestRenderLinesAsTubesOrthoCamera` tests now render in a 401x400 window instead of 800x800, which fits the macOS CI displays and exercises a non-power-of-two framebuffer. Both baselines are updated and these tests run again on `macos_arm64_webgpu`. See [vtk/vtk!14176](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14176) for details.

## Ray cast spheres and tubes in the WebGPU Slang path

__December 11, 2026__

Points rendered as spheres and lines rendered as tubes are now ray cast in the Slang path, so each fragment shades with a true normal, position and depth instead of a flat sprite approximation. Overlapping spheres no longer speckle, crossing tubes occlude one another correctly, and the coincident-topology offset now scales with the rasterized depth slope. See [vtk/vtk!14111](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14111) for details.

## Support hexagonal bokeh blur and skybox blurring in the WebGPU backend

__December 11, 2026__

You can now use `vtkHexagonalBokehBlurPass` and `vtkRenderer::SetSkyboxBlurEnabled()` with the WebGPU backend, which lets an environment map light your model without competing with it for attention. `vtkHexagonalBokehBlurPass` now lives in _RenderingCore_, so Python code must import it from `vtkmodules.vtkRenderingCore`, and WebGPU image processing passes such as blur and tone mapping can now share a single renderer. See [vtk/vtk!14082](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14082) for details.

## Composite stereo images on the GPU with the WebGPU backend

__December 11, 2026__

The WebGPU backend now supports red/blue, anaglyph, interlaced, Dresden, checkerboard, and horizontal split-viewport stereo. Each eye is cached in a texture and combined by a WGSL fragment pass directly into the color attachment, so the final image is ready before `RenderEvent` without reading pixels back to the CPU. See [vtk/vtk!14110](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14110) for details.

## Extend Slang shading to all WebGPU mappers

__December 11, 2026__

Every WebGPU mapper now honors the Slang shaders you set through `vtkWebGPUShaderProperty`, including the composite (batched) polydata mapper, `vtkWebGPUGlyph3DMapper`, `vtkWebGPUImageSliceMapper`, the batched labeled data mapper, `vtkWebGPUPolyDataMapper2D`, `vtkWebGPUImageMapper` and `vtkWebGPUComputePointCloudMapper`. Unlit programs accept every interface except `ILightingModel`, and by default nothing renders differently since the Slang programs match their WGSL counterparts. See [vtk/vtk!14153](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14153) for details.

## Improve WebGPU triangle rendering performance with fixed-function depth

__December 10, 2026__

The WebGPU backend now relies on rasterized depth for ordinary triangles instead of writing fragment depth, while still emitting explicit depth for rendering paths that need it, such as coincident topology resolution. Graphics pipelines are now cached per actor so that actors sharing a mapper can use different representations or shading, and coincident-topology offsets refresh when global settings change. See [vtk/vtk!14024](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14024) for details.

## Add SSAA pass support to the WebGPU backend

__December 10, 2026__

You can now apply subpixel supersampling antialiasing with the WebGPU backend. `vtkSSAAPass` now lives in _RenderingCore_ and dispatches to `vtkOpenGLSSAAPass` or `vtkWebGPUSSAAPass` through object factory overrides. See [vtk/vtk!13854](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13854) for details.

## Fix wasm unit tests that failed to preload data files

__December 10, 2026__

Several wasm unit tests now preload their data files correctly, so `TestCompositeDataOverlappingCells`, `TestComputeAMR3DVolume`, and `TestComputeHTG3DVolumeInterface` pass again. `TestCompositeDataOverlappingCells` no longer appears in the test exclusion list. See [vtk/vtk!14144](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14144) for details.

## Render volumes with your own renderer through vtkWebGPUExternalVolumeMapper

__December 10, 2026__

The new `vtkWebGPUExternalVolumeMapper` in _RenderingVolumeWebGPU_ lets you volume render your own data structures, such as octrees, AMR or unstructured meshes, on any device you like and hand VTK a premultiplied RGBA image that it blends over the opaque geometry. You observe `RenderEvent` to receive the current renderer, volume and viewport depth, then return a picture of any size with `SetImage()`; in Python, subclass `vtkmodules.util.vtkWebGPUVolumeMapper.VTKPythonWebGPUVolumeMapperBase` and override `RenderImage(renderer, volume)`. `vtkWebGPURenderer` now renders post-rasterization props at the end of each renderer's own render, so props on lower layers no longer draw over the layers above them. See [vtk/vtk!14136](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14136) for details.

## Enable marshalling for vtkOpenGLBillboardTextActor3D

__December 08, 2026__

You can now serialize and deserialize `vtkOpenGLBillboardTextActor3D`, which lets you drive billboard text labels from client-side state in VTK.wasm applications. See [vtk/vtk!14142](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14142) for details.

## Add tests for WebGPU render bundles with replaced textures

__December 08, 2026__

VTK now tests that replacing a texture's input after the first render re-records the WebGPU render bundle, so changes such as `vtkImageActor` slice updates appear on screen. The new `TestTextureReplacedInput` test runs on both backends, and `TestRenderBundleReuse` now covers a textured plane to confirm the bundle is re-recorded once and then reused. See [vtk/vtk!14014](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14014) for details.

## Warn once when a core render pass renders without a backend implementation

__December 08, 2026__

`vtkCameraPass`, `vtkClearRGBPass` and `vtkToneMappingPass` now live in _RenderingCore_ with an empty `Render()`, and they warn you once when that base implementation runs, naming the backend classes to derive from instead, such as `vtkOpenGLToneMappingPass` and `vtkWebGPUToneMappingPass`. You get the same warning when a pass is created without a rendering backend loaded. See [vtk/vtk!14117](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14117) for details.

## Fix stereo eye completion in WebGPU

__December 08, 2026__

Stereo rendering with the WebGPU backend now completes and submits the left eye before preparing the right eye, so post-rasterization props such as volumes render correctly instead of reusing stale state. The final frame is presented once, and mono rendering keeps its existing command sequence. See [vtk/vtk!14109](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14109) for details.

## Pass parameters and textures to Slang shaders in the WebGPU backend

__December 08, 2026__

Your custom Slang types for WebGPU polydata shading can now declare fields, and VTK binds them from the actor's custom uniforms and textures, just like OpenGL shader replacements. Set scalar, vector and matrix fields through `vtkWebGPUShaderProperty` custom uniforms, bind `Texture1D`/`Texture2D`/`Texture3D` and `SamplerState` fields with `vtkWebGPUShaderProperty::SetSlangTexture()` or `vtkProperty::SetTexture()`, and inspect the available parameters with `vtkWebGPUActor::GetSlangParameterSchema()`. See [vtk/vtk!14073](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14073) for details.

## Re-enable WebGPU rendering tests in CI

__December 08, 2026__

VTK now runs 29 previously excluded _RenderingCore_ and _RenderingLabel_ tests against the WebGPU backend, covering primitive rendering, glyphs, scalar coloring, picking, gradient backgrounds, image actors, window capture, and label clipping. Browser-specific exclusions remain for `TestCoincident` and `TestGlyph3DMapperPicking`. See [vtk/vtk!14138](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14138) for details.

## Improve superclass resolution for serialized data arrays

__December 07, 2026__

The serialization handler for `vtkDataArray` now builds the superclass names of concrete arrays such as `vtkFloatArray` more reliably. A new test also covers the common case where data arrays are reached as children of a render window rather than as direct children of the root object. See [vtk/vtk!14116](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14116) for details.

## Fix dark rims showing through points rendered as spheres with the WebGPU backend

__December 06, 2026__

Points rendered as spheres no longer leak the dark rims of occluded spheres through the ones in front when using the WebGPU backend. The coincident topology offset now derives its slope from the rasterized depth, as OpenGL's polygon offset does, so NaN depths from helper invocations in discarded fragments no longer corrupt neighboring pixels. See [vtk/vtk!14140](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14140) for details.

## Speed up volume rendering with the WebGPU ray cast mapper

__December 06, 2026__

`vtkWebGPUVolumeRayCastMapper` now renders faster through shader specialization with cached pipelines, GPU-side cell classification, empty-space skipping at fixed sample distances and in MIP/MinIP, gradient computation only when gradient opacity is enabled, and a single whole-volume 3D texture for volumes that fit in `BrickPoolSizeMB`. Images are unchanged, and shaded, MIP, transfer function edit and time series cases now match or beat the OpenGL mapper. See [vtk/vtk!14055](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14055) for details.

## 9.7.20261206 is now available!

__December 06, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.7.20261206.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.7.20261206-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/8442/download)
2. [vtk-9.7.20261206-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/8446/download)

## Volume render hyper tree grids and overlapping AMR with WebGPU

__December 04, 2026__

You can now volume render `vtkHyperTreeGrid` and `vtkOverlappingAMR` datasets with the new `vtkWebGPUHyperTreeGridMapper`, which converts the input into a GPU friendly brick structure and raymarches it in a compute shader. The implementation follows the ExaBricks approach from Wald et al., 2020, with a manually built BVH since WebGPU offers no ray tracing acceleration. See [vtk/vtk!14088](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14088) for details.

## Pass WebGPU Slang lights to SlangKit as physical irradiance

__December 01, 2026__

VTK now passes lights to SlangKit as physical irradiance (`LightSample.irradiance`) instead of radiance, so Phong, Lambert, and Cook-Torrance lighting models all agree on brightness. Default rendering looks the same, but if you wrote a custom `ILightingModel` that reads `light.radiance`, rename the field to `light.irradiance` and divide the diffuse term by π. See [vtk/vtk!14094](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14094) for details.

## Fix edge opacity, edge flags and edge color in the WebGPU backend

__December 01, 2026__

Surface and wireframe rendering in the WebGPU backend now honors edge opacity and polygon edge flags, including for composite meshes and later flag updates. Ordinary surface edges now use the requested color with pixel coverage matching OpenGL, while edges rendered as tubes keep their lighting. See [vtk/vtk!14084](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14084) for details.

## Update WebGPU textures in place when only pixel data changes

__November 28, 2026__

Editing the image of a `vtkTexture` in place and calling `Modified()` now updates what the WebGPU backend draws. New pixels are written into the existing GPU texture when its size, format, mip level count, sample count and usage are unchanged, which keeps bind groups valid and stops the GPU texture leak that occurred on every reload. See [vtk/vtk!14015](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14015) for details.

## 9.7.20261129 is now available!

__November 29, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.7.20261129.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.7.20261129-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/8415/download)
2. [vtk-9.7.20261129-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/8417/download)

## Upload replaced point and cell arrays in the WebGPU polydata mapper

__November 27, 2026__

The WebGPU polydata mapper now tracks which array it wrote at each offset of an attribute buffer and re-uploads when a different array replaces the previous one, not just when the array's MTime changes. This fixes precomputed animations, where swapping in a same-size `vtkPoints` or data array built before the first render previously left the old values on screen. See [vtk/vtk!14013](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14013) for details.

## Clear WebGPU attachments with render pass load operations

__November 27, 2026__

`vtkWebGPURenderer` now clears the color, selection-id and depth-stencil attachments through render pass load operations when a renderer erases a flat background over the whole window, instead of drawing a full-screen quad. You get noticeably lower GPU frame times at large window sizes, while gradient backgrounds, partial viewports, camera scissors and custom render passes still take the quad path and render identical images. See [vtk/vtk!14018](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14018) for details.

## Render triangle strips with the WebGPU backend

__November 27, 2026__

The WebGPU backend now renders triangle strips in `vtkPolyDataMapper` and `vtkCompositePolyDataMapper`, so meshes produced by filters like `vtkStripper` no longer show holes. Strips are triangulated in the same compute pass as polygons and keep their cell id, which preserves cell data, hardware selection and wireframe edges; textures set through `vtkProperty::SetTexture()` are also honored now. See [vtk/vtk!13977](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13977) for details.

## Build WebGPU polydata shaders from Slang

__November 25, 2026__

`vtkWebGPUPolyDataMapper` can now build its shaders from a Slang program compiled at runtime by _RenderingSlang_, instead of its WGSL template. You opt in per prop through `vtkWebGPUShaderProperty` with `UseSlangOn()`, supply your own module with `SetSlangModule()` or `LoadSlangModule()`, and pick an implementation for an interface such as `IShaderHooks`, `IMaterial` or `ILightingModel` with `SetSlangSpecialization()`; `SetGlobalUseSlang()` or the `VTK_WEBGPU_SLANG=1` environment variable enables it everywhere. See [vtk/vtk!14017](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14017) for details.

## Support tone mapping in the WebGPU backend

__November 25, 2026__

You can now apply `vtkToneMappingPass` with the WebGPU backend, which keeps bright highlights from PBR surfaces and environment lighting from clipping in the 8-bit color attachment. The pass moved out of _RenderingOpenGL2_ so both backends share it, and `TestToneMappingPass` renders against the same baseline on each. See [vtk/vtk!14031](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14031) for details.

## Configure WebGPU transparency budgets from C++ and Python

__November 24, 2026__

You can now configure the initial A-buffer pool size, node-pool memory ceiling and per-pixel resolve limit for WebGPU transparency from both C++ and Python, with capacity changes refreshing buffer bindings and cached render bundles. Asynchronous feedback reports fragment loss and grows the pool within application and device limits, while `RenderWithCheckedDeepFramebuffer()` waits for that feedback and retries recoverable overflow before capture. See [vtk/vtk!14020](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14020) for details.

## Allow expected error output in WebAssembly tests

__November 24, 2026__

The WebAssembly test harness now offers a per-test opt-in for expected error output, so tests like
`TestShaderCompilationMessages` that deliberately log shader errors no longer fail prematurely.
Logging stays enabled, and nonzero exits, JavaScript exceptions, and rejected promises still fail the test.
See [vtk/vtk!14033](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14033) for details.

## Fix growing state of unchanged data arrays during serialization

__November 23, 2026__

Serializing an unchanged data array no longer appends duplicate superclass names to its cached state. Previously, the state grew on every pass, so every unchanged array appeared modified and was re-sent at each update. See [vtk/vtk!14003](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14003) for details.

## 9.7.20261122 is now available!

__November 22, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.7.20261122.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.7.20261122-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/8386/download)
2. [vtk-9.7.20261122-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/8387/download)

## Add hardware accelerated volume mapper for structured datasets in the webgpu backend

__November 20, 2026__

You can now render structured datasets as volumes with the webgpu backend using a hardware accelerated GPU ray cast mapper. It supports isosurface rendering, slice planes, clipping with multiple volumes, model transform matrices, and AMR volumes. See [vtk/vtk!13573](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13573) for details.

## Render background textures with backface support in the WebGPU backend

__November 19, 2026__

The WebGPU renderer now draws mono and stereo background textures, correctly handles premultiplied alpha, and honors the `ShowTexturesOnBackface` property. Changes to texture inputs and properties now take effect after the first render.
See [vtk/vtk!13993](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13993) for details.

## Fix stale cell IDs in WebGPU selections when preceding cell counts change

__November 19, 2026__

The WebGPU topology cache now accounts for the cell-ID offset and rebuilds when it changes, so adding vertex or line cells to a `vtkPolyData` no longer leaves stale polygon IDs in the selection buffer. See [vtk/vtk!14023](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/14023) for details.

## Add RenderingSlang module to compile Slang shaders to WGSL

__November 16, 2026__

VTK now provides the _RenderingSlang_ module, whose `vtkSlangShaderManager` compiles Slang shaders to WGSL through the SlangKit library, reporting bindings, uniform block layouts and parameter schemas from reflection. Enable it with the new `VTK_USE_SLANG` option, which requires WebGPU on a non-Emscripten platform and SlangKit 0.1 or newer; when disabled, the module still builds but reports that SlangKit is unavailable. See [vtk/vtk!13980](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13980) for details.

## Emit valid WGSL texture types for every sample type

__November 09, 2026__

VTK now generates a complete WGSL texture type for each sample type, so a depth texture becomes `texture_depth_2d` instead of an invalid sampled type parameter. Previously only the float sample type produced a valid declaration, while sint, uint and depth emitted types that WGSL does not define. The polydata mappers use this at all three shader generation sites; see [vtk/vtk!13869](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13869) for details.

## Fix backface colors and opaque occlusion in the webgpu backend

__November 09, 2026__

Back-facing triangles now correctly use the actor's backface material in the webgpu backend, and transparency resolution discards fragments hidden behind opaque geometry before compositing. See [vtk/vtk!13972](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13972) for details.

## Add debugging aids for WebGPU PBR shading

__November 09, 2026__

You can now inspect individual PBR shading terms in the webgpu backend by calling `vtkWebGPURenderer::SetPBRDebugView()`, which displays albedo, normals, roughness, metallic, ambient occlusion, emissive, F0, N.V, direct lighting, or the diffuse and specular image based lighting instead of the shaded color. Setting the `VTK_WEBGPU_PBR_DUMP_DIR` environment variable additionally writes the textures that `vtkWebGPUEnvironmentMap` generates as PFM files, and a new developer guide in _RenderingWebGPU_ documents the material data layout and shader assembly. See [vtk/vtk!13976](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13976) for details.

## Add 2D context rendering support to the webgpu backend

__November 09, 2026__

VTK now implements `vtkContextDevice2D` for the webgpu backend, so you can draw 2D
lines, polygons, images, sprites, and text with charts and context items in webgpu
render windows. See [vtk/vtk!13789](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13789) for details.

## Add vtkWebGPUUniforms for custom shader uniforms

__November 08, 2026__

The WebGPU backend now provides `vtkWebGPUUniforms`, so custom vertex and fragment uniforms set on a shader property are stored instead of discarded with a "not overridden" warning. Values follow the same rules as `vtkOpenGLUniforms`: array setters stay distinct from scalar and vector ones, a uniform keeps its type, unsigned char colors are normalized to [0, 1], and matrices are stored row by row. Note that nothing in the WebGPU backend reads these values yet; see [vtk/vtk!13928](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13928) for details.

## 9.7.20261108 is now available!

__November 08, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.7.20261108.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.7.20261108-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/8325/download)
2. [vtk-9.7.20261108-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/8329/download)

## Improve WGSL shader diagnostics in the webgpu backend

__November 06, 2026__

The webgpu backend now reports clearer WGSL shader compilation diagnostics, making it easier to pinpoint errors in shader source. See [vtk/vtk!13862](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13862) for details.

## Support physically-based rendering with image-based lighting in the WebGPU backend

__November 05, 2026__

You can now use `vtkProperty::SetInterpolationToPBR()` with the WebGPU backend, which brings it to parity with the OpenGL backend. The shading model, image-based lighting, and material textures all follow the OpenGL implementation. See [vtk/vtk!13788](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13788) for details.

## 9.7.2 is now available!

__November 04, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.7.2"
```

The WASM bundle is available here:
1. [vtk-9.7.2-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/8293/download)
2. [vtk-9.7.2-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/8296/download)

## Fix window resizing with the WebGPU backend on macOS

__November 02, 2026__

The WebGPU backend now handles window resize events correctly on macOS. See [vtk/vtk!13903](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13903) for details.

## 9.7.20261101 is now available!

__November 01, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.7.20261101.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.7.20261101-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/8250/download)
2. [vtk-9.7.20261101-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/8249/download)

## Fix duplicate serialization in UpdateStatesFromObjects

__October 30, 2026__

Calling `UpdateStatesFromObjects(ids)` no longer serializes the same object more than once, and a unit test now guards against regressions. See [vtk/vtk!13918](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13918) for details.

## Fix cached translucency check in vtkWebGPUActor discarding the mapper's answer

__October 28, 2026__

`vtkWebGPUActor` now correctly combines the mapper's cached translucency answer with its own, instead of discarding it, and rebuilds the graphics pipelines whenever `vtkWebGPUActor::HasTranslucentGeometry()` changes so the deep framebuffer pass is used only when needed. This fixes blank renders that occurred with certain sequences of method calls or combinations of `vtkProperty` and `vtkMapper` flags. See [vtk/vtk!13898](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13898) for details.

## Request all advertised WebGPU limits during device creation

__October 28, 2026__

VTK now requests every advertised core limit when creating a WebGPU device, instead of only three, so you get the full texture and compute workgroup capabilities your hardware supports. The `TestReportWebGPUCapabilities` test now prints enabled features, compares adapter and device limits, and can require a hardware adapter, which Linux WebGPU CI jobs enforce. See [vtk/vtk!13815](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13815) for details.

## Ignore informational log lines when detecting wasm test errors

__October 26, 2026__

The wasm test error detection now skips informational log lines, so image comparison
messages that mention "error" no longer cause false test failures. See
[vtk/vtk!13845](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13845) for details.

## 9.7.20261025 is now available!

__October 25, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.7.20261025.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.7.20261025-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/8190/download)
2. [vtk-9.7.20261025-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/8191/download)

## Configure VTK with CMake without Dawn

__October 23, 2026__

You can now configure VTK with CMake when Dawn is unavailable, which simplifies WebGPU builds that
target the browser's native WebGPU implementation. See
[vtk/vtk!13787](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13787) for details.

## Improve rendering performance of the webgpu backend

__October 23, 2026__

The webgpu backend now renders scenes faster. You should notice better frame rates in your
applications without any code changes.
See [vtk/vtk!13831](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13831) for details.

## Fire wheel events only for non-zero scroll deltas

__October 23, 2026__

VTK.wasm now fires wheel forward/backward events only when the horizontal delta is zero, and
wheel right/left events only when the vertical delta is zero. This prevents spurious scroll
interactions when a trackpad or mouse reports movement along a single axis.
See [vtk/vtk!13839](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13839) for details.

## Request optional WebGPU features only when the adapter supports them

__October 22, 2026__

VTK no longer requests the `bgra8unorm-storage` feature and now requests `float32-filterable` only when the adapter advertises it. This introduces the notion of "optional" features, letting VTK fall back to an alternate path whenever an implementation lacks them. See [vtk/vtk!13853](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13853) for details.

## Fix incorrect cast in vtkOpenGLFluidMapper serialization

__October 22, 2026__

Serialization and deserialization of `vtkOpenGLFluidMapper` no longer perform an incorrect
type cast. See [vtk/vtk!13849](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13849) for details.

## Fix double application of actor opacity in the WebGPU fragment shader

__October 22, 2026__

The WebGPU backend now applies the actor opacity exactly once in the fragment shader, so translucent
actors render with the opacity you requested instead of an overly transparent result.
See [vtk/vtk!13832](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13832) for details.

## Fix undefined behavior when destroying expired wasm timers

__October 22, 2026__

The wasm render window interactor now checks that a timer still exists before destroying it.
Previously, destroying a one-shot timer that had already fired erased an invalid iterator,
causing undefined behavior. See [vtk/vtk!13842](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13842) for details.

## Fix memory leak from leftover timers in the wasm interactor

__October 22, 2026__

Leftover timers no longer leak the internals pointer in the WebAssembly interactor. VTK now
cleans up pending timers so their associated internal state is released properly.
See [vtk/vtk!13841](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13841) for details.

## Fix removal of the wasm resize callback during cleanup

__October 22, 2026__

VTK now correctly removes the registered resize callback during cleanup, even when you disable resize handling after the callback was registered. Previously, the callback lingered and continued to respond to window size changes. See [vtk/vtk!13840](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13840) for details.

## Register double-click and focus event callbacks in the wasm interactor

__October 22, 2026__

The wasm interactor now registers callbacks for the `dblclick`, `focusin`, and `focusout` browser events. These events were already handled during event processing, but their callbacks were never hooked up, so they never reached your application. See [vtk/vtk!13844](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13844) for details.

## Ignore mouse forward and back buttons in wasm interactor

__October 21, 2026__

VTK now ignores the forward and back buttons found on some mice instead of treating them as
regular mouse clicks. Previously, these buttons indexed past the end of the button map.
See [vtk/vtk!13838](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13838) for details.

## Pop WebAssembly events from the queue before processing them

__October 21, 2026__

The WebAssembly event loop now removes each event from the queue before dispatching it, so an event being handled no longer appears in the pending queue. See [vtk/vtk!13843](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13843) for details.

## 9.7.20261018 is now available!

__October 18, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.7.20261018.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.7.20261018-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/8132/download)
2. [vtk-9.7.20261018-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/8134/download)

## Create the WebGPU surface for externally owned views

__October 16, 2026__

VTK now creates the WebGPU surface even when the render window's view is externally owned, so
embedding VTK in a canvas managed by your application renders correctly.
See [vtk/vtk!13816](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13816) for details.

## Add WebGPU camera pass

__October 13, 2026__

VTK now provides WebGPU implementations of `vtkCameraPass` and `vtkClearRGBPass`. These classes, along with `vtkLightingMapPass` and `vtkRenderStepsPass`, now live in _RenderingCore_ so you can use them with the WebGPU backend, while the OpenGL versions are available as `vtkOpenGLCameraPass` and `vtkOpenGLClearRGBPass`. See [vtk/vtk!13578](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13578) for details.

## Fix WebGPU documentation and formatting

__October 13, 2026__

The _RenderingWebGPU_ documentation now reads correctly, with corrected formatting and
clarified wording. See [vtk/vtk!13799](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13799) for details.

## Render order-independent translucency with an A-buffer in the webgpu backend

__October 11, 2026__

The webgpu backend now renders translucent geometry using an A-buffer, so overlapping
transparent surfaces blend correctly regardless of their draw order. See
[vtk/vtk!13745](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13745) for details.

## 9.7.20261011 is now available!

__October 11, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.7.20261011.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.7.20261011-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/8100/download)
2. [vtk-9.7.20261011-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/8101/download)

## Query WebAssembly heap memory usage

__October 09, 2026__

VTK.wasm now provides a global `getMemoryUsageStatistics()` method that reports the free, max, total, and used memory in the WebAssembly heap. You can use it to monitor allocations made by your application at runtime. See [vtk/vtk!13795](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13795) for details.

## Speed up the first frame with the webgpu backend

__October 09, 2026__

The webgpu backend now creates render pipelines lazily, which shortens the time to the first
rendered frame. See [vtk/vtk!13786](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13786) for details.

## Fix key press repeat count in wasm interactors

__October 08, 2026__

The first key press event now reports a `RepeatCount` of 0, matching the behavior on other
platforms. See [vtk/vtk!13794](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13794) for details.

## 9.7.20261004 is now available!

__October 04, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.7.20261004.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.7.20261004-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/8039/download)
2. [vtk-9.7.20261004-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/8043/download)

## Update Dawn version and enable DXC shader compilation on Windows

__September 29, 2026__

VTK now builds against Dawn 20260923.214225 in CI, and the WebGPU backend uses DXC for shader compilation on Windows. See [vtk/vtk!13761](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13761) for details.

## Exclude vtkFreeTypeToolsPrivate.h from marshalling

__September 28, 2026__

The new `vtkFreeTypeToolsPrivate.h` header in _RenderingFreeType_ is now ignored by the
marshalling code generator, so serialization builds succeed again. See
[vtk/vtk!13751](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13751) for details.

## 9.7.1 is now available!

__September 27, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.7.1"
```

The WASM bundle is available here:
1. [vtk-9.7.1-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7912/download)
2. [vtk-9.7.1-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7911/download)

## 9.7.20260927 is now available!

__September 27, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.7.20260927.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.7.20260927-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7913/download)
2. [vtk-9.7.20260927-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7897/download)

## Enable marshalling for camera manipulators

__September 21, 2026__

You can now serialize and deserialize camera manipulator classes such as `vtkCameraManipulator` and its subclasses. See [vtk/vtk!13724](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13724) for details.

## 9.7.20260920 is now available!

__September 20, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.7.20260920.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.7.20260920-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7834/download)
2. [vtk-9.7.20260920-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7836/download)

## Support vtkLODProp3D in webgl2 backend

__September 19, 2026__

You can now use the `vtkLODProp3D` class for level-of-detail rendering with the webgl2
backend.

## Enable marshalling for IOXML readers and writers

__September 19, 2026__

You can now access all of the readers and writers from the VTK::IOXML module.
These let you read `*.vtu`, `*.vtp` and many other files directly from javascript.

## Enable marshalling for additional rendering, and interpolation classes.

__September 19, 2026__

| Class | Module |
|---|---|
| `vtkPiecewiseFunction` | Common/DataModel |
| `vtkQuaternionInterpolator` | Common/Math |
| `vtkTupleInterpolator` | Rendering/Core |
| `vtkCameraInterpolator` | Rendering/Core |
| `vtkTransformInterpolator` | Rendering/Core |
| `vtkPath` | Common/DataModel |
| `vtkStringToImage` | Rendering/Core |
| `vtkTextRenderer` | Rendering/Core |
| `vtkFreeTypeStringToImage` | Rendering/FreeType |
| `vtkMathTextFreeTypeTextRenderer` | Rendering/FreeType |
| `vtkTextRendererStringToImage` | Rendering/FreeType |
| `vtkVectorText` | Rendering/FreeType |


## Fix mouse up event when cursor is outside the canvas

__September 16, 2026__

VTK now observes for mouse up event on `window` instead of `<canvas>`.

## 9.7.20260913 is now available!

__September 13, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.7.20260913.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.7.20260913-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7800/download)
2. [vtk-9.7.20260913-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7799/download)

## Enable serdes for classes in the ComputationalGeometry and CommonDataModel modules

__September 11, 2026__

You can now serialize the following classes in CommonComputationalGeometry:

1. vtkCardinalSpline
2. vtkKochanekSpline
3. vtkParametricBohemianDome
4. vtkParametricBour
5. vtkParametricBoy
6. vtkParametricCatalanMinimal
7. vtkParametricConicSpiral
8. vtkParametricCrossCap
9. vtkParametricDini
10. vtkParametricEllipsoid
11. vtkParametricEnneper
12. vtkParametricFigure8Klein
13. vtkParametricFunction
14. vtkParametricHenneberg
15. vtkParametricKlein
16. vtkParametricKuen
17. vtkParametricMobius
18. vtkParametricPluckerConoid
19. vtkParametricPseudosphere
20. vtkParametricRandomHills
21. vtkParametricRoman
22. vtkParametricSpline
23. vtkParametricSuperEllipsoid
24. vtkParametricSuperToroid
25. vtkParametricTorus

and from CommonDataModel:

1. vtkSpline

## Fix rendering of thick lines in vtkGlyph3DMapper under webgl2 backend

__September 10, 2026__

The vtkGlyph3DMapper now features improved rendering of lines >1px in the webgl2 backend.
See [vtk/vtk!13672](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13672) for details.

## Enable serdes for a selection of classes in RenderingCore and RenderingImage modules

__September 08, 2026__

You can now serialize classes in VTK::RenderingCore:

1. vtkAssembly
2. vtkAssemblyPaths
3. vtkAvatar
4. vtkBackgroundColorMonitor
5. vtkBillboardTextActor3D
6. vtkCameraActor
7. vtkDistanceToCamera
8. vtkFlagPoleLabel
9. vtkGraphToGlyphs
10. vtkInteractorEventRecorder
11. vtkLightKit
12. vtkLODProp3D
13. vtkLookupTableWithEnabling
14. vtkMapArrayValues
15. vtkObserverMediator
16. vtkPickingManager
17. vtkPropAssembly
18. vtkRendererSource
19. vtkRenderWindowCollection
20. vtkResizingWindowToImageFilter
21. vtkScenePicker
22. vtkSelectVisiblePoints
23. vtkStereoCompositor
24. vtkTextMapper
25. vtkTransformCoordinateSystems
26. vtkWindowLevelLookupTable
27. vtkWindowToImageFilter

and classes in VTK::RenderingImage:

1. vtkDepthImageToPointCloud

See [vtk/vtk!13668](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13668) for details.

## Fix deserialization of composite data display attributes

__September 08, 2026__

The deserialization of `vtkCompositeDataDisplayAttributes` now works as expected. Previously,
state changes in per-block display attributes, such as block visibility, were not applied correctly.
See [vtk/vtk!13653](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13653) for details.

## 9.7.20260906 is now available!

__September 06, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.7.20260906.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.7.20260906-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7756/download)
2. [vtk-9.7.20260906-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7759/download)

## Fix clipping planes in the glyph mapper under webgl2 backend

__September 03, 2026__

The vtkGlyph3DMapper now uses clipping planes correctly under webgl2 backend.
See [vtk/vtk!13630](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13630) for details.

## 9.7.20260830 is now available!

__August 30, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.7.20260830.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.7.20260830-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7709/download)
2. [vtk-9.7.20260830-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7708/download)

## Improved support for 64-bit integer arrays in remote session using wasm32

__August 28, 2026__

When state contains a `vtkIdTypeArray` (with 8-byte elements), a wasm32 remote session now converts the 8-byte integers to 4-byte `vtkIdType`s so that such states work out of the box. It is very common when using [trame-vtklocal](https://github.com/Kitware/trame-vtklocal) where the VTK python package is 64-bit.


## Fixed a TypeError in the remote session API when using wasm64

__August 28, 2026__

The `vtkRemoteSession::Observe` method no longer throws a `TypeError` in wasm64. [vtk/vtk!13637](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13637) 

## Huge speedup for VTK.wasm source builds!

__August 23, 2026__

The CMake cache is now seeded to speed up build system configuration. This reduces the time taken by the CMake configure stage from 15-20 minutes down to ~40 seconds!

## 9.7.20260823 is now available!

__August 23, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.7.20260823.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.7.20260823-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7670/download)
2. [vtk-9.7.20260823-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7671/download)

## 9.7.20260816 is now available!

__August 16, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.7.20260816.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
[vtk-9.7.20260816-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7597/download)

## Get read-write access into vtkDataArray memory as a JavaScript typed array

__August 10, 2026__

You can now manipulate vtkDataArray contents by accessing a view of the memory as a JS typed array. See [vtk/vtk!13532](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13532) for details and the [TypedArrayInterface](https://kitware.github.io/vtk-wasm/api/@kitware/vtk-wasm/interfaces/TypedArrayInterface.html) documentation.

## 9.7.20260809 is now available!

__August 09, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.7.20260809.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.7.20260809-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7530/download)
2. [vtk-9.7.20260809-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7533/download)

## Introduce CMake presets for building VTK.wasm libraries

__Auguest 06, 2026__

VTK now ships CMake presets to simplify source builds for VTK.wasm.
If you would rather not manage the toolchain yourself, these presets do it for you.
They require only CMake 3.25 or newer, Ninja, and a python3 interpreter:

```sh
cmake --workflow --preset wasm32   # or wasm64
```

See [vtk/vtk!13535](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13535) for details.

## 9.7.20260802 is now available!

__August 02, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.7.20260802.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.7.20260802-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7452/download)
2. [vtk-9.7.20260802-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7453/download)

## Disable vtkGenericRenderWindowInteractor in WASM bundle

__July 31, 2026__

The WASM bundle now starts the interactor event loop when it deserializes a state containing
`vtkGenericRenderWindowInteractor`, so you can interact with the application.
See [vtk/vtk!13509](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13509) for details.


## Fix serialization in vtkDataSetMapper for vtkPolyData input

__July 31, 2026__

The `vtkDataSetMapper` now serializes its `vtkPolyData` input correctly instead of writing a state with an empty polydata field.
See [vtk/vtk!13509](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13509) for details.


## 9.7.20260726 is now available!

__July 26, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.7.20260726.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.7.20260726-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7377/download)
2. [vtk-9.7.20260726-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7374/download)

## JSON manifest containing type information is now emitted upstream!

__July 24, 2026__

VTK's serdes wrapping tool learnt to generate JSON description that contains data types
of the properties, and methods of every class that gets marshalled. See [vtk/vtk!13431](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13431) and [vtk/vtk!13498](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/13498) for details.

## 9.7.20260719 is now available!

__July 19, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.7.20260719.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.7.20260719-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7369/download)
2. [vtk-9.7.20260719-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7341/download)

## 9.7.20260712 is now available!

__July 12, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.7.20260712.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.7.20260712-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7300/download)
2. [vtk-9.7.20260712-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7301/download)

## 9.6.20260705 is now available!

__July 05, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.6.20260705.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.6.20260705-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7297/download)
2. [vtk-9.6.20260705-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7298/download)

## 9.7.0 is now available!

__June 27, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.7.0"
```

The WASM bundle is available here:
1. [vtk-9.7.0-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7291/download)
2. [vtk-9.7.0-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7292/download)

## 9.6.20260628 is now available!

__June 28, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.6.20260628.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.6.20260628-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7294/download)
2. [vtk-9.6.20260628-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7293/download)

## 9.6.20260621 is now available!

__June 21, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.6.20260621.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.6.20260621-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7272/download)
2. [vtk-9.6.20260621-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7271/download)

## 9.6.20260614 is now available!

__June 14, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.6.20260614.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.6.20260614-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7218/download)
2. [vtk-9.6.20260614-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7219/download)

## 9.6.20260607 is now available!

__June 07, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.6.20260607.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.6.20260607-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7197/download)
2. [vtk-9.6.20260607-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7196/download)

## 9.6.20260531 is now available!

__May 31, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.6.20260531.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.6.20260531-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7161/download)
2. [vtk-9.6.20260531-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7160/download)

## 9.6.20260524 is now available!

__May 24, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.6.20260524.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.6.20260524-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7155/download)
2. [vtk-9.6.20260524-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7154/download)

## 9.6.2 is now available!

__May 18, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.6.2"
```

The WASM bundle is available here:
1. [vtk-9.6.2-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7092/download)
2. [vtk-9.6.2-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7093/download)

## 9.6.20260517 is now available!

__May 17, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.6.20260517.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.6.20260517-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7063/download)
2. [vtk-9.6.20260517-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7064/download)

## 9.6.20260510 is now available!

__May 10, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.6.20260510.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.6.20260510-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7029/download)
2. [vtk-9.6.20260510-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/7028/download)

## 9.6.20260503 is now available!

__May 03, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.6.20260503.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.6.20260503-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6994/download)
2. [vtk-9.6.20260503-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6993/download)

## 9.6.20260426 is now available!

__April 26, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.6.20260426.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.6.20260426-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6972/download)
2. [vtk-9.6.20260426-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6973/download)

## 9.6.20260412 is now available!

__April 12, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.6.20260412.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.6.20260412-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6932/download)
2. [vtk-9.6.20260412-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6933/download)

## 9.6.20260405 is now available!

__April 05, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.6.20260405.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.6.20260405-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6899/download)
2. [vtk-9.6.20260405-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6898/download)

## 9.6.20260328 is now available!

__March 28, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.6.20260328.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.6.20260328-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6888/download)
2. [vtk-9.6.20260328-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6889/download)

## 9.6.1 is now available!

__March 24, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.6.1"
```

The WASM bundle is available here:
1. [vtk-9.6.1-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6840/download)
2. [vtk-9.6.1-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6841/download)

## 9.6.20260321 is now available!

__March 21, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.6.20260321.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.6.20260321-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6833/download)
2. [vtk-9.6.20260321-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6832/download)

## 9.6.20260314 is now available!

__March 14, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.6.20260314.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.6.20260314-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6780/download)
2. [vtk-9.6.20260314-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6781/download)

## 9.6.20260307 is now available!

__March 07, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.6.20260307.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.6.20260307-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6749/download)
2. [vtk-9.6.20260307-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6748/download)

## 9.6.20260228 is now available!

__February 28, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.6.20260228.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.6.20260228-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6694/download)
2. [vtk-9.6.20260228-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6695/download)

## 9.6.20260221 is now available!

__February 21, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.6.20260221.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.6.20260221-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6684/download)
2. [vtk-9.6.20260221-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6685/download)

## 9.6.20260214 is now available!

__February 14, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.6.20260214.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.6.20260214-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6651/download)
2. [vtk-9.6.20260214-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6650/download)

## 9.6.20260207 is now available!

__February 07, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.6.20260207.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.6.20260207-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6563/download)
2. [vtk-9.6.20260207-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6564/download)

## 9.6.20260131 is now available!

__January 31, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.6.20260131.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.6.20260131-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6502/download)
2. [vtk-9.6.20260131-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6503/download)

## 9.6.20260126 is now available!

__January 26, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.6.20260126.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.6.20260126-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6496/download)
2. [vtk-9.6.20260126-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6497/download)

## 9.6.20260124 is now available!

__January 24, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.6.20260124.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.6.20260124-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6494/download)
2. [vtk-9.6.20260124-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6495/download)

## 9.6.20260117 is now available!

__January 17, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.6.20260117.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.6.20260117-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6450/download)
2. [vtk-9.6.20260117-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6451/download)

## 9.6.20260115 is now available!

__January 15, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.6.20260115.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.6.20260115-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6415/download)
2. [vtk-9.6.20260115-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6406/download)

## 9.6.20260113 is now available!

__January 13, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.6.20260113.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.6.20260113-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6373/download)
2. [vtk-9.6.20260113-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6372/download)

## 9.6.20260110 is now available!

__January 10, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.6.20260110.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.6.20260110-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6370/download)
2. [vtk-9.6.20260110-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6371/download)

## 9.6.20260103 is now available!

__January 03, 2026__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.6.20260103.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.6.20260103-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6367/download)
2. [vtk-9.6.20260103-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6368/download)

## 9.6.20251227 is now available!

__December 27, 2025__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.6.20251227.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.6.20251227-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6365/download)
2. [vtk-9.6.20251227-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6366/download)

## 9.6.0 is now available!

__December 24, 2025__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.6.0"
```

The WASM bundle is available here:
1. [vtk-9.6.0-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6364/download)
2. [vtk-9.6.0-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6363/download)

## 9.5.20251215 is now available!

__December 15, 2025__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.5.20251215.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.5.20251215-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6354/download)
2. [vtk-9.5.20251215-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6355/download)

## 9.5.20251213 is now available!

__December 13, 2025__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.5.20251213.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.5.20251213-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6352/download)
2. [vtk-9.5.20251213-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6353/download)

## 9.5.20251206 is now available!

__December 06, 2025__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.5.20251206.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.5.20251206-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6312/download)
2. [vtk-9.5.20251206-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6311/download)

## 9.5.20251129 is now available!

__November 29, 2025__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.5.20251129.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.5.20251129-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6248/download)
2. [vtk-9.5.20251129-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6249/download)

## 9.5.20251122 is now available!

__November 22, 2025__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.5.20251122.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.5.20251122-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6212/download)
2. [vtk-9.5.20251122-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6213/download)

## 9.5.20251115 is now available!

__November 15, 2025__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.5.20251115.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.5.20251115-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6163/download)
2. [vtk-9.5.20251115-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6162/download)

## 9.5.20251108 is now available!

__November 08, 2025__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.5.20251108.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.5.20251108-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6143/download)
2. [vtk-9.5.20251108-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6142/download)

## 9.5.20251101 is now available!

__November 01, 2025__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.5.20251101.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.5.20251101-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6103/download)
2. [vtk-9.5.20251101-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6104/download)

## 9.5.20251025 is now available!

__October 25, 2025__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.5.20251025.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.5.20251025-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6062/download)
2. [vtk-9.5.20251025-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6063/download)

## 9.5.20251018 is now available!

__October 18, 2025__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.5.20251018.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.5.20251018-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6006/download)
2. [vtk-9.5.20251018-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/6005/download)

## 9.5.20251011 is now available!

__October 11, 2025__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.5.20251011.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.5.20251011-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5989/download)
2. [vtk-9.5.20251011-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5990/download)

## 9.5.20251004 is now available!

__October 04, 2025__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.5.20251004.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.5.20251004-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5944/download)
2. [vtk-9.5.20251004-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5945/download)

## 9.5.20250920 is now available!

__September 20, 2025__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.5.20250920.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.5.20250920-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5910/download)
2. [vtk-9.5.20250920-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5909/download)

## 9.5.20250913 is now available!

__September 13, 2025__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.5.20250913.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.5.20250913-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5813/download)
2. [vtk-9.5.20250913-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5812/download)

## 9.5.20250830 is now available!

__August 30, 2025__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.5.20250830.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.5.20250830-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5765/download)
2. [vtk-9.5.20250830-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5766/download)

## 9.5.20250823 is now available!

__August 23, 2025__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.5.20250823.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.5.20250823-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5674/download)
2. [vtk-9.5.20250823-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5673/download)

## 9.5.20250809 is now available!

__August 9, 2025__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.5.20250809.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.5.20250809-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5613/download)
2. [vtk-9.5.20250809-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5614/download)

## 9.5.20250802 is now available!

__August 2, 2025__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.5.20250802.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.5.20250802-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5576/download)
2. [vtk-9.5.20250802-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5577/download)

## 9.5.20250726 is now available!

__July 26, 2025__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.5.20250726.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.5.20250726-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5534/download)
2. [vtk-9.5.20250726-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5533/download)

## Support clip planes in webgpu polydata mapper

__July 23, 2025__

Support clipping in vtkWebGPUPolyDataMapper

## 9.5.20250719 is now available!

__July 19, 2025__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.5.20250719.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.5.20250719-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5502/download)
2. [vtk-9.5.20250719-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5503/download)

## 9.5.20250712 is now available!

__July 12, 2025__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.5.20250712.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.5.20250712-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5444/download)
2. [vtk-9.5.20250712-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5445/download)

## Fix interactor event loop error in wasm64 bundle

__July 10, 2025__

The interactor event loop now starts without a runtime error in the wasm64 bundle.

## Invalidate shader when clipping planes are updated

__July 9, 2025__

Mapper clipping planes now apply correctly when you use the `AddClippingPlane`/`RemoveClippingPlane` API after the initial render.

## 9.5.20250628 is now available!

__June 28, 2025__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.5.20250628.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.5.20250628-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5389/download)
2. [vtk-9.5.20250628-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5388/download)

## VTK 9.5 is out

__June 24, 2025__

The [9.5.0 release](https://www.kitware.com/vtk-9-5-0/) includes many improvements to the WASM integration. In addition to observing VTK objects on the client side, you can also invoke methods on them, which enables client/server calls for picking with client-side objects. The number of VTK objects available in WASM has also grown, helping you reproduce more complex VTK scenes more accurately.

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.5.0"
```

The WASM bundle is available here: [vtk-9.5.0-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5327/download)

## Fix serialization for RenderingAnnotation module

__June 23, 2025__

[vtk/vtk!12192](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/12192) fixes serialization and deserialization in the _RenderingAnnotation_ module:
- `vtkScalarBarActor` now updates its reference coordinates when you set the position coordinates.
- Fix deserialization of `vtkAlgorithm` inputs
- Fix serialization of `vtkDataSetMapper` inputs
- Enable (de)serialization of the necessary indexed properties in _RenderingAnnotation_
- Fix (de)serialization of `vtkLabelPlacementMapper` and `vtkLabelHierarchy`

## Add serialization for vtkGraph and ViewsInfovis module

__June 23, 2025__

[vtk/vtk!12199](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/12199) adds serialization support for `vtkGraph` and the _ViewsInfovis_ module:

- A manual (de)serialization helper for `vtkGraph`
- Auto serialization for subclasses of `vtkGraph`
- Serialization in _ViewsInfovis_
    - Exposes the relevant properties and excludes the redundant ones
- Serializes the child items in `vtkContextTransform`
    - This cannot happen in `vtkAbstractContextItem`, since some subclasses (like `vtkDendrogramItem`) add items to themselves, leading to extra child items after deserialization and errors when rendering those child items.
- A few unrelated serialization fixes (`vtkFramebufferPass`, `vtkMapperCollection`)

## 9.5.20250621 is now available!

__June 21, 2025__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.5.20250621.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.5.20250621-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5329/download)
2. [vtk-9.5.20250621-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5328/download)

## 9.5.20250614 is now available!
__June 14, 2025__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.5.20250614.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.5.20250614-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5323/download)
2. [vtk-9.5.20250614-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5322/download)

## 9.5.20250607 is now available!
__June 7, 2025__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.5.20250607.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.5.20250607-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5261/download)
2. [vtk-9.5.20250607-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5262/download)

## Clipping planes in WASM/WebGL

__June 6, 2025__

Mappers now support clipping planes in [vtk/vtk!12176](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/12176). This lets you run the TIE fighter clip plane demo on the client side. 

<iframe src="/vtk-wasm/demo/viewer-starfighter2.html" height="592" width="100%" frameborder="0" allowfullscreen="" title="Rendering clipping"></iframe>

## Fix serialization for 3D widgets

__June 5, 2025__

- [vtk/vtk!12162](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/12162) fixes serialization errors of classes
in the _InteractionWidgets_ module.
- Enables auto serialization for `vtkResliceCursorRepresentation`, `vtkDistanceRepresentation`, `vtkTextRepresentation`, and related classes.

## Fix serialization of various classes

__June 4, 2025__

- [vtk/vtk!12167](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/12167) fixed serialization for various classes and enabled serialization for more classes in the _ImagingCore_, _ImagingColor_, _RenderingGridAxes_, and the _RenderingImage_ modules.
- The `vtkSignedCharArray` class now has serialization enabled.
- The redundant width/height properties of `vtkActor2D` are now excluded from (de)serialization.

## 9.5.20250531 is now available!

__May 31, 2025__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.5.20250531.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here:
1. [vtk-9.5.20250531-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5198/download)
2. [vtk-9.5.20250531-wasm64-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5197/download)


## Add get/set functions in vtkRemoteSession

__May 27, 2025__

`vtkRemoteSession::getState` is deprecated in favor of `vtkRemoteSession::get`. The new `vtkRemoteSession::set` lets you
apply properties from JSON to a VTK object in bulk. See [vtk/vtk!12155](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/12155)

## Add runtime support for WebGL2 and WebGPU

__May 24, 2025__

You can now choose the backend to use for rendering your VTK scene. WebGPU is still work in progress but is available for testing via a runtime configuration option.

VTK's WebGPU classes are now serialized and available in the `vtkWebAssemblyAsync.{mjs,wasm}` files. Subsequent packages will distribute both the `vtkWebAssemblyAsync.{mjs,wasm}` and `vtkWebAssembly.{mjs,wasm}` files. The async package will only work in browsers that enable JavaScript Promise Integration ([JSPI](https://github.com/WebAssembly/js-promise-integration)). See [vtk/vtk!12143](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/12143)

## Fix serialization for RenderingVolume module

__May 27, 2025__

Serialization no longer raises errors for classes in the _RenderingVolume_ module. See [vtk/vtk!12142](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/12142) for details.

## Add standalone and remote session API

__May 19, 2025__

The `vtkWebAssembly.mjs` library now provides two new classes, `vtkRemoteSession` and `vtkStandaloneSession`.
- The remote session API is for use cases where a "server" creates VTK
 objects and sends the state to a WASM "client" that deserializes the state
 into objects to mimic the visualization pipeline on the "server".
 This API does not allow creating objects in the WASM world. It is possible,
 although very difficult and prone to bugs.

- The standalone API is for when you want to create and manipulate objects
 directly in the local context, in the absence of a server. 

See [vtk/vtk!12110](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/12110)

## Fix vtkFieldData deserialization when no. of arrays is the same but some or all individual arrays have changed

__May 19, 2025__

`vtkFieldData` arrays now update their values on every deserialization, not only when the total number of arrays changes. Previously, the array list was only updated when the array count changed, even though the arrays themselves might be different. See [vtk/vtk!12129](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/12129) for details.

## Add support for 32 and 64 bits WASM bundle

__May 14, 2025__

VTK.wasm now ships wasm64 artifacts. This package lets you render large meshes bigger than 4GB. It requires a web browser that supports 64-bit wasm memories.

## 9.5.20250513 is now available!
__May 13, 2025__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.5.20250513.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here: [vtk-9.5.20250513-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5101/download)

## 9.5.20250510 is now available!
__May 10, 2025__

You can install the equivalent python wheel with the command

```sh
pip install "vtk==9.5.20250510.dev0" --extra-index-url https://wheels.vtk.org
```

The WASM bundle is available here: [vtk-9.5.20250510-wasm32-emscripten.tar.gz](https://gitlab.kitware.com/vtk/vtk/-/package_files/5067/download)

## Add serialization for pickers

__May 5, 2025__

You can now serialize pickers in the _RenderingCore_ module, as well as `vtkAssemblyNode`, `vtkAssemblyPath`, and `vtkProp3DCollection` for the properties of certain pickers. See [vtk/vtk!12095](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/12095) for details. 

## Enable serialization for many more VTK classes

__April 25, 2025__

[vtk/vtk!12012](https://gitlab.kitware.com/vtk/vtk/-/merge_requests/12012) fixed many serialization issues and enabled serialization for the classes
listed below:

- `vtkActor2D`
- `vtkBitArray`
- `vtkDataArray`
- `vtkDiscretizableColorTransferFunction`
- `vtkFieldData`
- `vtkInformation`
- `vtkLabeledContourMapper`
- `vtkLogLookupTable`
- `vtkMultiBlockDataSet`
- `vtkOpenGLLabeledContourMapper`
- `vtkPolyDataMapper2D`
- `vtkProp3DFollower`
- `vtkProperty`
- `vtkRenderWindow`
- `vtkScalarsToColors`
- `vtkShaderProperty`
- `vtkStructuredGrid`
- `vtkTextPropertyCollection`
- `vtkTexture`
- `vtkVariant`
- `vtkVariantArray`
- `vtkWindow`

## Helper JavaScript library

__October 7, 2024__

A new JavaScript library, `@kitware/trame-vtklocal`, delivers a set of helper tools for VTK.wasm and JavaScript.
It includes a standalone viewer for a VTK scene dump, a wrapper for pure JavaScript usage, and core handlers for creating a widget (e.g. React, Svelte, Angular...) for interacting with a trame-vtklocal server implementation.
