// NusaStat bootstrap: hash routing, chart redraw on resize.
import { render } from "./views.js";

window.addEventListener("hashchange", render);

let resizeTimer = null;
window.addEventListener("resize", () => {
  window.clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(render, 180);
});

render();
