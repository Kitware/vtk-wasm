const buttons = [...document.querySelectorAll("[data-rendering]")];
const status = document.querySelector("#renderer-status");
let session;
let interactor;
let renderWindow;
let axesWidget;
let activeRendering;

/**
 * Render the dodecahedron with the selected backend.
 * @param {"webgpu" | "webgl"} rendering - Rendering backend to load.
 * @returns {Promise<void>} Resolve when the scene finishes rendering.
 */
async function changeRenderer(rendering) {
  if (rendering === activeRendering) return;
  const label = rendering === "webgpu" ? "WebGPU" : "WebGL 2";
  for (const button of buttons) button.disabled = true;
  status.textContent = `Loading ${label}…`;
  status.hidden = false;

  try {
    if (rendering === "webgpu") {
      if (!navigator.gpu || !(await navigator.gpu.requestAdapter())) {
        throw new Error("WebGPU is not available in this preview. Try an HTTPS page and a WebGPU-capable browser.");
      }
      if (!WebAssembly.Suspending || !WebAssembly.promising) {
        throw new Error("VTK.wasm WebGPU needs a browser with WebAssembly JSPI support.");
      }
    }

    const runtime = await vtkwasm.loadAsync({
      url: "https://raw.githubusercontent.com/Kitware/vtk-wasm/dist/latest/vtk-wasm32-emscripten.tar.gz",
      rendering,
      exec: rendering === "webgpu" ? "async" : "sync",
      print: console.log,
      printErr: console.error,
    });
    if (session) {
      axesWidget?.setEnabled(0);
      interactor?.disable();
      renderWindow?.finalize();
      session.dispose();
      session = interactor = renderWindow = axesWidget = activeRendering = undefined;
    }
    session = runtime.createStandaloneSession();
    const vtk = session.vtk;

    const shape = vtk.vtkPlatonicSolidSource();
    shape.setSolidTypeToDodecahedron();
    const mapper = vtk.vtkPolyDataMapper({ scalarVisibility: false });
    mapper.setInputConnection(shape.getOutputPort());
    const actor = vtk.vtkActor({ mapper });
    actor.property.color = [0.78, 0.54, 0.95];
    actor.property.setInterpolationToFlat();

    const lightKit = vtk.vtkLightKit();
    const renderer = vtk.vtkRenderer({ background: [0.08, 0.11, 0.16] });
    renderer.automaticLightCreation = false;
    renderer.addActor(actor);
    renderer.resetCamera();
    renderer.activeCamera.azimuth(25);
    renderer.activeCamera.elevation(20);
    renderer.resetCameraClippingRange();
    lightKit.addLightsToRenderer(renderer);

    const canvasSelector = "#view";
    // A canvas cannot change context types after a backend has claimed it.
    const previousCanvas = document.querySelector(canvasSelector);
    const canvas = previousCanvas.cloneNode(false);
    previousCanvas.replaceWith(canvas);
    const width = Math.max(1, Math.round(canvas.clientWidth * devicePixelRatio));
    const height = Math.max(1, Math.round(canvas.clientHeight * devicePixelRatio));
    // Match the canvas backing store to the render window before configuring WebGPU.
    canvas.width = width;
    canvas.height = height;
    renderWindow = vtk.vtkRenderWindow({ canvasSelector, size: [width, height] });
    if (rendering === "webgpu") {
      renderWindow.hardwareWindow = vtk.vtkWebAssemblyHardwareWindow({ canvasSelector });
    }
    renderWindow.addRenderer(renderer);
    interactor = vtk.vtkRenderWindowInteractor({ canvasSelector, renderWindow });
    interactor.interactorStyle.setCurrentStyleToTrackballCamera();

    const axes = vtk.vtkAxesActor();
    axesWidget = vtk.vtkOrientationMarkerWidget({ orientationMarker: axes, interactor });
    axesWidget.setViewport(0, 0, 0.2, 0.2);
    axesWidget.setEnabled(1);

    // In the WebGPU build, rendering can suspend while the browser does GPU work.
    await renderWindow.render();
    interactor.start();
    activeRendering = rendering;
    status.hidden = true;
    console.log(`${label}: ${renderWindow.$state.className}`);
  } catch (error) {
    status.textContent = error.message;
    console.error(error);
  } finally {
    for (const button of buttons) {
      button.disabled = false;
      button.setAttribute("aria-pressed", String(button.dataset.rendering === activeRendering));
    }
  }
}

for (const button of buttons) {
  button.addEventListener("click", () => changeRenderer(button.dataset.rendering));
}
await changeRenderer("webgl");
