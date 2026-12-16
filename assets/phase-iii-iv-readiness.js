/* ERAMARINDO CORPORATION — Phase III/IV public readiness dashboard */
(function () {
  "use strict";

  var nav = document.getElementById("piv-module-nav");
  var buttons = nav ? Array.prototype.slice.call(nav.querySelectorAll("[data-panel-target]")) : [];
  var panels = Array.prototype.slice.call(document.querySelectorAll(".piv-panel"));
  var search = document.getElementById("piv-search");
  var statusFilter = document.getElementById("piv-status-filter");
  var current = document.getElementById("piv-current-module");
  var results = document.getElementById("piv-results-status");
  var noResults = document.getElementById("piv-no-results");
  var year = document.getElementById("piv-year");
  var labels = {
    overview: "Executive Overview",
    legal: "Legal & Corporate",
    banking: "Banking & Treasury",
    escrow: "Escrow Architecture",
    headquarters: "Headquarters",
    governance: "Governance & Assurance"
  };

  function activatePanel(name) {
    panels.forEach(function (panel) {
      var active = panel.getAttribute("data-panel") === name;
      panel.classList.toggle("is-active", active);
      panel.hidden = !active;
    });
    buttons.forEach(function (button) {
      var active = button.getAttribute("data-panel-target") === name;
      button.classList.toggle("is-active", active);
      if (active) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
    if (current) current.textContent = labels[name] || labels.overview;
    applyFilters();
  }

  function applyFilters() {
    var activePanel = document.querySelector(".piv-panel.is-active");
    if (!activePanel) return;
    var query = search ? search.value.trim().toLowerCase() : "";
    var status = statusFilter ? statusFilter.value : "all";
    var items = Array.prototype.slice.call(activePanel.querySelectorAll("[data-status]"));
    var visible = 0;
    items.forEach(function (item) {
      var statusMatch = status === "all" || item.getAttribute("data-status") === status;
      var text = (item.textContent || "").toLowerCase();
      var searchMatch = !query || text.indexOf(query) !== -1;
      var show = statusMatch && searchMatch;
      item.hidden = !show;
      if (show) visible += 1;
    });
    if (noResults) noResults.hidden = visible > 0;
    if (results) {
      results.textContent = query || status !== "all"
        ? visible + " matching content block(s)"
        : "Public static framework view";
    }
  }

  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      activatePanel(button.getAttribute("data-panel-target"));
    });
  });
  if (search) search.addEventListener("input", applyFilters);
  if (statusFilter) statusFilter.addEventListener("change", applyFilters);
  if (year) year.textContent = String(new Date().getFullYear());

  var initial = window.location.hash.replace(/^#/, "");
  activatePanel(labels[initial] ? initial : "overview");

  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function () {
      var target = link.getAttribute("href");
      if (target === "#piv-dashboard") {
        activatePanel("overview");
      } else if (target === "#piv-governance") {
        activatePanel("governance");
      }
    });
  });
})();
