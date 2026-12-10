/* Eramarindo public knowledge navigation: Escrow & Financial Governance */
(function(){
  "use strict";
  var root="/eramarindo-corporation-website/";
  function add(){
    var panel=document.getElementById("resourcePanel");
    if(!panel || panel.querySelector('a[href="'+root+'escrow-financial-governance/"]')) return;
    var groups=[].slice.call(panel.querySelectorAll(".resource-group"));
    var group=groups.find(function(g){var h=g.querySelector("h3");return h && /governance|finance|command center|knowledge/i.test(h.textContent);});
    var a=document.createElement("a");
    a.href=root+"escrow-financial-governance/";
    a.textContent="Escrow & Financial Governance";
    a.setAttribute("aria-label","Read Eramarindo Escrow, Financial Governance, Risk, ISO and Quantum-Safe Finance");
    (group||panel).appendChild(a);
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",add,{once:true}); else add();
})();
