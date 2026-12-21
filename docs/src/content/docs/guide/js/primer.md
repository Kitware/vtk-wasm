---
title: "Primer on VTK.wasm"
---

This primer shows how to create and use VTK objects from JavaScript. To go straight to rendering, see [Render into a canvas](#render-into-a-canvas).

The snippets run in a page that loads VTK.wasm with a [`<script>` tag](/vtk-wasm/guide/js/integration/#html-script-tag). `await vtkwasm.ready` gives the `vtk` namespace:

```html title="index.html"
<!doctype html>
<html lang="en">
    <head>
        <script
            src="https://unpkg.com/@kitware/vtk-wasm/vtk-umd.js"
            id="vtk-wasm"
            data-url="https://raw.githack.com/Kitware/vtk-wasm/dist/latest/vtk-wasm32-emscripten.tar.gz">
        </script>
    </head>
    <body>
    </body>
</html>
```

## Print the VTK version

```js
const vtk = await vtkwasm.ready;
console.log(`VTK version: ${vtkwasm.session.wasmModule.getVTKVersion()}`);
```

## Create objects

Call the class name on the `vtk` namespace:

```js
const vtk = await vtkwasm.ready;
const camera = vtk.vtkCamera();
```

## Print objects

`toString()` calls the C++ `vtkObject::Print()`. Objects are JavaScript `Proxy` instances, so in the browser's developer tools, log `$state` to see their serialized state. Proxy members start with `$` so they never hide a C++ property or method of the same name.

```js
const vtk = await vtkwasm.ready;
const camera = vtk.vtkCamera();
console.log(camera.toString());
console.log(camera.$state);
```

## Read and set properties

```js
const vtk = await vtkwasm.ready;
const camera = vtk.vtkCamera();
console.log("Initial position: ", camera.position);
camera.position = [10, 20, 30];
console.log("New position: ", camera.position);
```

## Call methods

Methods use camelCase names. Pass other VTK objects as arguments directly. Setting a property and calling its setter are equivalent:

```js
const vtk = await vtkwasm.ready;
const camera = vtk.vtkCamera();
camera.azimuth(10.0);
const renderer = vtk.vtkRenderer();
renderer.setActiveCamera(camera);
// renderer.activeCamera = camera; // same as above
console.log("Active camera at: ", renderer.activeCamera.position);
```

Most methods return their result directly. Methods that VTK marks `[[vtk::maysuspend]]`, such as `renderWindow.render()` in async (WebGPU/JSPI) builds, return a `Promise`. Awaiting a plain value does no harm, so `await` is always safe. Calling a method that does not exist throws a `TypeError`: names are checked against the method manifests shipped in the bundle.

## Delete objects

`$delete()` releases JavaScript's reference to the C++ object. The object stays alive while another VTK object still holds it. Clear your own reference too, so the handle is not reused by mistake:

```js
const vtk = await vtkwasm.ready;
let actor = vtk.vtkActor();
actor.$delete();
actor = null;
```

## Copy a TypedArray into a VTK array

VTK arrays accept JavaScript `TypedArray`s directly:

```js
const vtk = await vtkwasm.ready;
const tai = vtkwasm.session.typedArrayInterface;
const values = new Float32Array([-1, -1, 0, 1, 1, 0]);
const points = tai.toVTKAoSArray(values, 3, "Points");
console.log(`Point 0: ${points.getTuple3(0)}`);
console.log(`Point 1: ${points.getTuple3(1)}`);
```

## View a VTK array as a TypedArray

`toJSTypedArray` returns a view that shares memory with the VTK array: changes to one show up in the other.

```js
const vtk = await vtkwasm.ready;
const tai = vtkwasm.session.typedArrayInterface;
const array = vtk.vtkTypeInt32Array();
array.setNumberOfTuples(10);
array.fill(2);
const view = tai.toJSTypedArray(array);
view[0] = 1;
console.log(`array[0]: ${array.getTuple1(0)}`); // 1
```

## Attach your own data

Properties that VTK does not know about are stored on the JavaScript side:

```js
const vtk = await vtkwasm.ready;
const actor = vtk.vtkActor();
actor.partName = "Body-1";
console.log(`Part name: ${actor.partName}`);
```

## Observe events

`$observe()` registers an event handler and returns a tag. Pass the tag to `$unObserve()` to remove the handler.

```js
const vtk = await vtkwasm.ready;
const actor = vtk.vtkActor();
const tag = actor.$observe("ModifiedEvent", () => { console.log("Actor modified"); });
actor.visibility = false;
actor.$unObserve(tag);
```

## Render into a canvas

Set the canvas selector on both the render window, so VTK knows where to draw, and the interactor, so VTK knows where to read events from.

```html
<!doctype html>
<html lang="en">
  <head>
    <style>
      html, body {
        margin: 0;
        padding: 0;
        overflow: hidden;
      }
    </style>
    <script
      src="https://unpkg.com/@kitware/vtk-wasm/vtk-umd.js"
      id="vtk-wasm"
      data-url="https://raw.githack.com/Kitware/vtk-wasm/dist/latest/vtk-wasm32-emscripten.tar.gz"></script>
  </head>
  <body>
    <div style="min-height:300px">
      <canvas
        id="vtk-wasm-window"
        tabindex="-1"
        onclick="focus()"
        oncontextmenu="event.preventDefault()"></canvas>
    </div>
  </body>
</html>
```

```js
const vtk = await vtkwasm.ready;
const mesh = vtk.vtkPartitionedDataSetCollectionSource({
    numberOfShapes: 1
});
const mapper = vtk.vtkCompositePolyDataMapper();
mapper.setInputConnection(mesh.getOutputPort());
const actor = vtk.vtkActor({mapper})
const renderer = vtk.vtkRenderer({background: [0.2, 0.2, 0.2]});
renderer.addViewProp(actor);
const canvasSelector = "#vtk-wasm-window";
const renderWindow = vtk.vtkRenderWindow({ canvasSelector });
renderWindow.addRenderer(renderer);
const interactor = vtk.vtkRenderWindowInteractor({
    canvasSelector,
    renderWindow,
});
renderer.resetCamera();
interactor.interactorStyle.setCurrentStyleToTrackballCamera();
interactor.start();
```

### Canvas without an `id`

A canvas created by a framework, or created on the fly, may have no `id` for a selector to match. Register it with `session.registerCanvas(key, canvas)` and use the returned key as the `canvasSelector`. The key must start with `!`, an emscripten convention. With the page above minus the canvas `id`, only the start of the script changes:

```js
const vtk = await vtkwasm.ready;
const canvas = document.querySelector("canvas");
const canvasSelector = vtkwasm.session.registerCanvas("!vtk-canvas", canvas);
// ... same pipeline as above, without the canvasSelector constant
```
