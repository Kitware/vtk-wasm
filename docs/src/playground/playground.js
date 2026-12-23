import { Compartment, EditorState } from "@codemirror/state";
import { basicSetup, EditorView } from "codemirror";
import { html } from "@codemirror/lang-html";
import { javascript } from "@codemirror/lang-javascript";
import { css } from "@codemirror/lang-css";
import { githubDark, githubLight } from "@uiw/codemirror-theme-github";
import { previewDocument } from "./preview.js";

const demo = document.querySelector("#demo");
const editor = document.querySelector("#editor");
const tabs = [...document.querySelectorAll("[role=tab]")];
const preview = document.querySelector("#preview");
const output = document.querySelector("#console");
const status = document.querySelector("#status");
const busy = document.querySelector("#busy");
const runButton = document.querySelector("#run");
const resetButton = document.querySelector("#reset");
const themeSelect = document.querySelector("#theme");
const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
const editorTheme = new Compartment();
let activeTheme = githubDark;
const view = new EditorView({ parent: editor, extensions: [editorTheme.of(activeTheme)] });
const languages = { "index.html": html(), "main.js": javascript(), "style.css": css() };
let selected = "main.js";
let originals;
let sessionURL;
let states;
let frame;
let request;

/**
 * Apply the selected page and editor themes while preserving each file's state.
 * @returns {void}
 */
function updateTheme() {
  const dark = themeSelect.value === "dark" || (themeSelect.value === "auto" && systemTheme.matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  activeTheme = dark ? githubDark : githubLight;
  const effects = editorTheme.reconfigure(activeTheme);
  if (states) {
    states[selected] = view.state;
    for (const file of Object.keys(states)) {
      states[file] = states[file].update({ effects }).state;
    }
    view.setState(states[selected]);
  } else {
    view.dispatch({ effects });
  }
}

function append(level, text) {
  const line = document.createElement("div");
  line.className = `console-${level}`;
  line.textContent = text.slice(0, 8000);
  const atBottom = output.scrollHeight - output.scrollTop - output.clientHeight < 24;
  output.append(line);
  if (output.childElementCount > 250) output.firstElementChild.remove();
  if (atBottom) output.scrollTop = output.scrollHeight;
}

function clearConsole() {
  output.replaceChildren();
}

function setBusy(loading, message = "") {
  busy.hidden = !loading;
  preview.setAttribute("aria-busy", String(loading));
  status.textContent = message;
}

function selectTab(file) {
  selected = file;
  for (const tab of tabs) {
    const active = tab.dataset.file === file;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    if (active) editor.setAttribute("aria-labelledby", tab.id);
  }
  if (states) view.setState(states[file]);
}

function run() {
  if (!states) return;
  states[selected] = view.state;
  const files = Object.fromEntries(Object.entries(states).map(([file, state]) => [file, state.doc.toString()]));
  clearConsole();
  frame = undefined;
  preview.replaceChildren();
  setBusy(true, "Running…");
  try {
    const next = document.createElement("iframe");
    next.title = `${demo.selectedOptions[0].textContent} preview`;
    next.setAttribute("sandbox", "allow-scripts");
    next.srcdoc = previewDocument(files, sessionURL);
    frame = next;
    preview.replaceChildren(frame);
  } catch (error) {
    setBusy(false, "Could not prepare preview");
    append("error", error.message);
  }
}

function reset() {
  states = Object.fromEntries(Object.entries(originals).map(([file, doc]) => [file, EditorState.create({
    doc,
    extensions: [basicSetup, languages[file], editorTheme.of(activeTheme), EditorView.contentAttributes.of({ "aria-label": file })],
  })]));
  selectTab(selected);
  run();
}

async function loadDemo() {
  request?.abort();
  request = new AbortController();
  const { signal } = request;
  const url = new URL(`${demo.value}/`, new URL(demo.dataset.root, location.href));
  states = undefined;
  frame = undefined;
  preview.replaceChildren();
  clearConsole();
  runButton.disabled = resetButton.disabled = true;
  view.setState(EditorState.create({ extensions: [editorTheme.of(activeTheme)] }));
  setBusy(true, "Loading demo…");
  try {
    const files = await Promise.all(Object.keys(languages).map(async (file) => {
      const response = await fetch(new URL(file, url), { signal });
      if (!response.ok) throw new Error(`Could not load ${file} (HTTP ${response.status})`);
      return [file, await response.text()];
    }));
    if (signal.aborted) return;
    originals = Object.fromEntries(files);
    sessionURL = url.href;
    selected = "main.js";
    reset();
    runButton.disabled = resetButton.disabled = false;
  } catch (error) {
    if (signal.aborted) return;
    setBusy(false, "Could not load demo");
    append("error", error.message);
  }
}

for (const [index, tab] of tabs.entries()) {
  tab.addEventListener("click", () => {
    if (states) states[selected] = view.state;
    selectTab(tab.dataset.file);
  });
  tab.addEventListener("keydown", (event) => {
    const target = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (typeof target !== "number") return;
    event.preventDefault();
    tabs[target].click();
    tabs[target].focus();
  });
}

try {
  const savedTheme = localStorage.getItem("starlight-theme");
  if (["auto", "light", "dark"].includes(savedTheme)) themeSelect.value = savedTheme;
} catch {
  // Browsers can block storage while still allowing theme changes.
}
updateTheme();
themeSelect.addEventListener("change", () => {
  updateTheme();
  try {
    localStorage.setItem("starlight-theme", themeSelect.value === "auto" ? "" : themeSelect.value);
  } catch {
    // Keep the selected theme even when the browser blocks storage.
  }
});
systemTheme.addEventListener("change", updateTheme);

demo.addEventListener("change", loadDemo);
runButton.addEventListener("click", run);
resetButton.addEventListener("click", reset);
document.querySelector("#clear").addEventListener("click", clearConsole);
window.addEventListener("message", (event) => {
  if (!frame || event.source !== frame.contentWindow || event.origin !== "null") return;
  const { type, level, text } = event.data ?? {};
  if (type === "playground-ready") setBusy(false);
  if (type === "playground-console" && ["log", "info", "warn", "error"].includes(level) && typeof text === "string") {
    append(level, text);
  }
});
loadDemo();
