/* ERAMARINDO CORPORATION — persistent global DAY/NIGHT mode v1.1 */
(function () {
  "use strict";

  var STORAGE_KEY = "emap-theme";
  var button = null;
  var media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: light)") : null;

  function readSavedTheme() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "light" || saved === "dark") return saved;
    } catch (error) {}
    return null;
  }

  function currentPreference() {
    return readSavedTheme() || (media && media.matches ? "light" : "dark");
  }

  function applyTheme(theme) {
    if (theme !== "light" && theme !== "dark") theme = "dark";
    document.body.setAttribute("data-theme", theme);
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.style.colorScheme = theme;

    var themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.setAttribute("content", theme === "light" ? "#F3F6FA" : "#071426");

    if (button) {
      button.textContent = theme === "light" ? "☾ NIGHT MODE" : "☀ DAY MODE";
      button.setAttribute("aria-pressed", String(theme === "light"));
      button.setAttribute("aria-label", theme === "light" ? "Switch to night mode" : "Switch to day mode");
      button.setAttribute("title", theme === "light" ? "Switch to night mode" : "Switch to day mode");
    }
  }

  function saveTheme(theme) {
    try { localStorage.setItem(STORAGE_KEY, theme); } catch (error) {}
    applyTheme(theme);
  }

  function mountButton() {
    if (!document.body) return;

    button = document.getElementById("emap-theme-toggle") || document.getElementById("themeToggle");

    if (button) {
      button.id = "emap-theme-toggle";
      button.classList.add("emap-theme-control");
    } else {
      button = document.createElement("button");
      button.type = "button";
      button.id = "emap-theme-toggle";
      button.className = "emap-theme-control";
      var controlHost = document.getElementById("emap-language-control");
      var header = document.querySelector("header");
      var nav = header && header.querySelector("nav");
      (controlHost || nav || header || document.body).appendChild(button);
    }

    applyTheme(currentPreference());

    if (!button.dataset.emapThemeBound) {
      button.dataset.emapThemeBound = "true";
      /*
       * Capture phase deliberately takes ownership of legacy page buttons.
       * This prevents older per-page click handlers from toggling twice.
       */
      button.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopImmediatePropagation();
        var next = document.body.getAttribute("data-theme") === "light" ? "dark" : "light";
        saveTheme(next);
      }, true);
    }

    if (!window.__emapThemeStorageListenerBound) {
      window.__emapThemeStorageListenerBound = true;
      window.addEventListener("storage", function (event) {
        if (event.key === STORAGE_KEY && (event.newValue === "light" || event.newValue === "dark")) {
          applyTheme(event.newValue);
        }
      });
    }

    if (media && media.addEventListener && !window.__emapThemeMediaListenerBound) {
      window.__emapThemeMediaListenerBound = true;
      media.addEventListener("change", function (event) {
        if (!readSavedTheme()) applyTheme(event.matches ? "light" : "dark");
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountButton, { once: true });
  } else {
    mountButton();
  }
})();