const runtime = await vtkwasm.loadAsync({
  url: "https://raw.githubusercontent.com/Kitware/vtk-wasm/dist/latest/vtk-wasm32-emscripten.tar.gz",
  print: console.log,
  printErr: console.error,
});
const session = runtime.createStandaloneSession();
const vtk = session.vtk;

// Lower the isovalue to 0.35 to join the two surfaces.
const isoValue = 0.68;
const size = 48;
const spacing = 4 / (size - 1);
const field = new Float32Array(size ** 3);
const blob = (x, y, z) => Math.exp(-3 * (x * x + y * y + z * z));
for (let k = 0; k < size; k++) {
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const x = -2 + spacing * i;
      const y = -2 + spacing * j;
      const z = -2 + spacing * k;
      field[i + size * (j + size * k)] = blob(x - 0.65, y, z) + blob(x + 0.65, y, z);
    }
  }
}

const image = vtk.vtkImageData({
  dimensions: [size, size, size],
  origin: [-2, -2, -2],
  spacing: [spacing, spacing, spacing],
});
const density = session.typedArrayInterface.toVTKAoSArray(field, 1, "Density");
image.getPointData().setScalars(density);

const contour = vtk.vtkContourFilter();
contour.setInputData(image);
contour.setValue(0, isoValue);
const mapper = vtk.vtkPolyDataMapper({ scalarVisibility: false });
mapper.setInputConnection(contour.getOutputPort());
const actor = vtk.vtkActor({ mapper });
actor.property.color = [0.9, 0.54, 0.27];
actor.property.edgeVisibility = true;

const renderer = vtk.vtkRenderer({ background: [0.08, 0.11, 0.16] });
renderer.addActor(actor);
renderer.resetCamera();
renderer.activeCamera.azimuth(15);
renderer.activeCamera.elevation(20);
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
console.log(`Extracted the ${isoValue} isosurface from ${field.length.toLocaleString()} samples.`);
