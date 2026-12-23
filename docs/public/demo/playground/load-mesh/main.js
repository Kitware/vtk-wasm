// The Stanford bunny mesh comes from PyVista's example data. Try another
// URL serving a .vtp file; its server must allow cross-origin fetches.
const meshURL = "https://raw.githubusercontent.com/pyvista/vtk-data/5a3de12d34c24aa5dd5e5db1cbc2defebc0d4da3/Data/Bunny.vtp";
let response;
try {
  response = await fetch(meshURL);
} catch {
  throw new Error(`Could not fetch ${meshURL}. Check the URL and the server's CORS policy.`);
}
if (!response.ok) throw new Error(`Could not fetch ${meshURL} (HTTP ${response.status}).`);
const contents = await response.text();
const xml = new DOMParser().parseFromString(contents, "application/xml");
if (xml.documentElement.getAttribute("type") !== "PolyData" || xml.documentElement.localName !== "VTKFile") {
  throw new Error("Expected an XML VTK PolyData (.vtp) file. Use ASCII or base64-encoded data.");
}

const runtime = await vtkwasm.loadAsync({
  url: "https://raw.githubusercontent.com/Kitware/vtk-wasm/dist/latest/vtk-wasm32-emscripten.tar.gz",
  print: console.log,
  printErr: console.error,
});
const session = runtime.createStandaloneSession();
const vtk = session.vtk;
const reader = vtk.vtkXMLPolyDataReader();
reader.readFromInputStringOn();
reader.setInputString(contents);
reader.update();
const mesh = reader.getOutputAsDataSet();
if (!mesh?.getNumberOfPoints()) throw new Error("VTK could not read any points from the mesh.");
console.log(`Loaded ${mesh.getNumberOfPoints()} points and ${mesh.getNumberOfCells()} cells.`);

const mapper = vtk.vtkPolyDataMapper();
mapper.setInputConnection(reader.getOutputPort());
const actor = vtk.vtkActor({ mapper });
actor.property.color = [0.38, 0.82, 0.72];
const renderer = vtk.vtkRenderer({ background: [0.08, 0.11, 0.16] });
renderer.addActor(actor);
renderer.resetCamera();
renderer.activeCamera.azimuth(25);
renderer.activeCamera.elevation(15);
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
console.log("Mesh rendered.");
