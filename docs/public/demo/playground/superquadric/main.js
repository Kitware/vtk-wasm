const runtime = await vtkwasm.loadAsync({
  url: "https://raw.githubusercontent.com/Kitware/vtk-wasm/dist/latest/vtk-wasm32-emscripten.tar.gz",
  print: console.log,
  printErr: console.error,
});
const session = runtime.createStandaloneSession();
const vtk = session.vtk;

// Set toroidal to 0 to close the hole, or lower the roundness for a squarer shape.
const shape = vtk.vtkSuperquadricSource({
  toroidal: 1,
  axisOfSymmetry: 2,
  thickness: 0.48,
  phiRoundness: 0.8,
  thetaRoundness: 0.9,
  thetaResolution: 96,
  phiResolution: 48,
});
const mapper = vtk.vtkPolyDataMapper();
mapper.setInputConnection(shape.getOutputPort());
const actor = vtk.vtkActor({ mapper });
actor.property.color = [0.31, 0.74, 0.96];
actor.property.edgeVisibility = true;

const renderer = vtk.vtkRenderer({ background: [0.08, 0.11, 0.16] });
renderer.addActor(actor);
renderer.resetCamera();
renderer.activeCamera.azimuth(20);
renderer.activeCamera.elevation(30);
renderer.resetCameraClippingRange();

const canvasSelector = session.registerCanvas("!view", document.querySelector("canvas"));
const window = vtk.vtkRenderWindow({ canvasSelector });
window.addRenderer(renderer);
const interactor = vtk.vtkRenderWindowInteractor({ canvasSelector, renderWindow: window });
interactor.interactorStyle.setCurrentStyleToTrackballCamera();

const axes = vtk.vtkAxesActor();
const axesWidget = vtk.vtkOrientationMarkerWidget({ orientationMarker: axes, interactor });
axesWidget.setViewport(0, 0, 0.2, 0.2);
axesWidget.setEnabled(1);

await window.render();
interactor.start();
console.log("Drag to rotate; scroll to zoom.");
