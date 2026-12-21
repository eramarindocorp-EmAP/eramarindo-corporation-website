/* Eramarindo public knowledge navigation: Escrow & Financial Governance + The Eramarindo Way */
(function(){
  "use strict";
  var root="/eramarindo-corporation-website/";
  function addLink(path,label,description,pattern){
    var panel=document.getElementById("resourcePanel");
    if(!panel || panel.querySelector('a[href="'+root+path+'/"]')) return;
    var groups=[].slice.call(panel.querySelectorAll(".resource-group"));
    var group=groups.find(function(g){var h=g.querySelector("h3");return h && pattern.test(h.textContent);});
    var a=document.createElement("a");
    a.href=root+path+"/";
    a.textContent=label;
    a.setAttribute("aria-label",description);
    (group||panel).appendChild(a);
  }
  function add(){
    addLink("escrow-financial-governance","Escrow & Financial Governance","Read Eramarindo Escrow, Financial Governance, Risk, ISO and Quantum-Safe Finance",/governance|finance|command center|knowledge/i);
    addLink("the-eramarindo-way","The Eramarindo Way — Character, Service & Excellence","Read the Eramarindo corporate values, service culture and integrity governance",/governance|culture/i);
    addLink("market-intelligence","Market & News Intelligence Hub","Open the curated news, market charts and source verification directory",/business|investment|market|finance|knowledge/i);
    addLink("security-management-services","Eramarindo Security Management & Services","Read the ESMS public library: BUJP service model, workforce governance, operating standards and Trinity Security Command Center",/operations|security|governance|knowledge/i);
    addLink("chasana-cash-management","CHASANA Management & Cash Management","Read the Chasana organization, job descriptions, cash governance, modular facility concept, KPIs and implementation roadmap",/governance|finance|command center|knowledge/i);
    addLink("enterprise-institutional-architecture","Enterprise Institutional Architecture","Read the institutional master document: executive summary, governance, food-water-energy resilience, roadmap and legacy",/governance|strategy|knowledge|corporate/i);
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",add,{once:true}); else add();
})();