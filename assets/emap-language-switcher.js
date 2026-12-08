/* ERAMARINDO CORPORATION — 13-language switcher + permanent global identity */
(function () {
  "use strict";

  var ROOT = "/eramarindo-corporation-website/";
  var LOGO = ROOT + "assets/emap-official-logo.jpg";
  var STYLE = ROOT + "assets/emap-permanent-brand.css";
  var LANGUAGE_CODES = ["id", "en", "ar", "de", "fr", "zh-CN", "ja", "it", "iw", "es", "ko", "th", "hi"];
  var RTL_LANGUAGES = ["ar", "iw"];
  var STORAGE_KEY = "emap-language";
  var source = (document.documentElement.getAttribute("lang") || "id").toLowerCase().split("-")[0];

  // Existing pages use Indonesian or English as their authored source language.
  if (source !== "en" && source !== "id") source = "id";

  function setDocumentLanguage(language) {
    document.documentElement.lang = language === "iw" ? "he" : language;
    document.documentElement.dir = RTL_LANGUAGES.indexOf(language) !== -1 ? "rtl" : "ltr";
  }

  function clearTranslationCookie() {
    var paths = ["/", ROOT];
    var host = window.location.hostname;
    paths.forEach(function (path) {
      document.cookie = "googtrans=;path=" + path + ";max-age=0;SameSite=Lax";
      if (host) {
        document.cookie = "googtrans=;path=" + path + ";domain=" + host + ";max-age=0;SameSite=Lax";
        document.cookie = "googtrans=;path=" + path + ";domain=." + host + ";max-age=0;SameSite=Lax";
      }
    });
  }

  function setTranslationCookie(target) {
    if (!target || target === source) {
      clearTranslationCookie();
      return;
    }
    // Replace any stale translation cookie so Indonesian is not overridden
    // by a previous language selection saved under another cookie path.
    clearTranslationCookie();
    document.cookie = "googtrans=/" + source + "/" + target + ";path=/;SameSite=Lax;Secure";
    document.cookie = "googtrans=/" + source + "/" + target + ";path=" + ROOT + ";SameSite=Lax;Secure";
  }

  var remembered = "";
  try { remembered = localStorage.getItem(STORAGE_KEY) || ""; } catch (error) {}
  var initialLanguage = LANGUAGE_CODES.indexOf(remembered) !== -1 ? remembered : "id";
  setTranslationCookie(initialLanguage);
  setDocumentLanguage(initialLanguage);

  window.gtranslateSettings = {
    default_language: source,
    languages: LANGUAGE_CODES,
    wrapper_selector: "#emap-language-switcher"
  };

  function ensureBrandStyles() {
    var head = document.head || document.documentElement;
    if (!document.querySelector('link[data-emap-brand-style="true"]')) {
      var link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = STYLE;
      link.setAttribute("data-emap-brand-style", "true");
      head.appendChild(link);
    }
    if (!document.querySelector('link[data-emap-theme-style="true"]')) {
      var themeStyle = document.createElement("link");
      themeStyle.rel = "stylesheet";
      themeStyle.href = ROOT + "assets/emap-global-theme.css";
      themeStyle.setAttribute("data-emap-theme-style", "true");
      head.appendChild(themeStyle);
    }
    if (!document.querySelector('script[data-emap-theme-manager="true"]')) {
      var themeScript = document.createElement("script");
      themeScript.src = ROOT + "assets/emap-theme-manager.js";
      themeScript.defer = true;
      themeScript.setAttribute("data-emap-theme-manager", "true");
      head.appendChild(themeScript);
    }
  }

  function createLogo(className) {
    var img = document.createElement("img");
    img.src = LOGO;
    img.alt = "Logo resmi EMAP — PT. Eramarindo Anugerah Pratama";
    img.className = className;
    img.width = 48;
    img.height = 48;
    img.loading = "eager";
    return img;
  }

  function containsOfficialLogo(element) {
    if (!element) return false;
    return !!element.querySelector('img[src*="emap-logo"],img[src*="emap-official-logo"],img[alt*="Eramarindo"],img[alt*="EmAP"]');
  }

  function ensurePermanentBranding() {
    var header = document.querySelector("header");
    if (!header) {
      var fallback = document.createElement("div");
      fallback.className = "emap-global-sitebar";
      fallback.setAttribute("role", "banner");
      document.body.insertBefore(fallback, document.body.firstChild);
      header = fallback;
    }

    if (!containsOfficialLogo(header)) {
      var host = header.querySelector(".brand,.brand-lockup,.logo,.site-branding,[class*='brand']");
      if (host) {
        host.classList.add("emap-brand-host");
        host.insertBefore(createLogo("emap-global-header-logo"), host.firstChild);
      } else {
        var brand = document.createElement("a");
        brand.className = "emap-global-brand-link";
        brand.href = ROOT;
        brand.appendChild(createLogo("emap-global-header-logo"));
        var copy = document.createElement("span");
        copy.className = "emap-global-brand-copy";
        copy.innerHTML = "<strong>ERAMARINDO CORPORATION</strong><small>PT. ERAMARINDO ANUGERAH PRATAMA</small>";
        brand.appendChild(copy);
        header.insertBefore(brand, header.firstChild);
      }
    }

    var footer = document.querySelector("footer");
    if (footer && !containsOfficialLogo(footer)) {
      var footerBrand = document.createElement("a");
      footerBrand.className = "emap-global-footer-brand";
      footerBrand.href = ROOT;
      footerBrand.appendChild(createLogo("emap-global-footer-logo"));
      var footerCopy = document.createElement("span");
      footerCopy.innerHTML = "<strong>ERAMARINDO CORPORATION</strong><small>PT. ERAMARINDO ANUGERAH PRATAMA</small>";
      footerBrand.appendChild(footerCopy);
      footer.insertBefore(footerBrand, footer.firstChild);
    }

    var icon = document.querySelector('link[rel~="icon"]');
    if (!icon) {
      icon = document.createElement("link");
      icon.rel = "icon";
      document.head.appendChild(icon);
    }
    icon.type = "image/jpeg";
    icon.href = LOGO;
  }

  function mount() {
    if (document.getElementById("emap-language-control")) return;
    ensureBrandStyles();
    ensurePermanentBranding();

    var control = document.createElement("div");
    control.id = "emap-language-control";
    control.className = "emap-language-control";
    control.innerHTML =
      '<span class="emap-language-label">BAHASA / LANGUAGE</span>' +
      '<div id="emap-language-switcher" class="gtranslate_wrapper" aria-label="Pilih bahasa situs / Choose website language"></div>';

    var header = document.querySelector("header") || document.body;
    var target = header.querySelector(".header-actions") || header.querySelector("nav,.nav-links,.navlinks,.nav,.links,.topnav,.controls,.bar,.header-inner,.row") || header;
    target.appendChild(control);

    control.addEventListener("change", function (event) {
      var value = event.target && event.target.value;
      if (!value) return;
      var selected = String(value).split("|").pop();
      if (LANGUAGE_CODES.indexOf(selected) === -1) return;
      try { localStorage.setItem(STORAGE_KEY, selected); } catch (error) {}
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