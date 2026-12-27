/* ERAMARINDO CORPORATION — 13-language switcher + permanent global identity */
(function () {
  "use strict";

  var ROOT = "/eramarindo-corporation-website/";
  var LOGO = ROOT + "assets/emap-official-logo.jpg?v=20261213-official-emap";
  var STYLE = ROOT + "assets/emap-permanent-brand.css?v=20261208-brandfix1";
  var LANGUAGE_CODES = ["id", "en", "ar", "de", "fr", "zh-CN", "ja", "it", "iw", "es", "ko", "th", "hi"];
  var RTL_LANGUAGES = ["ar", "iw"];
  function countLanguageMarkers(text, markers) {
    var escaped = markers.map(function (word) {
      return word.replace(/[.*+?^${}()|[\]\\]/g, "\\  var source = (document.documentElement.getAttribute("lang") || "id").toLowerCase().split("-")[0];

  // GTranslate v5 manages its own language state. Do not write legacy
  // googtrans cookies or override its internal language storage.
  if (source !== "en" && source !== "id") source = "id";");
    });
    var expression = new RegExp("\\b(?:" + escaped.join("|") + ")\\b", "gi");
    return (text.match(expression) || []).length;
  }

  function detectPageSourceLanguage() {
    var override = (document.documentElement.getAttribute("data-emap-source-language") || "").toLowerCase();
    if (override === "en" || override === "id") return override;

    var bodyText = document.body ? (document.body.innerText || document.body.textContent || "") : "";
    bodyText = bodyText.replace(/\\s+/g, " ").trim();
    if (bodyText.length >= 160) {
      var indonesianMarkers = [
        "yang", "dan", "untuk", "dengan", "dalam", "dari", "adalah", "pada",
        "serta", "atau", "tidak", "sebagai", "terhadap", "bahwa", "ini",
        "tersebut", "menjadi", "akan", "telah", "setiap", "kebutuhan",
        "pelaksanaan", "pengawasan", "pengelolaan", "pengaturan", "tujuan",
        "ruang lingkup", "persetujuan", "ketentuan", "berlaku", "dapat",
        "harus", "perusahaan", "pegawai", "karyawan", "jabatan", "anggaran",
        "tata kelola", "sumber daya", "pemerintah", "masyarakat"
      ];
      var englishMarkers = [
        "the", "and", "for", "with", "from", "this", "that", "these",
        "those", "are", "is", "was", "were", "will", "shall", "must",
        "should", "policy", "governance", "department", "framework",
        "system", "implementation", "requirements", "scope", "purpose",
        "management", "business", "financial", "control", "process",
        "performance", "evidence", "approval", "responsibility", "standard",
        "organization", "employee", "budget", "procurement", "supply chain"
      ];
      var idScore = countLanguageMarkers(bodyText, indonesianMarkers);
      var enScore = countLanguageMarkers(bodyText, englishMarkers);
      if (idScore >= 7 && idScore > enScore * 1.12) return "id";
      if (enScore >= 7 && enScore > idScore * 1.12) return "en";
    }

    var declared = (document.documentElement.getAttribute("lang") || "id").toLowerCase().split("-")[0];
    return declared === "en" ? "en" : "id";
  }

  // Determine the translation source from an explicit page override or the
  // dominant language of the rendered page. Several legacy pages had an
  // inaccurate lang="id" declaration despite English source content.
  var source = detectPageSourceLanguage();
  document.documentElement.setAttribute("data-emap-detected-source-language", source);
  document.documentElement.setAttribute("lang", source);

  // GTranslate v5 manages its own language state. Do not write legacy
  // googtrans cookies or override its internal language storage.

  window.gtranslateSettings = {
    default_language: source,
    languages: LANGUAGE_CODES,
    native_language_names: true,
    wrapper_selector: "#emap-language-switcher"
  };

  function ensureBrandStyles() {
    var head = document.head || document.documentElement;
    if (!document.querySelector('link[data-emap-global-visual-style="true"],link[href*="emap-global-upgrade.css"]')) {
      var visualStyle = document.createElement("link");
      visualStyle.rel = "stylesheet";
      visualStyle.href = ROOT + "assets/emap-global-upgrade.css?v=20261222-global-visual-v3";
      visualStyle.setAttribute("data-emap-global-visual-style", "true");
      head.appendChild(visualStyle);
    }
    if (!document.querySelector('link[data-emap-brand-style="true"],link[href*="emap-permanent-brand.css"]')) {
      var link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = STYLE;
      link.setAttribute("data-emap-brand-style", "true");
      head.appendChild(link);
    }
    if (!document.querySelector('link[data-emap-theme-style="true"],link[href*="emap-global-theme.css"]')) {
      var themeStyle = document.createElement("link");
      themeStyle.rel = "stylesheet";
      themeStyle.href = ROOT + "assets/emap-global-theme.css";
      themeStyle.setAttribute("data-emap-theme-style", "true");
      head.appendChild(themeStyle);
    }
    if (!document.querySelector('script[data-emap-theme-manager="true"],script[src*="emap-theme-manager.js"]')) {
      var themeScript = document.createElement("script");
      themeScript.src = ROOT + "assets/emap-theme-manager.js";
      themeScript.defer = true;
      themeScript.setAttribute("data-emap-theme-manager", "true");
      head.appendChild(themeScript);
    }
    if (!document.querySelector('link[data-emap-professional-header="true"]')) {
      var headerStyle = document.createElement("link");
      headerStyle.rel = "stylesheet";
      headerStyle.href = ROOT + "assets/emap-professional-header.css?v=20261214-enterprise6";
      headerStyle.setAttribute("data-emap-professional-header", "true");
      head.appendChild(headerStyle);
    }
    if (!document.querySelector('link[data-emap-corporate-experience="true"]')) {
      var corporateExperienceStyle = document.createElement("link");
      corporateExperienceStyle.rel = "stylesheet";
      corporateExperienceStyle.href = ROOT + "assets/emap-corporate-experience.css?v=20261225-enterprise01";
      corporateExperienceStyle.setAttribute("data-emap-corporate-experience", "true");
      head.appendChild(corporateExperienceStyle);
    }
  }

  function ensureSiteTools() {
    if (document.querySelector('script[data-emap-site-tools="true"],script[src*="emap-site-tools.js"]')) return;
    var script = document.createElement("script");
    script.src = ROOT + "assets/emap-site-tools.js?v=20261216-eifc01";
    script.defer = true;
    script.setAttribute("data-emap-site-tools", "true");
    document.head.appendChild(script);
  }

  // Non-critical global widgets are loaded only after the document's first
  // full load. This keeps third-party language services and site tools from
  // delaying the first usable render of content pages.
  function afterInitialPageLoad(callback, delay) {
    var schedule = function () {
      window.setTimeout(callback, Math.max(0, Number(delay) || 0));
    };
    if (document.readyState === "complete") {
      schedule();
    } else {
      window.addEventListener("load", schedule, { once: true });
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

  function setOfficialLogoImage(img, className) {
    if (!img) return;
    img.src = LOGO;
    img.alt = "Logo resmi EMAP — PT. Eramarindo Anugerah Pratama";
    if (className) img.classList.add(className);
    img.loading = "eager";
    img.decoding = "async";
  }

  function getLogoFromHost(host) {
    if (!host) return null;
    if (host.matches && host.matches("img")) return host;
    return host.querySelector("img");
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

    var headerHost = header.querySelector(".brand,.brand-lockup,.logo,.site-branding,[class*='brand']");
    var headerLogo = getLogoFromHost(headerHost);
    if (headerHost) {
      if (!headerLogo) {
        headerLogo = createLogo("emap-global-header-logo");
        headerHost.insertBefore(headerLogo, headerHost.firstChild);
      } else {
        setOfficialLogoImage(headerLogo, "emap-global-header-logo");
      }
    } else {
      headerLogo = header.querySelector('img[src*="emap-official-logo.jpg"],img[src*="emap-logo.jpg"],img[alt*="logo" i],img[alt*="Eramarindo" i],img[alt*="EmAP" i]');
      if (headerLogo) {
        setOfficialLogoImage(headerLogo, "emap-global-header-logo");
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
    if (footer) {
      var footerHost = footer.querySelector(".footer-brand,.brand,.site-branding,[class*='footer-brand']");
      var footerLogo = getLogoFromHost(footerHost);
      if (footerHost) {
        if (!footerLogo) {
          footerLogo = createLogo("emap-global-footer-logo");
          footerHost.insertBefore(footerLogo, footerHost.firstChild);
        } else {
          setOfficialLogoImage(footerLogo, "emap-global-footer-logo");
        }
      } else {
        footerLogo = footer.querySelector('img[src*="emap-official-logo.jpg"],img[src*="emap-logo.jpg"],img[alt*="logo" i],img[alt*="Eramarindo" i],img[alt*="EmAP" i]');
        if (footerLogo) {
          setOfficialLogoImage(footerLogo, "emap-global-footer-logo");
        } else {
          // Replace a plain text footer identity with the global logo lockup.
          // This prevents the old page-level company label from appearing twice.
          Array.prototype.slice.call(footer.querySelectorAll("strong,b"))
            .filter(function (node) {
              return (node.textContent || "").replace(/\s+/g, " ").trim().toUpperCase() === "ERAMARINDO CORPORATION";
            })
            .forEach(function (node) { node.remove(); });

          var footerBrand = document.createElement("a");
          footerBrand.className = "emap-global-footer-brand";
          footerBrand.href = ROOT;
          footerBrand.appendChild(createLogo("emap-global-footer-logo"));
          var footerCopy = document.createElement("span");
          footerCopy.innerHTML = "<strong>ERAMARINDO CORPORATION</strong><small>PT. ERAMARINDO ANUGERAH PRATAMA</small>";
          footerBrand.appendChild(footerCopy);
          var footerContainer = footer.querySelector(".footer-inner,.wrap,.container") || footer;
          footerContainer.insertBefore(footerBrand, footerContainer.firstChild);
        }
      }
    }

    // Normalize every in-page reference to either official or legacy logo asset.
    // This also applies a cache-busting version after a brand asset replacement.
    var logoImages = document.querySelectorAll('img[src*="emap-official-logo.jpg"],img[src*="emap-logo.jpg"]');
    logoImages.forEach(function (img) { img.src = LOGO; });

    var icon = document.querySelector('link[rel~="icon"]');
    if (!icon) {
      icon = document.createElement("link");
      icon.rel = "icon";
      document.head.appendChild(icon);
    }
    icon.type = "image/jpeg";
    icon.href = LOGO;
  }


  function ensureGlobalMetadata() {
    var head = document.head;
    if (!head) return;
    if (!document.querySelector('meta[name="viewport"]')) {
      var viewport = document.createElement("meta");
      viewport.name = "viewport";
      viewport.content = "width=device-width, initial-scale=1";
      head.appendChild(viewport);
    }
    if (!document.querySelector('meta[name="theme-color"]')) {
      var theme = document.createElement("meta");
      theme.name = "theme-color";
      theme.content = "#071426";
      head.appendChild(theme);
    }
    var title = (document.title || "Eramarindo Corporation").trim();
    var description = document.querySelector('meta[name="description"]');
    if (!description) {
      var heading = document.querySelector("main h1, .hero h1, h1");
      var summary = heading ? heading.textContent.replace(/\s+/g, " ").trim() : title;
      description = document.createElement("meta");
      description.name = "description";
      description.content = (summary + " | Eramarindo Corporation — BUILD THE SYSTEM. STRENGTHEN THE NATION.").slice(0, 160);
      head.appendChild(description);
    }
    function ensureProperty(property, content) {
      if (document.querySelector('meta[property="' + property + '"]')) return;
      var meta = document.createElement("meta");
      meta.setAttribute("property", property);
      meta.content = content;
      head.appendChild(meta);
    }
    ensureProperty("og:type", "website");
    ensureProperty("og:title", title);
    ensureProperty("og:description", description.content);
    ensureProperty("og:image", LOGO);
    if (!document.querySelector('meta[name="twitter:card"]')) {
      var card = document.createElement("meta");
      card.name = "twitter:card";
      card.content = "summary_large_image";
      head.appendChild(card);
    }
    if (!document.documentElement.getAttribute("lang")) {
      document.documentElement.setAttribute("lang", "id");
    }
  }

  function ensureResponsiveNavigation() {
    var header = document.querySelector("header");
    if (!header) return;
    var nav = header.querySelector("nav");
    if (!nav) return;
    if (!nav.id) nav.id = "emap-global-main-navigation";
    var toggle = header.querySelector(".menu-toggle,[data-emap-menu-toggle]");
    if (toggle) return; // Existing page-specific menu controls retain their own behavior.
    toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "menu-toggle emap-global-menu-toggle";
    toggle.textContent = "MENU";
    toggle.setAttribute("aria-controls", nav.id);
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open website navigation");
    toggle.setAttribute("data-emap-menu-toggle", "true");
    var actions = header.querySelector(".header-actions,.head-actions,.cs-tools,.controls");
    (actions || header.querySelector(".header-inner,.head-inner,.cs-head,.head,.toprow,.header-top,.wrap") || header).appendChild(toggle);
    if (!toggle.dataset.emapNavBound) {
      toggle.dataset.emapNavBound = "true";
      toggle.addEventListener("click", function () {
        var open = !nav.classList.contains("open");
        nav.classList.toggle("open", open);
        toggle.setAttribute("aria-expanded", String(open));
        toggle.setAttribute("aria-label", open ? "Close website navigation" : "Open website navigation");
        toggle.textContent = open ? "CLOSE" : "MENU";
      });
      nav.addEventListener("click", function (event) {
        if (event.target && event.target.closest && event.target.closest("a[href^='#']")) {
          nav.classList.remove("open");
          toggle.setAttribute("aria-expanded", "false");
          toggle.setAttribute("aria-label", "Open website navigation");
          toggle.textContent = "MENU";
        }
      });
    }
  }

  function ensureImagePerformance() {
    var images = document.querySelectorAll("img");
    images.forEach(function (img) {
      var src = img.getAttribute("src") || "";
      var isBrand = /emap-(?:official-)?logo|emap-logo|team-eramarindo-official-emblem/i.test(src) ||
        img.classList.contains("brand-logo") || img.classList.contains("emap-global-header-logo");
      if (isBrand) {
        img.loading = "eager";
        img.decoding = "async";
        return;
      }
      if (!img.hasAttribute("loading")) img.loading = "lazy";
      if (!img.hasAttribute("decoding")) img.decoding = "async";
    });
    document.querySelectorAll('a[target="_blank"]').forEach(function (anchor) {
      var rel = (anchor.getAttribute("rel") || "").split(/\s+/).filter(Boolean);
      ["noopener", "noreferrer"].forEach(function (value) {
        if (rel.indexOf(value) < 0) rel.push(value);
      });
      anchor.setAttribute("rel", rel.join(" "));
    });
  }

  function ensureCodeOfConductNav() {
    var path = window.location.pathname;
    if (path !== ROOT && path !== ROOT + "index.html") return;
    var nav = document.querySelector("#navLinks,.nav-links,nav");
    if (!nav) return;
    var target = nav.querySelector(".nav-resource-panel") || nav.querySelector(".nav-secondary");
    if (!target) return;
    var existing = target.querySelector('a[href="' + ROOT + 'corporate-code-of-conduct/"]');
    if (existing) {
      existing.setAttribute("data-emap-coc-link", "true");
      return;
    }
    var misplaced = nav.querySelector('a[href="' + ROOT + 'corporate-code-of-conduct/"]');
    if (misplaced) misplaced.remove();
    var link = document.createElement("a");
    link.href = ROOT + "corporate-code-of-conduct/";
    link.textContent = "Code of Conduct";
    link.setAttribute("data-emap-coc-link", "true");
    link.setAttribute("aria-label", "Read Eramarindo Corporate Code of Conduct");
    target.appendChild(link);
  }

  function ensureSpiritualCultureNav() {
    appendHomepageResourceLink(
      "Governance & Culture",
      ROOT + "spiritual-cultural-affairs/",
      "Spiritual & Cultural Affairs",
      "Read the Spiritual and Cultural Affairs Department"
    );
  }

  function ensureSalaryIsADrugNav() {
    appendHomepageResourceLink(
      "Governance & Culture",
      ROOT + "salary-is-a-drug/",
      "SALARY IS A DRUG — Digital Book",
      "Read the complete Salary Is a Drug digital book by Ferdynand Marthing"
    );
  }

  function appendHomepageResourceLink(groupTitle, href, text, ariaLabel) {
    var panel = document.getElementById("resourcePanel");
    if (!panel) return;
    var existing = panel.querySelector('a[href="' + href + '"]');
    if (existing) return;
    var groups = Array.prototype.slice.call(panel.querySelectorAll(".resource-group"));
    var target = groups.find(function (group) {
      var heading = group.querySelector("h3");
      return heading && heading.textContent.toLowerCase().indexOf(groupTitle.toLowerCase()) >= 0;
    }) || panel;
    var link = document.createElement("a");
    link.href = href;
    link.textContent = text;
    if (ariaLabel) link.setAttribute("aria-label", ariaLabel);
    target.appendChild(link);
  }

  function ensureYouthEmploymentProductivityNav() {
    appendHomepageResourceLink(
      "Command Center & Knowledge",
      ROOT + "youth-employment-productivity/",
      "Youth Employment & Productivity 2026–2045",
      "Read the Youth Employment and Productivity strategic roadmap 2026–2045"
    );
  }

  function ensureEducationNav() {
    var path = window.location.pathname;
    if (path !== ROOT && path !== ROOT + "index.html") return;
    appendHomepageResourceLink(
      "Command Center & Knowledge",
      ROOT + "education-department/",
      "Education & Academic Network",
      "Explore Eramarindo Education and Academic Network"
    );
  }

  function ensureHumanCapitalNav() {
    var path = window.location.pathname;
    if (path !== ROOT && path !== ROOT + "index.html") return;
    appendHomepageResourceLink(
      "Operations & Departments",
      ROOT + "human-capital-sdm-1-juta/",
      "Human Capital — SDM 1 Juta",
      "Read the Inclusive Human Capital Development Program for One Million People"
    );
  }

  function ensureSMEStrategicExpertiseNav() {
    var path = window.location.pathname;
    if (path !== ROOT && path !== ROOT + "index.html") return;
    appendHomepageResourceLink(
      "Operations & Departments",
      ROOT + "sme-strategic-expertise-center/",
      "SME Strategic Expertise Center",
      "Explore Eramarindo Subject Matter Expert strategy, problem-solving roadmap and governance"
    );
  }

  function ensureLandAcquisitionNav() {
    var path = window.location.pathname;
    if (path !== ROOT && path !== ROOT + "index.html") return;
    appendHomepageResourceLink(
      "Operations & Departments",
      ROOT + "land-acquisition/",
      "Land Acquisition Department",
      "Read the Eramarindo Land Acquisition Department governance, SOPs and controls"
    );
  }

  function ensureTrinityHumanCapitalNav() {
    var path = window.location.pathname;
    if (path !== ROOT && path !== ROOT + "index.html") return;
    appendHomepageResourceLink(
      "Command Center & Knowledge",
      ROOT + "trinity-human-capital-command-center/",
      "Trinity SDM Command Center",
      "Read the expanded Trinity SDM Command Center blueprint, SOPs, maps and dashboards"
    );
  }

  function ensureHouseholdGovernanceNav() {
    appendHomepageResourceLink(
      "Command Center & Knowledge",
      ROOT + "trinity-human-capital-command-center/household-wealth-governance/",
      "Household Identity & Membership Governance",
      "Read Trinity Household Identity and Membership Governance, privacy, reviewer and release controls"
    );
  }

  function ensureSumpahKorsaNav() {
    appendHomepageResourceLink(
      "Governance & Culture",
      ROOT + "sumpah-korsa-eramarindo/",
      "Sumpah Korsa Eramarindo",
      "Read Sumpah Korsa Eramarindo"
    );
  }

  function ensureDirectorIntegrityNav() {
    appendHomepageResourceLink(
      "Governance & Culture",
      ROOT + "director-integrity-oath/",
      "Director's Integrity & Oath of Office",
      "Read the Director Pakta Integritas and Oath of Office"
    );
  }

  function ensure4PManagementNav() {
    appendHomepageResourceLink(
      "Governance & Culture",
      ROOT + "4p-management-framework/",
      "4P Management Framework",
      "Read the Eramarindo 4P Management and Governance Framework"
    );
  }

  function ensureTaliDoaNav() {
    appendHomepageResourceLink(
      "Governance & Culture",
      ROOT + "tali-doa-insan-eramarindo/",
      "Tali Doa — Insan Eramarindo",
      "Read the Tali Doa faith, character, brotherhood and integrity program"
    );
  }


  function ensureSiagaPenuhOperasiNav() {
    appendHomepageResourceLink(
      "Governance & Culture",
      ROOT + "siaga-penuh-operasi/",
      "Siaga Penuh Operasi (SPO)",
      "Read the Eramarindo Corporation Siaga Penuh Operasi readiness culture and commitment"
    );
  }

  function ensureSharpenTheAxeNav() {
    appendHomepageResourceLink(
      "Governance & Culture",
      ROOT + "sharpen-the-axe/",
      "Mengasah Kapak — Strategic Readiness",
      "Read the Eramarindo strategic preparation and execution learning module"
    );
  }

  function ensureEIFCNav() {
    var path = window.location.pathname;
    if (path !== ROOT && path !== ROOT + "index.html") return;
    appendHomepageResourceLink(
      "Command Center & Knowledge",
      ROOT + "eifc-international-financial-center/",
      "Eramarindo International Financial Center (EIFC)",
      "Explore the EIFC institutional readiness, governance and financial ecosystem initiative"
    );
  }

  function ensureHeaderSignature() {
    var header = document.querySelector("header");
    if (!header) return;
    header.classList.add("emap-global-header-shell");
    var headerInner = header.querySelector(".header-inner") || header.querySelector(".head-inner") || header.querySelector(".cs-head") || header.querySelector(".head") || header.querySelector(".toprow") || header.querySelector(".header-top") || header.querySelector(".header-content") || header.querySelector(".bar") || header.querySelector(".masthead-shell") || header.querySelector(".gkp-head-inner") || header.querySelector(".wrap");
    if (!headerInner) {
      headerInner = header.querySelector(":scope > .emap-global-header-inner");
    }
    if (!headerInner) {
      headerInner = document.createElement("div");
      headerInner.className = "emap-global-header-auto-inner";
      while (header.firstChild) headerInner.appendChild(header.firstChild);
      header.appendChild(headerInner);
    }
    headerInner.classList.add("emap-global-header-inner");
    var brandCopy = header.querySelector(".brand-copy,.emap-global-brand-copy,.brand > span");
    if (brandCopy && !brandCopy.querySelector(".emap-header-tagline")) {
      var existingBrandText = (brandCopy.textContent || "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .trim();
      var standardTagline = "build the system strengthen the nation";
      if (existingBrandText.indexOf(standardTagline) < 0) {
        var tagline = document.createElement("small");
        tagline.className = "emap-header-tagline";
        tagline.textContent = "BUILD THE SYSTEM · STRENGTHEN THE NATION";
        brandCopy.appendChild(tagline);
      }
    }
    var actions = header.querySelector(".header-actions");
    if (!actions) {
      actions = header.querySelector(".header-tools,.tools,.utility-actions,.controls,.head-actions,.cs-tools");
      if (actions) {
        actions.classList.add("header-actions");
      } else {
        actions = document.createElement("div");
        actions.className = "header-actions";
        var row = headerInner || header;
        row.appendChild(actions);
      }
      var themeControl = header.querySelector("#themeToggle,.theme-toggle,#emap-theme-toggle");
      if (themeControl && !actions.contains(themeControl)) actions.appendChild(themeControl);
    }
    if (actions && !actions.querySelector(".emap-header-services")) {
      var services = document.createElement("div");
      services.className = "emap-header-services";
      services.setAttribute("aria-label", "Eramarindo Trinity platforms");
      services.innerHTML =
        '<span class="emap-service-chip emap-service-online"><b>Trinity Command Center</b><small><i></i> Online</small></span>' +
        '<span class="emap-service-chip"><b>Trinity Workspace</b><small>Cloud System</small></span>' +
        '<span class="emap-service-chip"><b>Trinity People</b><small>Governance</small></span>';
      var theme = actions.querySelector("#themeToggle,.theme-toggle,#emap-theme-toggle");
      if (theme) actions.insertBefore(services, theme);
      else actions.insertBefore(services, actions.firstChild);
    }
    var labels = header.querySelectorAll(".emap-language-label");
    labels.forEach(function (label) { label.remove(); });
    var languageControl = header.querySelector("#emap-language-control");
    if (languageControl) {
      languageControl.setAttribute("aria-label", "Language selector — 13 languages");
      languageControl.setAttribute("title", "Select one of 13 website languages");
    }
  }

  function normalizeLanguageCode(value) {
    var parts = String(value || "").trim().toLowerCase().split("|");
    var code = (parts[parts.length - 1] || "id").trim();
    if (code === "he") code = "iw";
    if (code === "zh") code = "zh-cn";
    return code;
  }

  function localeForLanguage(code) {
    var map = {
      "id":"id","en":"en","ar":"ar","de":"de","fr":"fr",
      "zh-cn":"zh-CN","ja":"ja","it":"it","iw":"he",
      "es":"es","ko":"ko","th":"th","hi":"hi"
    };
    return map[code] || "id";
  }

  function readTranslatedLanguageCookie() {
    var match = document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/);
    if (!match) return "";
    try {
      var value = decodeURIComponent(match[1]);
      var parts = value.split("/");
      return normalizeLanguageCode(parts[parts.length - 1] || "");
    } catch (error) {
      return "";
    }
  }

  function applyLanguageDirection(value) {
    var code = normalizeLanguageCode(value);
    if (LANGUAGE_CODES.map(function (item) { return item.toLowerCase(); }).indexOf(code) < 0) {
      code = "id";
    }
    var direction = RTL_LANGUAGES.indexOf(code) >= 0 ? "rtl" : "ltr";
    var locale = localeForLanguage(code);
    if (document.documentElement.getAttribute("dir") !== direction) {
      document.documentElement.setAttribute("dir", direction);
    }
    if (document.documentElement.getAttribute("lang") !== locale) {
      document.documentElement.setAttribute("lang", locale);
    }
    if (document.body) {
      if (document.body.getAttribute("dir") !== direction) {
        document.body.setAttribute("dir", direction);
      }
      if (document.body.getAttribute("lang") !== locale) {
        document.body.setAttribute("lang", locale);
      }
    }
    document.documentElement.setAttribute("data-emap-language", code);
  }

  function ensureLanguageDirection() {
    var wrapper = document.getElementById("emap-language-switcher");
    if (!wrapper) return;

    function syncDirection() {
      var selector = wrapper.querySelector("select");
      var selected = selector && selector.value
        ? selector.value
        : readTranslatedLanguageCookie() || (document.documentElement.getAttribute("lang") || source);
      applyLanguageDirection(selected);
      if (selector) {
        selector.setAttribute("aria-label", "Choose website language / Pilih bahasa situs");
        selector.setAttribute("title", "13 website languages");
      }
      wrapper.setAttribute("data-emap-language-ready", "true");
    }

    if (!wrapper.dataset.emapDirectionBound) {
      wrapper.dataset.emapDirectionBound = "true";
      wrapper.addEventListener("change", syncDirection, true);
      if (window.MutationObserver) {
        var languageObserver = new MutationObserver(syncDirection);
        languageObserver.observe(wrapper, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ["value", "class", "style"]
        });
        wrapper.__emapDirectionObserver = languageObserver;
      }
      document.addEventListener("visibilitychange", function () {
        if (!document.hidden) syncDirection();
      });
    }
    syncDirection();
  }

  // Remove the standalone promotional "13 Bahasa" feature card from page content.
  // The functional language selector remains available in the site header.
  function removeLanguagePromotionCard() {
    var candidates = Array.prototype.slice.call(document.querySelectorAll("body *"));
    candidates.forEach(function (node) {
      if (!node || node.children.length > 4) return;
      var ownText = (node.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
      if (ownText.indexOf("13 bahasa") < 0 || ownText.indexOf("pengalaman multibahasa website") < 0) return;
      var card = node.closest("article,.card,.feature-card,[class*='card'],[class*='feature'],section");
      if (!card || card.closest("header,footer,#emap-language-control,#emap-language-switcher")) return;
      card.remove();
    });
  }

  function mount() {
    ensureBrandStyles();
    removeLanguagePromotionCard();
    if (window.MutationObserver) {
      var promoObserver = new MutationObserver(function () { removeLanguagePromotionCard(); });
      promoObserver.observe(document.body, { childList: true, subtree: true });
      window.setTimeout(function () { promoObserver.disconnect(); }, 10000);
    }
    afterInitialPageLoad(ensureSiteTools, 700);
    ensureGlobalMetadata();
    ensurePermanentBranding();
    ensureHeaderSignature();
    ensureResponsiveNavigation();
    ensureImagePerformance();
    ensureCodeOfConductNav();
    appendHomepageResourceLink("Command Center & Knowledge", ROOT + "trinity-saf-context-engineering/", "Trinity SAF Context Engineering", "Explore the Sustainable Aviation Fuel Context Engineering master framework");
    ensureSpiritualCultureNav();
    ensureSalaryIsADrugNav();
    appendHomepageResourceLink("Command Center & Knowledge", ROOT + "context-engineering/", "Eramarindo Context Engineering", "Read the Eramarindo Context Engineering knowledge center");
    ensureEducationNav();
    ensureYouthEmploymentProductivityNav();
    ensureHumanCapitalNav();
    ensureSMEStrategicExpertiseNav();
    ensureLandAcquisitionNav();
    ensureTrinityHumanCapitalNav();
    ensureHouseholdGovernanceNav();
    ensureSumpahKorsaNav();
    ensureDirectorIntegrityNav();
    ensureTaliDoaNav();
    ensure4PManagementNav();
    ensureSharpenTheAxeNav();
    ensureEIFCNav();
    appendHomepageResourceLink("Command Center & Knowledge", ROOT + "eifc-command-center/", "EIFC Executive Command Center", "Open the public EIFC institutional readiness command center");
    ensureSiagaPenuhOperasiNav();
    appendHomepageResourceLink("Operations & Departments", ROOT + "water-desalination-ntt/", "NTT Water Security & Desalination", "Read the Kupang seawater desalination pre-feasibility study and water security roadmap");

    var control = document.getElementById("emap-language-control");
    if (!control) {
      control = document.createElement("div");
      control.id = "emap-language-control";
      control.className = "emap-language-control";
      control.innerHTML = "";
      var header = document.querySelector("header") || document.body;
      var target = header.querySelector(".header-actions") || header.querySelector("nav,.nav-links,.navlinks,.nav,.links,.topnav,.controls,.bar,.header-inner,.row,.tools") || header;
      target.appendChild(control);
    }

    var wrapper = document.getElementById("emap-language-switcher");
    if (!wrapper) {
      wrapper = document.createElement("div");
      wrapper.id = "emap-language-switcher";
      wrapper.className = "gtranslate_wrapper";
      wrapper.setAttribute("aria-label", "Pilih bahasa situs / Choose website language — 13 languages");
      control.appendChild(wrapper);
    }

    ensureHeaderSignature();
    ensureLanguageDirection();

    afterInitialPageLoad(function loadLanguageWidget() {
      if (document.querySelector('script[data-emap-gtranslate="true"]')) return;
      var script = document.createElement("script");
      script.src = "https://cdn.gtranslate.net/widgets/latest/dropdown.js";
      script.async = true;
      script.setAttribute("data-emap-gtranslate", "true");
      script.onerror = function () {
        var note = document.createElement("span");
        note.className = "emap-language-load-error";
        note.setAttribute("role", "status");
        note.textContent = "Layanan bahasa sementara tidak tersedia";
        control.appendChild(note);
      };
      document.head.appendChild(script);
    }, 1200);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount, { once: true });
  } else {
    mount();
  }
})();