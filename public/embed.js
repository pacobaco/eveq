(function () {
  var script = document.currentScript;
  if (!script) return;
  var origin = script.getAttribute("data-origin") || new URL(script.src).origin;
  var mounts = document.querySelectorAll("[data-babylon-live]");
  if (!mounts.length) {
    mounts = [script.parentElement || document.body];
  }

  function widgetName(node) {
    return (node.getAttribute("data-babylon-live") || "player").trim() || "player";
  }

  function mount(node) {
    var name = widgetName(node);
    if (name !== "player" && name !== "chat" && name !== "archive") name = "player";
    var iframe = document.createElement("iframe");
    iframe.src = origin.replace(/\/$/, "") + "/embed/" + name;
    iframe.title = "Live " + name;
    iframe.setAttribute("loading", "lazy");
    iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    iframe.style.width = node.getAttribute("data-width") || "100%";
    iframe.style.height = node.getAttribute("data-height") || (name === "player" ? "420px" : "480px");
    iframe.style.border = "0";
    iframe.style.display = "block";
    iframe.style.maxWidth = "100%";
    node.appendChild(iframe);
    return iframe;
  }

  var frames = [];
  for (var i = 0; i < mounts.length; i += 1) {
    frames.push(mount(mounts[i]));
  }

  window.addEventListener("message", function (event) {
    if (event.origin !== origin) return;
    var data = event.data;
    if (!data || data.type !== "babylon-live:resize" || typeof data.height !== "number") return;
    for (var i = 0; i < frames.length; i += 1) {
      if (frames[i].contentWindow === event.source) {
        frames[i].style.height = Math.max(120, Math.ceil(data.height)) + "px";
      }
    }
  });
})();
