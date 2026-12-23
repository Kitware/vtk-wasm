function installPreviewBridge(parentOrigin) {
  function format(value) {
    if (value instanceof Error) return value.stack || value.message;
    if (typeof value === "string") return value;
    try {
      return JSON.stringify(value) ?? String(value);
    } catch {
      return Object.prototype.toString.call(value);
    }
  }

  function send(level, text) {
    window.parent.postMessage({ type: "playground-console", level, text }, parentOrigin);
  }

  for (const level of ["log", "info", "warn", "error"]) {
    const original = console[level].bind(console);
    console[level] = (...args) => {
      original(...args);
      send(level, args.map(format).join(" "));
    };
  }
  window.addEventListener("error", (event) => {
    if (event.message) {
      send("error", event.error ? format(event.error) : event.message);
    } else {
      const resource = event.target.getAttribute?.("src") || event.target.getAttribute?.("href");
      if (resource) send("error", `Could not load ${resource.startsWith("data:") ? "an edited file" : resource}`);
    }
  }, true);
  window.addEventListener("unhandledrejection", (event) => {
    send("error", format(event.reason));
  });

  // The document can finish loading before top-level await in main.js settles.
  const modules = [];
  window.addEventListener("playground-module", (event) => modules.push(event.detail));
  window.addEventListener("load", async () => {
    await Promise.allSettled(modules);
    window.parent.postMessage({ type: "playground-ready" }, parentOrigin);
  }, { once: true });
}

export function previewDocument(files, demoURL) {
  const doc = new DOMParser().parseFromString(files["index.html"], "text/html");
  const base = doc.createElement("base");
  base.href = demoURL;
  if (!doc.querySelector("base[href]")) doc.head.prepend(base);

  const bridge = doc.createElement("script");
  bridge.textContent = `(${installPreviewBridge.toString()})(${JSON.stringify(location.origin)});`;
  doc.head.prepend(bridge);

  // Keep the script's type and execution order. Data URLs keep edited source
  // such as a JS string containing </script> from breaking the HTML document.
  for (const script of doc.querySelectorAll("script[src]")) {
    if (new URL(script.getAttribute("src"), demoURL).href === new URL("main.js", demoURL).href) {
      const code = `${files["main.js"]}\n//# sourceURL=playground/main.js`;
      const url = `data:text/javascript;charset=utf-8,${encodeURIComponent(code.toWellFormed())}`;
      if (script.type === "module") {
        // Catch evaluation failures here; opaque module errors can be hidden from window.onerror.
        script.removeAttribute("src");
        script.textContent = `
          const ready = import(${JSON.stringify(url)}).catch((error) => console.error(error));
          window.dispatchEvent(new CustomEvent("playground-module", { detail: ready }));
          await ready;
        `;
      } else {
        script.src = url;
      }
    }
  }
  for (const link of doc.querySelectorAll('link[rel="stylesheet"][href]')) {
    if (new URL(link.getAttribute("href"), demoURL).href === new URL("style.css", demoURL).href) {
      link.href = `data:text/css;charset=utf-8,${encodeURIComponent(files["style.css"].toWellFormed())}`;
    }
  }
  return `<!doctype html>\n${doc.documentElement.outerHTML}`;
}
