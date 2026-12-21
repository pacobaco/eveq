(function () {
  var script = document.currentScript;
  if (!script) return;
  var origin = script.getAttribute("data-eveq-origin");
  if (!origin) {
    try {
      origin = new URL(script.src).origin;
    } catch (err) {
      return;
    }
  }
  origin = origin.replace(/\/$/, "");

  function mount(node) {
    var kind = node.getAttribute("data-eveq") || "player";
    if (kind !== "player" && kind !== "chat" && kind !== "archive") kind = "player";
    var iframe = document.createElement("iframe");
    iframe.src = origin + "/embed/" + kind;
    iframe.title = node.getAttribute("data-eveq-title") || "eveq " + kind;
    iframe.setAttribute("loading", "lazy");
    iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    iframe.style.width = node.getAttribute("data-eveq-width") || "100%";
    iframe.style.height = node.getAttribute("data-eveq-height") || "480px";
    iframe.style.border = "0";
    iframe.style.display = "block";
    node.appendChild(iframe);
    iframe.addEventListener("load", function () {
      iframe.contentWindow && iframe.contentWindow.postMessage({ type: "eveq:hello" }, origin);
    });
    window.addEventListener("message", function (event) {
      if (event.origin !== origin) return;
      if (!event.data || event.data.type !== "eveq:resize") return;
      if (event.source !== iframe.contentWindow) return;
      var height = Number(event.data.height);
      if (!Number.isFinite(height) || height < 80) return;
      iframe.style.height = Math.ceil(height) + "px";
    });
  }

  var nodes = document.querySelectorAll("[data-eveq]");
  for (var i = 0; i < nodes.length; i += 1) mount(nodes[i]);
})();
