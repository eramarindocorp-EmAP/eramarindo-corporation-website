/* ERAMARINDO CORPORATION — Global Site Search & World Clock */
(function () {
  "use strict";
  if (window.__emapSiteToolsMounted) return;
  window.__emapSiteToolsMounted = true;
  var ROOT = "/eramarindo-corporation-website/";
  var MANIFEST_URL = ROOT + "assets/site-search-pages.json?v=20261215-pakaian-adat-index5";
  var indexPromise = null, searchIndex = null, clockTimer = null;

  var ZONES = [
    { city:"Jakarta", region:"Indonesia", zone:"Asia/Jakarta" },
    { city:"Los Angeles", region:"California, USA · Pacific Time", zone:"America/Los_Angeles" },
    { city:"Dallas", region:"Texas, USA · Central Time", zone:"America/Chicago" },
    { city:"New York", region:"USA · Eastern Time", zone:"America/New_York" },
    { city:"Frankfurt", region:"Germany", zone:"Europe/Berlin" },
    { city:"Singapore", region:"Singapore", zone:"Asia/Singapore" },
    { city:"Johannesburg", region:"South Africa", zone:"Africa/Johannesburg" },
    { city:"Moscow", region:"Russia · Moscow Time", zone:"Europe/Moscow" },
    { city:"Tokyo", region:"Japan", zone:"Asia/Tokyo" }
  ];

  function addStyles() {
    if (document.getElementById("emap-site-tools-style")) return;
    var style = document.createElement("style");
    style.id = "emap-site-tools-style";
    style.textContent = [
      ".emap-site-tools-launcher{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:36px;padding:8px 13px;border:1px solid rgba(201,169,106,.68);border-radius:999px;background:#0b1b2d;color:#f4ead5;font:800 10px/1.2 Arial,sans-serif;letter-spacing:.075em;white-space:nowrap;cursor:pointer;transition:background .2s,border-color .2s;flex:0 0 auto}",
      ".emap-site-tools-launcher:hover,.emap-site-tools-launcher[aria-expanded=true]{background:rgba(201,169,106,.13);border-color:#e7d2a6}",
      ".emap-site-tools-launcher:focus-visible,.emap-tools-panel button:focus-visible,.emap-tools-panel input:focus-visible{outline:2px solid #e7d2a6;outline-offset:3px}",
      "#emap-site-tools-panel{position:fixed;z-index:100500;top:112px;right:clamp(12px,3vw,34px);width:min(620px,calc(100vw - 24px));max-height:calc(100vh - 132px);overflow:auto;padding:0;background:rgba(6,17,31,.985);color:#f4f1e9;border:1px solid rgba(201,169,106,.48);border-radius:14px;box-shadow:0 24px 80px rgba(0,0,0,.48);backdrop-filter:blur(18px);font:13px/1.5 Inter,'Segoe UI',Arial,sans-serif}",
      "#emap-site-tools-panel[hidden]{display:none}",
      ".emap-tools-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:15px 18px;border-bottom:1px solid rgba(201,169,106,.22)}",
      ".emap-tools-brand{display:flex;flex-direction:column;gap:2px;min-width:0}",
      ".emap-tools-brand strong{font-size:12px;letter-spacing:.1em;color:#e7d2a6}",
      ".emap-tools-brand small{font-size:10px;color:#aab8c8}",
      ".emap-tools-close{flex:0 0 auto;width:32px;height:32px;border:1px solid rgba(201,169,106,.38);border-radius:50%;background:transparent;color:#f4ead5;font-size:18px;cursor:pointer}",
      ".emap-tools-tabs{display:flex;gap:8px;padding:12px 18px 0}",
      ".emap-tools-tabs button{border:1px solid rgba(201,169,106,.3);border-radius:999px;padding:8px 13px;background:transparent;color:#cbd4df;font-size:10px;font-weight:800;letter-spacing:.05em;cursor:pointer}",
      ".emap-tools-tabs button[aria-selected=true]{background:#c9a96a;color:#102033;border-color:#c9a96a}",
      ".emap-tools-pane{padding:14px 18px 18px}",
      ".emap-search-form{display:flex;gap:8px;align-items:stretch}",
      ".emap-search-input{flex:1 1 auto;min-width:0;width:100%;height:42px;padding:0 13px;border:1px solid rgba(201,169,106,.38);border-radius:7px;background:#0b1b2d;color:#fff;font-size:13px}",
      ".emap-search-submit{flex:0 0 auto;border:1px solid #c9a96a;border-radius:7px;padding:0 16px;background:#c9a96a;color:#102033;font-size:10px;font-weight:900;letter-spacing:.06em;cursor:pointer}",
      ".emap-search-hint{margin:9px 0 12px;color:#aab8c8;font-size:10px;line-height:1.55}",
      ".emap-search-status{min-height:18px;margin:8px 0;color:#e7d2a6;font-size:11px}",
      ".emap-search-results{display:flex;flex-direction:column;gap:8px}",
      ".emap-search-result{display:block;padding:11px 13px;border:1px solid rgba(201,169,106,.22);border-radius:8px;background:rgba(255,255,255,.035);color:#f4f1e9;text-decoration:none}",
      ".emap-search-result:hover{border-color:#c9a96a;background:rgba(201,169,106,.08)}",
      ".emap-search-result strong{display:block;margin-bottom:3px;color:#e7d2a6;font-size:12px;line-height:1.4}",
      ".emap-search-result span{display:block;color:#c1ccda;font-size:11px;line-height:1.55}",
      ".emap-search-result mark{background:#f1d68d;color:#17263b;border-radius:2px;padding:0 1px}",
      ".emap-clock-intro{margin:0 0 11px;color:#aab8c8;font-size:10px;line-height:1.55}",
      ".emap-clock-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}",
      ".emap-clock-card{min-width:0;padding:12px;border:1px solid rgba(201,169,106,.23);border-radius:9px;background:rgba(255,255,255,.035)}",
      ".emap-clock-city{display:block;color:#e7d2a6;font-size:11px;font-weight:800;line-height:1.35}",
      ".emap-clock-region{display:block;min-height:28px;margin-top:3px;color:#aab8c8;font-size:9px;line-height:1.4}",
      ".emap-clock-time{display:block;margin-top:8px;color:#fff;font-size:20px;font-weight:700;font-variant-numeric:tabular-nums;letter-spacing:.025em;white-space:nowrap}",
      ".emap-clock-date{display:block;margin-top:3px;color:#c1ccda;font-size:9px;line-height:1.4}",
      ".emap-clock-zone{display:inline-block;margin-top:6px;padding:3px 6px;border-radius:4px;background:rgba(201,169,106,.12);color:#e7d2a6;font-size:9px;font-weight:700}",
      ".emap-clock-footnote{margin:12px 0 0;color:#93a4b7;font-size:9px;line-height:1.5}",
      "body[data-theme=light] #emap-site-tools-panel{background:rgba(255,255,255,.99);color:#172940;border-color:#cdbb95;box-shadow:0 24px 80px rgba(23,41,64,.2)}",
      "body[data-theme=light] .emap-tools-head{border-color:#e3d7bd}",
      "body[data-theme=light] .emap-tools-brand strong,body[data-theme=light] .emap-clock-city,body[data-theme=light] .emap-search-result strong{color:#74551f}",
      "body[data-theme=light] .emap-tools-brand small,body[data-theme=light] .emap-search-hint,body[data-theme=light] .emap-clock-intro,body[data-theme=light] .emap-clock-region,body[data-theme=light] .emap-clock-date,body[data-theme=light] .emap-clock-footnote{color:#596c82}",
      "body[data-theme=light] .emap-tools-close{color:#344b63}",
      "body[data-theme=light] .emap-tools-tabs button{color:#344b63}",
      "body[data-theme=light] .emap-tools-tabs button[aria-selected=true]{color:#172940}",
      "body[data-theme=light] .emap-search-input{background:#fff;color:#172940;border-color:#cbd5e1}",
      "body[data-theme=light] .emap-search-result,body[data-theme=light] .emap-clock-card{background:#f7f9fb;border-color:#d7e0e8;color:#172940}",
      "body[data-theme=light] .emap-search-result span{color:#52667d}",
      "body[data-theme=light] .emap-clock-time{color:#172940}",
      "body[data-theme=light] .emap-clock-zone{background:#f4ead5;color:#74551f}",
      "@media(max-width:900px){.emap-site-tools-launcher{min-height:34px;padding:7px 10px;font-size:9px}#emap-site-tools-panel{top:92px;right:12px;max-height:calc(100vh - 106px)}}",
      "@media(max-width:640px){.emap-site-tools-launcher{padding:7px 9px;font-size:9px}#emap-site-tools-panel{top:82px;right:8px;width:calc(100vw - 16px);max-height:calc(100vh - 94px)}.emap-tools-head{padding:12px 13px}.emap-tools-tabs{padding:10px 13px 0}.emap-tools-pane{padding:12px 13px 15px}.emap-clock-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.emap-clock-card{padding:10px}.emap-clock-time{font-size:18px}.emap-search-submit{padding:0 11px}}",
      "@media(max-width:390px){.emap-clock-grid{grid-template-columns:1fr}}",
      "@media(prefers-reduced-motion:reduce){#emap-site-tools-panel *{transition:none!important}}"
    ].join("\n");
    document.head.appendChild(style);
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function button(className, text, attrs) {
    var node = el("button", className, text);
    node.type = "button";
    Object.keys(attrs || {}).forEach(function (key) { node.setAttribute(key, attrs[key]); });
    return node;
  }

  function buildUI() {
    if (document.getElementById("emap-site-tools-panel")) return;
    addStyles();
    var headerHost = document.querySelector("header .header-actions, header .cc-actions, header .tools, .header-actions, .cc-actions");
    var launcher = button("emap-site-tools-launcher", "⌕  SEARCH & WORLD CLOCK", {
      id:"emap-site-tools-launcher", "aria-expanded":"false",
      "aria-controls":"emap-site-tools-panel",
      "aria-label":"Open internal website search and world clock"
    });
    if (headerHost) {
      headerHost.appendChild(launcher);
    } else {
      launcher.style.position = "fixed";
      launcher.style.right = "18px";
      launcher.style.bottom = "18px";
      launcher.style.zIndex = "100400";
      document.body.appendChild(launcher);
    }

    var panel = el("section", "emap-tools-panel");
    panel.id = "emap-site-tools-panel";
    panel.hidden = true;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Eramarindo internal search and world clock");
    panel.innerHTML =
      '<div class="emap-tools-head"><div class="emap-tools-brand"><strong>ERAMARINDO SITE TOOLS</strong><small>Internal Search · International World Clock</small></div><button class="emap-tools-close" type="button" aria-label="Close site tools">×</button></div>' +
      '<div class="emap-tools-tabs" role="tablist" aria-label="Website tools"><button type="button" role="tab" data-tool-tab="search" aria-selected="true">⌕ INTERNAL SEARCH</button><button type="button" role="tab" data-tool-tab="clock" aria-selected="false">◷ WORLD CLOCK</button></div>' +
      '<div class="emap-tools-pane" data-tool-pane="search">' +
      '<form class="emap-search-form" id="emap-search-form"><input class="emap-search-input" id="emap-search-input" type="search" autocomplete="off" placeholder="Cari kata atau kalimat… / Search a word or phrase…" aria-label="Search words or phrases across Eramarindo website pages"><button class="emap-search-submit" type="submit">SEARCH</button></form>' +
      '<p class="emap-search-hint">Pencarian memeriksa isi halaman publik website, bukan hanya judul. Kata tunggal dan frasa dapat dicari. Search scans the published page text.</p>' +
      '<div class="emap-search-status" id="emap-search-status" role="status" aria-live="polite">Masukkan kata atau kalimat untuk memulai pencarian.</div><div class="emap-search-results" id="emap-search-results"></div></div>' +
      '<div class="emap-tools-pane" data-tool-pane="clock" hidden><p class="emap-clock-intro">Jam lokal dan offset GMT/UTC diperbarui otomatis. US time zones observe daylight saving where applicable.</p><div class="emap-clock-grid" id="emap-clock-grid"></div><p class="emap-clock-footnote">Acuan wilayah: California = Los Angeles (Pacific Time); Texas = Dallas (Central Time); Rusia = Moskow. Zona waktu Texas dan Rusia berbeda menurut wilayah.</p></div>';
    document.body.appendChild(panel);

    var tabs = Array.prototype.slice.call(panel.querySelectorAll("[data-tool-tab]"));
    var panes = Array.prototype.slice.call(panel.querySelectorAll("[data-tool-pane]"));
    function showTab(name) {
      tabs.forEach(function (tab) {
        tab.setAttribute("aria-selected", tab.getAttribute("data-tool-tab") === name ? "true" : "false");
      });
      panes.forEach(function (pane) { pane.hidden = pane.getAttribute("data-tool-pane") !== name; });
      if (name === "clock") updateClocks();
      if (name === "search") {
        var input = document.getElementById("emap-search-input");
        if (input) window.setTimeout(function () { input.focus(); }, 20);
      }
    }
    tabs.forEach(function (tab) { tab.addEventListener("click", function () { showTab(tab.getAttribute("data-tool-tab")); }); });

    function closePanel() {
      panel.hidden = true;
      launcher.setAttribute("aria-expanded", "false");
    }
    panel.querySelector(".emap-tools-close").addEventListener("click", closePanel);
    launcher.addEventListener("click", function () {
      var open = panel.hidden;
      panel.hidden = !open;
      launcher.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) showTab("search");
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !panel.hidden) { closePanel(); launcher.focus(); }
    });
    document.addEventListener("click", function (event) {
      if (!panel.hidden && !panel.contains(event.target) && !launcher.contains(event.target)) closePanel();
    });
    panel.querySelector("#emap-search-form").addEventListener("submit", function (event) {
      event.preventDefault();
      runSearch();
    });
    buildClockCards();
    updateClocks();
    if (clockTimer) window.clearInterval(clockTimer);
    clockTimer = window.setInterval(updateClocks, 1000);
  }

  function normalize(value) {
    return String(value || "").normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
  }
  function visiblePageText(markup) {
    var doc = new DOMParser().parseFromString(markup, "text/html");
    doc.querySelectorAll("script,style,noscript,svg,header,footer,nav,form,.side,.sidebar,.top,.site-header,.footer").forEach(function (node) { node.remove(); });
    var root = doc.querySelector("main") || doc.body;
    return String(root ? (root.innerText || root.textContent || "") : "").replace(/\s+/g, " ").trim();
  }
  function routeFromPath(path) {
    return path === "index.html" ? ROOT : ROOT + path.replace(/index\.html$/i, "");
  }

  function loadSearchIndex(onProgress) {
    if (searchIndex) return Promise.resolve(searchIndex);
    if (indexPromise) return indexPromise;
    indexPromise = fetch(MANIFEST_URL, {credentials:"same-origin"})
      .then(function (response) {
        if (!response.ok) throw new Error("Search page manifest could not be loaded.");
        return response.json();
      })
      .then(function (manifest) {
        var paths = Array.isArray(manifest.pages) ? manifest.pages : [];
        var docs = [], pos = 0, done = 0, concurrency = 6;
        function worker() {
          return new Promise(function (resolve) {
            function next() {
              var slot = pos++;
              if (slot >= paths.length) { resolve(); return; }
              var path = paths[slot];
              fetch(ROOT + path, {credentials:"same-origin"})
                .then(function (response) { if (!response.ok) throw new Error("Page unavailable"); return response.text(); })
                .then(function (markup) {
                  var doc = new DOMParser().parseFromString(markup, "text/html");
                  var titleNode = doc.querySelector("title") || doc.querySelector("h1");
                  var title = titleNode ? (titleNode.textContent || "").trim() : path;
                  var text = visiblePageText(markup);
                  if (text.length > 35) docs.push({path:path,title:title,text:text,normalized:normalize(text),titleNormalized:normalize(title)});
                })
                .catch(function () {})
                .then(function () {
                  done++;
                  if (typeof onProgress === "function") onProgress(done, paths.length);
                  next();
                });
            }
            next();
          });
        }
        var workers = [];
        for (var i=0; i<Math.min(concurrency,paths.length); i++) workers.push(worker());
        return Promise.all(workers).then(function () { searchIndex = docs; return docs; });
      })
      .catch(function (error) { indexPromise = null; throw error; });
    return indexPromise;
  }

  function appendHighlighted(target, text, query) {
    var lower = text.toLowerCase(), q = query.toLowerCase(), start = lower.indexOf(q);
    if (start < 0) {
      var tokens = q.split(/\s+/).filter(Boolean);
      for (var i=0; i<tokens.length; i++) { start = lower.indexOf(tokens[i]); if (start >= 0) { q = tokens[i]; break; } }
    }
    if (start < 0) { target.textContent = text; return; }
    target.appendChild(document.createTextNode(text.slice(0,start)));
    var mark = document.createElement("mark");
    mark.textContent = text.slice(start,start+q.length);
    target.appendChild(mark);
    target.appendChild(document.createTextNode(text.slice(start+q.length)));
  }
  function makeExcerpt(doc, query) {
    var text = doc.text, lower = text.toLowerCase(), q = query.toLowerCase(), at = lower.indexOf(q);
    if (at < 0) {
      var tokens = q.split(/\s+/).filter(Boolean);
      for (var i=0; i<tokens.length; i++) { at=lower.indexOf(tokens[i]); if(at>=0) break; }
    }
    if (at < 0) return text.slice(0,190) + (text.length>190 ? "…" : "");
    var start=Math.max(0,at-90), end=Math.min(text.length,at+q.length+110);
    return (start>0?"…":"")+text.slice(start,end)+(end<text.length?"…":"");
  }

  function runSearch() {
    var input=document.getElementById("emap-search-input");
    var status=document.getElementById("emap-search-status");
    var results=document.getElementById("emap-search-results");
    var query=normalize(input ? input.value : "");
    results.replaceChildren();
    if(query.length<2){status.textContent="Masukkan sedikitnya 2 karakter. Enter a word or phrase.";return;}
    status.textContent="Memuat indeks halaman website… / Preparing page index…";
    loadSearchIndex(function(done,total){status.textContent="Memindai halaman… "+done+" / "+total;})
      .then(function(docs){
        var tokens=query.split(/\s+/).filter(Boolean), found=[];
        docs.forEach(function(doc){
          var phrase=doc.normalized.indexOf(query)>=0||doc.titleNormalized.indexOf(query)>=0;
          var all=tokens.every(function(token){return doc.normalized.indexOf(token)>=0||doc.titleNormalized.indexOf(token)>=0;});
          if(!phrase&&!all)return;
          var score=(doc.titleNormalized.indexOf(query)>=0?20:0)+(doc.normalized.indexOf(query)>=0?10:0)+tokens.length;
          found.push({doc:doc,score:score});
        });
        found.sort(function(a,b){return b.score-a.score||a.doc.title.localeCompare(b.doc.title);});
        status.textContent=found.length+" hasil ditemukan / results found · "+docs.length+" halaman diperiksa";
        if(!found.length){
          results.appendChild(el("p","emap-search-hint","Tidak ada kecocokan. Coba kata lain atau frasa lebih pendek. / No match found. Try another word or a shorter phrase."));
          return;
        }
        found.slice(0,30).forEach(function(item){
          var link=el("a","emap-search-result");
          link.href=routeFromPath(item.doc.path);
          link.appendChild(el("strong","",item.doc.title));
          var snippet=el("span");
          appendHighlighted(snippet,makeExcerpt(item.doc,query),query);
          link.appendChild(snippet);
          results.appendChild(link);
        });
        if(found.length>30)results.appendChild(el("p","emap-search-hint","Menampilkan 30 dari "+found.length+" hasil. Refine your search for fewer results."));
      })
      .catch(function(){status.textContent="Indeks belum dapat dimuat. Silakan coba lagi. / Unable to load the search index. Please try again.";});
  }

  function buildClockCards() {
    var grid=document.getElementById("emap-clock-grid");
    if(!grid||grid.childElementCount)return;
    ZONES.forEach(function(item){
      var card=el("div","emap-clock-card");
      card.setAttribute("data-time-zone",item.zone);
      card.appendChild(el("span","emap-clock-city",item.city));
      card.appendChild(el("span","emap-clock-region",item.region));
      card.appendChild(el("strong","emap-clock-time","--:--:--"));
      card.appendChild(el("span","emap-clock-date","Loading date…"));
      card.appendChild(el("span","emap-clock-zone","GMT"));
      grid.appendChild(card);
    });
  }
  function updateClocks() {
    var grid=document.getElementById("emap-clock-grid");
    if(!grid)return;
    var now=new Date();
    Array.prototype.forEach.call(grid.querySelectorAll(".emap-clock-card"),function(card){
      var zone=card.getAttribute("data-time-zone");
      try{
        var formatter=new Intl.DateTimeFormat("en-GB",{
          timeZone:zone,weekday:"short",day:"2-digit",month:"short",year:"numeric",
          hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23",timeZoneName:"shortOffset"
        });
        var parts=formatter.formatToParts(now),values={};
        parts.forEach(function(part){values[part.type]=part.value;});
        card.querySelector(".emap-clock-time").textContent=[values.hour,values.minute,values.second].join(":");
        card.querySelector(".emap-clock-date").textContent=[values.weekday,values.day,values.month,values.year].join(" ");
        card.querySelector(".emap-clock-zone").textContent=(values.timeZoneName||"GMT").replace("UTC","GMT");
      }catch(error){
        card.querySelector(".emap-clock-time").textContent="Unavailable";
        card.querySelector(".emap-clock-date").textContent=zone;
        card.querySelector(".emap-clock-zone").textContent="Time zone error";
      }
    });
  }

  function mount() {
    if(!document.body)return;
    buildUI();
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});
  else mount();
})();
