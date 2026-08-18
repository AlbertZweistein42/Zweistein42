import { renderApp } from "./app";

function bind(): void {
  document.querySelector("#country")?.addEventListener("change", renderApp);
  document.querySelector("#segment")?.addEventListener("change", renderApp);
  document.querySelector("#query")?.addEventListener("input", renderApp);
  window.addEventListener("hashchange", renderApp);
}

bind();
renderApp();
