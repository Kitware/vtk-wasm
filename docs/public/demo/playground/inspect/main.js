const runtime = await vtkwasm.loadAsync({
  url: "https://raw.githubusercontent.com/Kitware/vtk-wasm/dist/latest/vtk-wasm32-emscripten.tar.gz",
  print: console.log,
  printErr: console.error,
});
const session = runtime.createStandaloneSession();

// VTK classes are factory functions. The returned object proxies a C++ instance.
const camera = session.vtk.vtkCamera();
const initial = camera.position;
camera.position = [2, 1, 4];
camera.azimuth(30);
const rotated = camera.getPosition();

const point = (values) => values.map((value) => value.toFixed(2)).join(", ");
const summary = `Initial position: ${point(initial)}\nAfter setting position and calling azimuth(): ${point(rotated)}`;
console.log(summary);

// toString() calls VTK's C++ Print() method, rather than printing a JS proxy.
document.querySelector("pre").textContent = `${summary}\n\n${camera.toString()}`;
camera.$delete();
