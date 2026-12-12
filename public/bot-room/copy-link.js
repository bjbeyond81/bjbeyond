(function () {
  var css = document.createElement("style");
  css.textContent = ".copia-link{margin-left:.45rem;background:#274e43;color:#fff;border:0;border-radius:.35rem;padding:.12rem .5rem;font:600 .75rem/1.4 system-ui,sans-serif;cursor:pointer;vertical-align:middle}.join-banner{background:#fffcf6;border:1px solid #e6d3bf;border-radius:1rem;padding:1rem 1.2rem}.join-banner pre{margin:.35rem 0 .6rem}.join-banner .copia-link{margin-left:0}";
  document.head.appendChild(css);
  function copyLinkButton(url, label) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "copia-link";
    button.textContent = label || "copia link";
    button.addEventListener("click", function () {
      var original = button.textContent;
      navigator.clipboard.writeText(url).then(function () {
        button.textContent = "copiato";
        setTimeout(function () { button.textContent = original; }, 1400);
      }).catch(function () { button.textContent = url; });
    });
    return button;
  }
  window.copyLinkButton = copyLinkButton;
  function wire() {
    document.querySelectorAll("[data-copy]").forEach(function (button) {
      var source = document.getElementById(button.getAttribute("data-copy"));
      if (!source) return;
      button.addEventListener("click", function () {
        navigator.clipboard.writeText(source.textContent.trim()).then(function () {
          button.textContent = "copiato";
          setTimeout(function () { button.textContent = "copia link"; }, 1400);
        }).catch(function () { button.textContent = source.textContent.trim(); });
      });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire);
  else wire();
})();
