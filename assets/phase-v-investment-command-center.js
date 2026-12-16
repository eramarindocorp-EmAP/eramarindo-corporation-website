/* ERAMARINDO CORPORATION — Phase V public portfolio dashboard */
(function () {
  "use strict";
  var nav=document.getElementById("pv-nav");
  var buttons=nav?Array.prototype.slice.call(nav.querySelectorAll("[data-panel-target]")):[];
  var panels=Array.prototype.slice.call(document.querySelectorAll(".pv-panel"));
  var search=document.getElementById("pv-search");
  var filter=document.getElementById("pv-filter");
  var title=document.getElementById("pv-current-title");
  var status=document.getElementById("pv-filter-status");
  var empty=document.getElementById("pv-no-results");
  var year=document.getElementById("pv-year");
  var labels={overview:"Portfolio Overview",pipeline:"Project Pipeline",gates:"Stage-Gate System",appraisal:"Investment Appraisal",development:"Project Development",governance:"Governance & PMO"};

  function applyFilters(){
    var panel=document.querySelector(".pv-panel.is-active");
    if(!panel)return;
    var query=search?search.value.trim().toLowerCase():"";
    var selected=filter?filter.value:"all";
    var items=Array.prototype.slice.call(panel.querySelectorAll("[data-status]"));
    var visible=0;
    items.forEach(function(item){
      var matchStatus=selected==="all"||item.getAttribute("data-status")===selected;
      var matchText=!query||(item.textContent||"").toLowerCase().indexOf(query)!==-1;
      var visibleItem=matchStatus&&matchText;
      item.hidden=!visibleItem;
      if(visibleItem)visible++;
    });
    if(empty)empty.hidden=visible>0;
    if(status)status.textContent=(query||selected!=="all")?visible+" matching content block(s)":"Public static framework view";
  }

  function activate(name){
    panels.forEach(function(panel){
      var active=panel.getAttribute("data-panel")===name;
      panel.classList.toggle("is-active",active);
      panel.hidden=!active;
    });
    buttons.forEach(function(button){
      var active=button.getAttribute("data-panel-target")===name;
      button.classList.toggle("is-active",active);
      if(active)button.setAttribute("aria-current","page");else button.removeAttribute("aria-current");
    });
    if(title)title.textContent=labels[name]||labels.overview;
    applyFilters();
  }

  buttons.forEach(function(button){button.addEventListener("click",function(){activate(button.getAttribute("data-panel-target"));});});
  if(search)search.addEventListener("input",applyFilters);
  if(filter)filter.addEventListener("change",applyFilters);
  if(year)year.textContent=String(new Date().getFullYear());
  var hash=window.location.hash.replace(/^#/,"");
  activate(labels[hash]?hash:"overview");
})();
