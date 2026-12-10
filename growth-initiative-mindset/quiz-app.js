(function(){
"use strict";
var qs=[],idx=0,answers=[],shown=[];
var $=function(id){return document.getElementById(id)};
function setText(id,value){$(id).textContent=value}
function decodeData(){
 var binary=atob(window.EMAP_GROWTH_QUIZ_DATA_B64||"");
 var bytes=new Uint8Array(binary.length);
 for(var i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
 if(!("DecompressionStream" in window))throw new Error("Browser tidak mendukung pembacaan data kuis terkompresi.");
 return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).text().then(JSON.parse);
}
function updateProgress(){
 setText("quizCounter","Langkah "+(idx+1)+" dari "+qs.length);
 setText("quizAnswered","Terjawab: "+answers.filter(function(x){return x!==null}).length+"/"+qs.length);
 $("quizBar").style.width=((idx+1)/qs.length*100)+"%";
}
function feedback(){
 var q=qs[idx],v=answers[idx],good=v===q.a,box=$("quizFeedback");
 box.className="feedback "+(good?"good":"needs-review");
 box.textContent=(good?"Tepat. ":"Belum tepat. ")+q.e;
 box.hidden=false;shown[idx]=true;
 $("quizNext").disabled=false;
 updateProgress();
}
function render(){
 var q=qs[idx],box=$("quizAnswers");box.innerHTML="";
 setText("quizStep","LANGKAH "+String(idx+1).padStart(2,"0"));
 setText("quizQuestion",q.q);
 q.o.forEach(function(label,i){
  var row=document.createElement("label");row.className="quiz-option";
  var input=document.createElement("input");input.type="radio";input.name="growth-answer";input.value=String(i);input.checked=answers[idx]===i;
  input.addEventListener("change",function(){answers[idx]=i;feedback()});
  var span=document.createElement("span");span.textContent=label;
  row.appendChild(input);row.appendChild(span);box.appendChild(row);
 });
 $("quizFeedback").hidden=true;
 if(shown[idx])feedback();
 $("quizPrev").disabled=idx===0;
 $("quizNext").hidden=idx===qs.length-1;
 $("quizFinish").hidden=idx!==qs.length-1;
 $("quizNext").disabled=answers[idx]===null;
 updateProgress();
}
function go(delta){idx=Math.max(0,Math.min(qs.length-1,idx+delta));render()}
function result(){
 var missing=answers.filter(function(a){return a===null}).length;
 if(missing&&!window.confirm("Masih ada "+missing+" pertanyaan belum dijawab. Tetap melihat hasil?"))return;
 var score=answers.reduce(function(n,a,i){return n+(a===qs[i].a?1:0)},0);
 var pct=Math.round(score/qs.length*100);
 $("quizPanel").hidden=true;$("quizProgress").hidden=true;$("quizResult").hidden=false;
 setText("quizScore",score+"/"+qs.length);setText("quizCorrect",String(score));setText("quizIncorrect",String(qs.length-score));setText("quizPercent",pct+"%");
 setText("quizMessage",pct>=90?"Pemahaman sangat kuat. Pertahankan kebiasaan belajar dan penerapan nyata.":pct>=75?"Pemahaman baik. Tinjau kembali konsep yang belum tepat dan terapkan dalam pekerjaan.":pct>=60?"Fondasi mulai terbentuk. Pelajari penjelasan dan ulangi kuis setelah refleksi.":"Jadikan hasil ini titik awal untuk belajar. Tinjau jawaban dan ulangi kuis setelah refleksi.");
}
function review(){
 var box=$("quizReview");box.innerHTML="";
 qs.forEach(function(q,i){
  var item=document.createElement("article");item.className="review-item";
  var title=document.createElement("h4");title.textContent=(i+1)+". "+q.q;
  var status=document.createElement("p");status.className="review-status";status.textContent=answers[i]===null?"Belum dijawab":answers[i]===q.a?"Jawaban tepat":"Perlu ditinjau";
  var yours=document.createElement("p");yours.textContent="Pilihan Anda: "+(answers[i]===null?"Belum dijawab":q.o[answers[i]]);
  var correct=document.createElement("p");correct.textContent="Jawaban terbaik: "+q.o[q.a];
  var why=document.createElement("p");why.textContent=q.e;
  item.append(title,status,yours,correct,why);box.appendChild(item);
 });
 box.hidden=false;$("quizReviewToggle").textContent="Tutup tinjauan";
}
function start(){
 $("quizIntro").hidden=true;$("quizProgress").hidden=false;$("quizPanel").hidden=false;
 idx=0;render();
}
function reset(){
 idx=0;answers=Array(qs.length).fill(null);shown=Array(qs.length).fill(false);
 $("quizResult").hidden=true;$("quizIntro").hidden=false;$("quizReview").hidden=true;$("quizReviewToggle").textContent="Tinjau jawaban";
}
function init(){
 decodeData().then(function(data){
  qs=data;answers=Array(qs.length).fill(null);shown=Array(qs.length).fill(false);
  setText("quizCountLabel",qs.length+" pertanyaan");
  $("quizLoading").hidden=true;$("quizIntro").hidden=false;
  $("quizStart").addEventListener("click",start);
  $("quizPrev").addEventListener("click",function(){go(-1)});
  $("quizNext").addEventListener("click",function(){go(1)});
  $("quizFinish").addEventListener("click",result);
  $("quizReviewToggle").addEventListener("click",function(){if($("quizReview").hidden)review();else{$("quizReview").hidden=true;$("quizReviewToggle").textContent="Tinjau jawaban"}});
  $("quizReset").addEventListener("click",reset);
 }).catch(function(err){$("quizLoading").textContent="Kuis tidak dapat dimuat. "+err.message});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();