---
title: "Remote Session"
---

A remote session mirrors a scene that a server owns. The server runs the VTK pipeline. The browser receives each object's serialized **state** and the binary **blobs** it references, rebuilds the scene in WebAssembly, and renders it. See [Sessions](/vtk-wasm/guide/js/loading/#sessions) for when to use one.

The example below runs in this HTML page:

```html title="index.html"
<!doctype html>
<html lang="en">
  <head>
    <style>
      html, body { margin: 0; padding: 0; overflow: hidden; }
    </style>
    <script src="https://unpkg.com/@kitware/vtk-wasm/vtk-umd.js"></script>
  </head>
  <body>
    <div style="position: absolute; width: 100%; height: 100%;">
      <div id="container">
      </div>
    </div>
  </body>
</html>
```

## Wire up the network

The session does not know how to reach your server. Give it three async functions through [`bindNetwork`](/vtk-wasm/api/vtk-wasm/kitware/vtk-wasm/classes/remotesession/#bindnetwork), one each for state, blobs and status. It calls them when it needs data:

```js
remote.bindNetwork(fetchState, fetchHash, fetchStatus);
```

Each function wraps one server call and usually just forwards its argument over your transport, for example `session.call("vtklocal.get.state", [vtkId])`. For trame's server side, see [protocol.py](https://github.com/Kitware/trame-vtklocal/blob/master/src/trame_vtklocal/module/protocol.py).

- **`fetchState(vtkId) => Promise<string>`** returns an object's state as a JSON string. trame serves it as `vtklocal.get.state`.
- **`fetchHash(hash) => Promise<Uint8Array>`** returns the blob with that content hash. Convert a `Blob` or other `TypedArray` from your transport to a `Uint8Array`. trame serves it as `vtklocal.get.hash`.
- **`fetchStatus(renderWindowId) => Promise<Status>`** returns what exists and what changed, so the next [`updateAsync`](#drive-updates) knows what to fetch. trame serves it as `vtklocal.get.status`. The status has:
  - `ids`: `[id, mtime]` pairs for every object reachable from the render window
  - `hashes`: the content hashes of the blobs those objects reference
  - `cameras`: the ids of the active cameras. `force_push` and `ignore_ids` select which to push to the server and which to leave alone, for example to keep the client's camera.
  - `interactor`: the render window's interactor id

## Hydrate a scene

This example replaces the server with fixed object states: a render window whose renderer has a gray background and a text actor. The three functions read this in-memory scene as they would read from the network, so the session renders it without a server.

Each state has the shape `vtklocal.get.state` returns: an `Id`, a `ClassName`, its `SuperClassNames` and the properties to set. A reference to another object is `{ "Id": n }`. `fetchStatus` lists every object, so the first [`updateAsync`](#drive-updates) fetches them all. The scene has no binary data, so `fetchHash` is never called.

```js
const runtime = await vtkwasm.loadAsync({
  url: "https://raw.githack.com/Kitware/vtk-wasm/dist/latest/vtk-wasm32-emscripten.tar.gz",
});
const remote = runtime.createRemoteSession();
// The "server": 
// a render window (1)
//  -> interactor (2)
//  -> renderer collection (3)
//     -> renderer (4) with a gray background
//        -> a prop collection (5)
//        -> a vtkTextActor (6)
//           -> a vtkTextProperty (7)
const RENDER_WINDOW_ID = 1;
const SCENE = {
  1: {
    ClassName: "vtkRenderWindow",
    SuperClassNames: ["vtkObjectBase", "vtkObject", "vtkWindow"],
    Id: 1, MTime: 10,
    Interactor: { Id: 2 },
    NumberOfLayers: 1,
    Renderers: { Id: 3 },
    "vtk-object-manager-kept-alive": true,
  },
  2: {
    ClassName: "vtkRenderWindowInteractor",
    SuperClassNames: ["vtkObjectBase", "vtkObject"],
    Id: 2, MTime: 10,
    RenderWindow: { Id: 1 },
  },  
  3: {
    ClassName: "vtkRendererCollection",
    SuperClassNames: ["vtkObjectBase", "vtkObject", "vtkCollection"],
    Id: 3, MTime: 10,
    Items: [{ Id: 4 }],
  },
  4: {
    ClassName: "vtkRenderer",
    SuperClassNames: ["vtkObjectBase", "vtkObject", "vtkViewport"],
    Id: 4, MTime: 10,
    Background: [0.2, 0.2, 0.2], // gray
    RenderWindow: { Id: 1 },
    ViewProps: { Id: 5 },
  },
  5: {
    ClassName: "vtkPropCollection",
    SuperClassNames: ["vtkObjectBase", "vtkObject", "vtkCollection"],
    Id: 5, MTime: 10,
    Items: [{ Id: 6 },],
  },
  6: {
    ClassName: "vtkTextActor",
    SuperClassNames: ["vtkObjectBase", "vtkObject",
        "vtkProp", "vtkActor2D", "vtkTexturedActor2D"],
    Id: 6, MTime: 10,
    Input: "Hello VTK.wasm RemoteSession",
    DisplayPosition: [20, 20],
    TextProperty: { Id: 7 },
  },
  7: {
    ClassName: "vtkTextProperty",
    SuperClassNames: ["vtkObjectBase", "vtkObject"],
    Id: 7, MTime: 10,
    FontSize: 36,
  }
};
// One object's serialized state, as a JSON string (the wire format).
async function fetchState(vtkId) {
  return JSON.stringify(SCENE[vtkId]);
}
// A binary blob by hash. This scene has none, so this is never called.
async function fetchHash(hash) {
  return new Uint8Array();
}
// What exists and what changed since last time.
async function fetchStatus(vtkId) {
  return {
    ids: Object.values(SCENE).map((s) => [s.Id, s.MTime]),
    hashes: [],
    cameras: [],
    force_push: [],
    ignore_ids: [],
  };
}
remote.bindNetwork(fetchState, fetchHash, fetchStatus);
// Own the canvas, size it, then pull the scene in and render it.
const container = document.getElementById("container");
const canvas = document.createElement("canvas");
canvas.tabindex = -1;
container.appendChild(canvas);
remote.bindCanvas(RENDER_WINDOW_ID, canvas);
const resizeObserver = new ResizeObserver((entries) => {
  // Content box already in device pixels — no devicePixelRatio math needed.
  const { inlineSize, blockSize } = entries[0].devicePixelContentBoxSize[0];
  remote.setSizeAsync(RENDER_WINDOW_ID, inlineSize, blockSize);
});
resizeObserver.observe(container);
await remote.updateAsync(RENDER_WINDOW_ID);
```

## Bring your own canvas

The session never creates, moves or removes canvas elements. Create a `<canvas>` and attach it to a render window with [`bindCanvas`](/vtk-wasm/api/vtk-wasm/kitware/vtk-wasm/classes/remotesession/#bindcanvas), passing the element or the `id` of a canvas in the page:

```js
const canvas = document.createElement("canvas");
remote.bindCanvas(renderWindowId, canvas);           // pass the element directly…
// remote.bindCanvas(renderWindowId, "my-canvas");   // …or the id of a canvas in the DOM
remote.setSizeAsync(renderWindowId, 800, 600);       // size the canvas + render window
```

A canvas passed as an element needs no `id` and does not have to be in the document, which suits off-screen or framework-managed canvases. Builds without emscripten's `specialHTMLTargets` are the exception: there the canvas needs an `id`.

[`unbindCanvas`](/vtk-wasm/api/vtk-wasm/kitware/vtk-wasm/classes/remotesession/#unbindcanvas) removes the event listeners and the binding, and leaves the element in place.

## Drive updates

[`updateAsync`](/vtk-wasm/api/vtk-wasm/kitware/vtk-wasm/classes/remotesession/#updateasync) fetches the render window's latest state from the server and renders it.

```js
await remote.updateAsync(renderWindowId);
```

To show download progress, as counts of states and blobs, register a callback with [`addProgressCallback`](/vtk-wasm/api/vtk-wasm/kitware/vtk-wasm/classes/remotesession/#addprogresscallback). It returns a function that removes the callback.

## Reading state

After an update, [`getState`](/vtk-wasm/api/vtk-wasm/kitware/vtk-wasm/classes/remotesession/#getstate) and [`getStateValue`](/vtk-wasm/api/vtk-wasm/kitware/vtk-wasm/classes/remotesession/#getstatevalue) read an object's state without asking the server.

## Objects are owned by the server

The server creates and deletes the objects, so the client cannot. [`getVtkObject(id)`](/vtk-wasm/api/vtk-wasm/kitware/vtk-wasm/classes/remotesession/#getvtkobject), also available as `remote.vtk.getVtkObject(id)`, returns a proxy that controls an existing object. Constructors such as `remote.vtk.vtkActor()` and `$delete()` only log a warning and return `undefined` or `false`. Add or remove objects on the server, then call [`updateAsync`](#drive-updates).

```js
const actor = remote.getVtkObject(actorId); // ✅ control an existing object
actor.visibility = false;

remote.vtk.vtkActor();                       // ⚠️ warns, returns undefined
actor.$delete();                             // ⚠️ warns, returns false
```

## Cleaning up

[`remote.dispose()`](/vtk-wasm/api/vtk-wasm/kitware/vtk-wasm/classes/remotesession/#dispose) frees the C++ session and removes the event listeners from your canvases, leaving the canvases in place. It also works with `using`, as [standalone sessions](/vtk-wasm/guide/js/standalone-session/#cleaning-up) do.
