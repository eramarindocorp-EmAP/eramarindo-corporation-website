/* ERAMARINDO CORPORATION — 13-language website switcher
 * Client-side translation powered by the GTranslate Website Translator widget.
 * Each page's original language is read from its <html lang="..."> attribute.
 */
(function () {
  "use strict";

  // Indonesian, English, Arabic, German, French, Chinese (Simplified),
  // Japanese, Italian, Hebrew, Spanish, Korean, Thai and Hindi.
  // GTranslate uses "iw" as its language code for Hebrew.
  var LANGUAGE_CODES = [
    "id", "en", "ar", "de", "fr", "zh-CN",
    "ja", "it", "iw", "es", "ko", "th", "hi"
  ];
  var RTL_LANGUAGES = ["ar", "iw"];
  var STORAGE_KEY = "emap-language";
  var source = (document.documentElement.getAttribute("lang") || "id")
    .toLowerCase()
    .split("-")[0];

  if (source !== "en" && source !== "id") source = "id";

  function setDocumentLanguage(language) {
    // "iw" is the GTranslate code; "he" is the modern HTML language tag.
    document.documentElement.lang = language === "iw" ? "he" : language;
    document.documentElement.dir =
      RTL_LANGUAGES.indexOf(language) !== -1 ? "rtl" : "ltr";
  }

  function setTranslationCookie(target) {
    if (!target || target === source) {
      document.cookie = "googtrans=;path=/;max-age=0;SameSite=Lax";
      return;
    }
    document.cookie =
      "googtrans=/" + source + "/" + target + ";path=/;SameSite=Lax";
  }

  var remembered = "";
  try {
    remembered = localStorage.getItem(STORAGE_KEY) || "";
  } catch (error) {}

  if (LANGUAGE_CODES.indexOf(remembered) !== -1) {
    setTranslationCookie(remembered);
    setDocumentLanguage(remembered);
  }

  window.gtranslateSettings = {
    default_language: source,
    languages: LANGUAGE_CODES,
    wrapper_selector: "#emap-language-switcher"
  };

  function mount() {
    if (document.getElementById("emap-language-control")) return;

    var control = document.createElement("div");
    control.id = "emap-language-control";
    control.className = "emap-language-control";
    control.innerHTML =
      '<span class="emap-language-label">LANGUAGE</span>' +
      '<div id="emap-language-switcher" class="gtranslate_wrapper" ' +
      'aria-label="Choose website language"></div>';

    var target =
      document.querySelector("header .nav-links") ||
      document.querySelector("header .navlinks") ||
      document.querySelector("header nav") ||
      document.querySelector("header .controls") ||
      document.querySelector("header .bar") ||
      document.querySelector("header .header-inner") ||
      document.querySelector("header .row") ||
      document.querySelector("header");

    if (!target) {
      target = document.createElement("div");
      target.className = "emap-language-fallback";
      document.body.insertBefore(target, document.body.firstChild);
    }
    target.appendChild(control);

    var style = document.createElement("style");
    style.textContent = [
      ".emap-language-control{display:inline-flex;align-items:center;gap:7px;margin:4px 0 4px 8px;vertical-align:middle;flex:0 0 auto;}",
      ".emap-language-label{font:800 9px/1 Arial,sans-serif;letter-spacing:.12em;color:#c9a96a;white-space:nowrap;}",
      "#emap-language-switcher{display:inline-flex;align-items:center;min-width:120px;}",
      "#emap-language-switcher select{max-width:170px;min-width:125px;height:34px;padding:0 27px 0 10px;border:1px solid rgba(201,169,106,.62);border-radius:999px;background:#0b1b2d;color:#f4ead5;font:700 11px Arial,sans-serif;cursor:pointer;}",
      "#emap-language-switcher select:focus{outline:2px solid #22c8e8;outline-offset:2px;}",
      "body[data-theme=light] #emap-language-switcher select,body.light #emap-language-switcher select{background:#fff;color:#1b2b40;border-color:#b99a5e;}",
      ".emap-language-fallback{position:fixed;top:12px;right:12px;z-index:99999;background:#071426;padding:7px;border-radius:10px;}",
      ".emap-language-fallback .emap-language-label{display:none;}",
      "@media(max-width:760px){.emap-language-control{margin:7px 0;}.emap-language-label{font-size:8px;}#emap-language-switcher select{max-width:145px;min-width:115px;height:32px;font-size:10px;}}",
      "html[dir=rtl] body{direction:rtl;text-align:start;}",
      "html[dir=rtl] .emap-language-control{margin-right:8px;margin-left:0;}",
      "html[dir=rtl] .emap-language-control select{direction:rtl;text-align:right;}"
    ].join("");

    document.head.appendChild(style);

    control.addEventListener("change", function (event) {
      var value = event.target && event.target.value;
      if (!value) return;

      var selected = String(value).split("|").pop();
      if (LANGUAGE_CODES.indexOf(selected) === -1) return;

      try {
        localStorage.setItem(STORAGE_KEY, selected);
      } catch (error) {}

      setTranslationCookie(selected);
      setDocumentLanguage(selected);
    }, true);

    var script = document.createElement("script");
    script.src = "https://cdn.gtranslate.net/widgets/latest/dropdown.js";
    script.defer = true;
    script.onerror = function () {
      var note = document.createElement("span");
      note.className = "emap-language-load-error";
      note.setAttribute("role", "status");
      note.textContent = "Language service temporarily unavailable";
      note.style.cssText = "font:10px Arial,sans-serif;color:#c9a96a";
      control.appendChild(note);
    };
    document.head.appendChild(script);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount, { once: true });
  } else {
    mount();
  }
})();
