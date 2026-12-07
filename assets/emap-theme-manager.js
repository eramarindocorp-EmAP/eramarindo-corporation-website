/* ERAMARINDO CORPORATION — persistent global day/night mode */
(function(){
 "use strict";
 var KEY="emap-theme";
 var btn=null;\n var legacyHandler=false;
 function preferred(){try{var v=localStorage.getItem(KEY);if(v==="light"||v==="dark")return v;}catch(e){}return window.matchMedia&&window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";}
 function paint(theme){
  document.body.setAttribute("data-theme",theme);
  document.documentElement.style.colorScheme=theme;
  if(btn){btn.innerHTML=theme==="light"?"☾ NIGHT MODE":"☀ DAY MODE";btn.setAttribute("aria-pressed",String(theme==="light"));btn.setAttribute("aria-label",theme==="light"?"Switch to night mode":"Switch to day mode");btn.title=theme==="light"?"Switch to night mode":"Switch to day mode";}
 }
 function init(){
  if(!document.body)return;
  var existing=document.getElementById("themeToggle");
  if(existing){
   btn=existing;
   btn.id="emap-theme-toggle";
   btn.classList.add("emap-theme-control");
  }else{
   btn=document.getElementById("emap-theme-toggle");
   if(!btn){
    btn=document.createElement("button");
    btn.type="button";btn.id="emap-theme-toggle";btn.className="emap-theme-control";
    btn.setAttribute("aria-label","Switch theme");
    var host=document.getElementById("emap-language-control");
    if(host)host.appendChild(btn);
    else{
     var header=document.querySelector("header");
     var nav=header&&header.querySelector("nav");
     (nav||header||document.body).appendChild(btn);
    }
   }
  }
  paint(preferred());
  if(!legacyHandler&&!btn.dataset.emapThemeBound){
   btn.dataset.emapThemeBound="true";
   btn.addEventListener("click",function(){
    var next=document.body.getAttribute("data-theme")==="light"?"dark":"light";
    try{localStorage.setItem(KEY,next);}catch(e){}
    paint(next);
   });
  }
  window.addEventListener("storage",function(e){if(e.key===KEY&&(e.newValue==="light"||e.newValue==="dark"))paint(e.newValue);});
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
