(function(){
 "use strict";
 const cfg=window.OCEANSIGHT_CONFIG||{};
 const prefix=String(cfg.apiPrefix||"/api/v1/oceansight").replace(/\/$/,"");
 const base=String(cfg.apiBaseUrl||"").replace(/\/$/,"");
 const timeout=Number(cfg.requestTimeoutMs)||10000;
 let sessionAuthorized=false;
 const $=id=>document.getElementById(id);
 const set=(id,value)=>{const el=$(id);if(el)el.textContent=value};
 const status=(label,kind)=>{const el=$("integrationStatus");if(el){el.textContent=label;el.dataset.state=kind||"neutral"}};
 const dateLabel=value=>{if(!value)return "—";const d=new Date(value);return Number.isNaN(d.getTime())?String(value):d.toLocaleString("id-ID",{dateStyle:"medium",timeStyle:"short"})};
 async function request(path){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeout);
  try{
   const response=await fetch(base+prefix+path,{method:"GET",credentials:"include",cache:"no-store",headers:{"Accept":"application/json"},signal:controller.signal});
   if(response.status===401)throw new Error("SESSION_REQUIRED");
   if(response.status===403)throw new Error("ACCESS_DENIED");
   if(!response.ok)throw new Error("HTTP_"+response.status);
   return await response.json();
  }finally{clearTimeout(timer)}
 }
 function renderSession(data){
  const user=data&&data.user||{};
  set("sessionUser",data&&data.authenticated?(user.display_name||"Pengguna terautentikasi"):"Belum terautentikasi");
  set("sessionRoles",data&&data.authenticated&&Array.isArray(user.roles)?user.roles.join(" · "):"Tidak tersedia");
  set("sessionPermissions",data&&data.authenticated&&Array.isArray(user.permissions)?user.permissions.join(", "):"Tidak tersedia");
  set("sessionExpiry",dateLabel(data&&data.expires_at));
 }
 function renderKpis(data){
  const items=Array.isArray(data&&data.items)?data.items:[];
  if(!items.length){set("liveKpiRows","Tidak ada KPI yang dikembalikan oleh API.");return}
  const body=$("liveKpiRows");if(!body)return;body.replaceChildren();
  items.slice(0,20).forEach(item=>{
   const tr=document.createElement("tr");
   [item.label,item.value,item.unit,item.status,dateLabel(item.observed_at)].forEach(value=>{const td=document.createElement("td");td.textContent=value==null?"—":String(value);tr.appendChild(td)});
   body.appendChild(tr);
  });
  set("liveKpiSource",data.source&&data.source.name?data.source.name:"Sumber terverifikasi oleh API");
  set("liveKpiUpdated",dateLabel(data.generated_at||data.source&&data.source.updated_at));
 }
 function renderAudit(data){
  const events=Array.isArray(data&&data.items)?data.items:[];
  const body=$("auditRows");if(!body)return;body.replaceChildren();
  if(!events.length){set("auditEmpty","Belum ada peristiwa audit yang tersedia.");return}
  set("auditEmpty","");
  events.slice(0,12).forEach(event=>{
   const tr=document.createElement("tr");
   [dateLabel(event.occurred_at),event.actor_label,event.action,event.resource,event.outcome].forEach(value=>{const td=document.createElement("td");td.textContent=value==null?"—":String(value);tr.appendChild(td)});
   body.appendChild(tr);
  });
 }
 async function loadKpis(){
  const params=new URLSearchParams({domain:"marine",period:$("period")?.value||"2025",region:$("region")?.value||"national",segment:$("segment")?.value||"integrated",limit:"20"});
  const data=await request("/kpis?"+params.toString());renderKpis(data);
 }
 async function start(){
  if(!base){status("BACKEND BELUM DIKONFIGURASI","offline");set("integrationMessage","API belum dikonfigurasi. Dashboard tetap berada dalam mode demonstrasi; tidak ada koneksi data aktual.");return}
  status("MENGHUBUNGKAN…","pending");
  try{
   const session=await request("/session");
   if(!session.authenticated){sessionAuthorized=false;renderSession(session);status("LOGIN DIPERLUKAN","warning");set("integrationMessage","Sesi tidak aktif. Autentikasi harus dilakukan melalui identity provider yang dikonfigurasi.");return}
   renderSession(session);
   sessionAuthorized=true;
   const [kpis,audit]=await Promise.all([
    loadKpis(),
    request("/audit/events?resource=oceansight&limit=12")
   ]);
   renderAudit(audit);
   status("TERHUBUNG · READ-ONLY","online");
   set("integrationMessage","Data dan identitas diterima dari API. Hak akses tetap divalidasi pada server untuk setiap permintaan.");
   set("integrationLastSync",dateLabel(new Date().toISOString()));
  }catch(error){
   sessionAuthorized=false;
   const msg=error.message==="SESSION_REQUIRED"?"Sesi tidak aktif. Silakan masuk melalui identity provider.":error.message==="ACCESS_DENIED"?"Akses ditolak oleh kebijakan server.":error.name==="AbortError"?"Permintaan API melewati batas waktu.":"API belum tersedia atau gagal diverifikasi ("+error.message+").";
   status(error.message==="ACCESS_DENIED"?"AKSES DITOLAK":"TIDAK TERHUBUNG","warning");
   set("integrationMessage",msg);
   set("sessionUser","Tidak terverifikasi");set("sessionRoles","Tidak tersedia");set("sessionPermissions","Tidak tersedia");
  }
 }
 document.addEventListener("DOMContentLoaded",function(){
  start();
  ["period","region","segment"].forEach(id=>{const el=$(id);if(el)el.addEventListener("change",()=>{if(base&&sessionAuthorized)loadKpis().catch(()=>set("liveKpiRows","Gagal memuat KPI untuk filter ini."))})});
 });
})();
