import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
const root=process.cwd(), htmlFile=path.join(root,"eifc-command-center/index.html"), cssFile=path.join(root,"assets/eifc-command-center.css"), jsFile=path.join(root,"assets/eifc-command-center.js"), failures=[];
for(const f of [htmlFile,cssFile,jsFile]) if(!fs.existsSync(f)) failures.push("Missing: "+path.relative(root,f));
if(!failures.length){
 const html=fs.readFileSync(htmlFile,"utf8"),css=fs.readFileSync(cssFile,"utf8"),js=fs.readFileSync(jsFile,"utf8");
 try{new vm.Script(js,{filename:"eifc-command-center.js"});}catch(e){failures.push("JavaScript syntax: "+e.message);}
 for(const x of ["assets/emap-language-switcher.js","assets/emap-theme-manager.js","assets/emap-official-logo.jpg",'id="moduleNavigation"','id="moduleContent"','id="registerSearch"','id="statusFilter"','id="printView"',"PUBLIC EDITION","DATA SOURCES: DISCONNECTED"]) if(!html.includes(x)) failures.push("HTML missing: "+x);
 for(const m of ["overview","regulatory","risk","governance","capital","portfolio","workstreams","reports"]) if(!html.includes('data-view="'+m+'"')||!js.includes(m+":")) failures.push("Module missing: "+m);
 if(!css.includes('body[data-theme="light"]')||!css.includes("@media(max-width:800px)")) failures.push("Day/Night or responsive rules missing.");
 if(/firebase|vercel|supabase|render\.com|railway\.app/i.test(html+css+js)) failures.push("Unexpected external application hosting dependency.");
 if(/<script\b[^>]*\bsrc=["']https?:\/\//i.test(html)) failures.push("Remote script is embedded directly in the page.");
 const visible=html.replace(/<script\b[\s\S]*?<\/script>/gi," ").replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim();
 if(visible.length<1000) failures.push("Public page content is incomplete.");
}
if(failures.length){console.error("EIFC Command Center validation failed:");failures.forEach(x=>console.error(" - "+x));process.exitCode=1;}
else{console.log("EIFC Command Center validation passed.");console.log("Modules checked: 8");console.log("Publication mode: static GitHub Pages");console.log("External application hosting dependencies: 0");}