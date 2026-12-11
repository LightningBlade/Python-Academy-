(()=>{
const K="pyacademy.v2",$=id=>document.getElementById(id);
let G;try{G=JSON.parse(localStorage.getItem(K))}catch(e){}
if(!G||!G.passed)G={passed:{},xp:0};
const save=()=>{try{localStorage.setItem(K,JSON.stringify(G))}catch(e){}};
let M;
const key=x=>all[x].join("-"),ok=x=>!!G.passed[key(x)];
const cur=()=>{const n=all.findIndex((_,i)=>!ok(i));return n<0?all.length:n};
const st=document.createElement("style");
st.textContent=`.tree{margin-top:22px;border-left:3px solid var(--line);padding-left:20px}
.gph{margin-bottom:24px;position:relative}
.gph::before{content:"";position:absolute;left:-30px;top:4px;width:15px;height:15px;border-radius:50%;background:var(--gold)}
.gt{font-weight:700;margin-bottom:10px}
.gr{display:flex;flex-wrap:wrap;gap:12px}
.ni{display:flex;flex-direction:column;align-items:center;width:88px;text-align:center;font-size:12px;color:var(--mute);gap:4px}
.nd{width:54px;height:54px;border-radius:50%;border:3px solid var(--line);background:var(--panel);color:var(--ink);font:700 18px system-ui;cursor:pointer}
.nd.done{background:var(--ok);border-color:var(--ok);color:#fff}
.nd.cur{background:var(--gold);border-color:var(--gold);color:#14213d;animation:pl 1.6s infinite}
.nd:disabled{opacity:.45;cursor:not-allowed}
@keyframes pl{50%{box-shadow:0 0 0 9px #ffc83d44}}
@media(prefers-reduced-motion:reduce){.nd.cur{animation:none}}
.opt{display:block;width:100%;text-align:left;margin:10px 0;padding:14px;border-radius:10px;border:2px solid var(--line);background:var(--panel);color:var(--ink);font:inherit;cursor:pointer}
.opt:hover:not(:disabled){border-color:var(--blue)}
.opt.ok{border-color:var(--ok);background:#1f9d6330}
.opt.bad{border-color:#d64545;background:#d6454530}
.big{font-size:44px;margin:0}`;
document.head.appendChild(st);
function side(){
 const c=cur(),d=Object.keys(G.passed).length;
 $("stat").innerHTML=`<b>Rank: ${c<all.length?P[all[c][0]].rank:"Professor"}</b><br>${c<all.length?"Now at: Phase "+(all[c][0]+1)+", Level "+(all[c][1]+1):"All complete"}<br>${d} of ${all.length} levels cleared, ${G.xp} XP<div class="bar"><i style="width:${d/all.length*100}%"></i></div>`;
 $("nav").onclick=null;
 $("nav").innerHTML=P.map((p,i)=>{const n=p.lv.filter((_,j)=>ok(all.findIndex(a=>a[0]===i&&a[1]===j))).length;return `<div class="ph">Phase ${i+1}: ${p.n}</div><div style="font-size:13px;opacity:.8;padding:0 8px">${n} of ${p.lv.length} cleared</div>`}).join("")+`<button class="lv" id="hm" style="margin-top:14px">Back to map</button>`;
 $("hm").onclick=map;
}
function map(){
 side();scrollTo(0,0);const c=cur();M=$("main");let n=0,h=`<h2>Your journey</h2><p class="sub">Clear each level in order. Pass its quiz to unlock the next one.</p>`;
 h+=c<all.length?`<button class="b" id="go">Continue: Phase ${all[c][0]+1}, Level ${all[c][1]+1}</button>`:`<p class="msg">You cleared the whole academy. You are a Python Professor!</p>`;
 h+=`<div class="tree">`;
 P.forEach((ph,i)=>{h+=`<div class="gph"><div class="gt">Phase ${i+1}: ${ph.n}</div><div class="gr">`;
  ph.lv.forEach((l,j)=>{const x=n++,s=ok(x)?"done":x===c?"cur":"lock";
   h+=`<div class="ni"><button class="nd ${s}" data-x="${x}" ${s==="lock"?"disabled":""} aria-label="Level ${j+1}, ${s}">${s==="done"?"✔":s==="lock"?"🔒":j+1}</button><span>${s==="lock"?"Locked":l.t}</span></div>`});
  h+=`</div></div>`});
 M.innerHTML=h+`</div>`;
 if($("go"))$("go").onclick=()=>lesson(c);
 M.onclick=e=>{const b=e.target.closest(".nd");if(b&&!b.disabled)lesson(+b.dataset.x)};
}
function lesson(x){
 side();scrollTo(0,0);M=$("main");M.onclick=null;
 const [p,l]=all[x],L=P[p].lv[l],tip=(window.TIPS||[])[x]||"";
 M.innerHTML=`<button class="g" id="mp">Back to map</button><p class="sub" style="margin-top:14px">Phase ${p+1}: ${P[p].n}</p><h2>Level ${l+1}. ${L.t}</h2>
 <div class="card"><h3>Learn</h3><p>${L.c}</p><pre><code id="gc"></code></pre><div style="margin-top:8px"><button class="g" id="gd">Try it in the debugger</button></div></div>
 <div class="card"><h3>Practice in VS Code</h3><ol>${L.v.map(t=>`<li>${t}</li>`).join("")}</ol><p class="sub" style="margin-top:10px">Optional challenges to try:</p><ul>${L.tasks.map(t=>`<li>${t}</li>`).join("")}</ul></div>
 <div class="card"><h3>Tips and tricks</h3><p>${tip}</p></div>
 <button class="b" id="sq">Start the quiz</button>`;
 $("gc").textContent=L.code;$("mp").onclick=map;
 $("gd").onclick=()=>window.PA&&PA.debug(L.code);
 $("sq").onclick=()=>quiz(x);
}
function quiz(x){
 const Q=(window.QUIZ||[])[x]||[],[p,l]=all[x];let qi=0,bad=0;
 const ask=()=>{
  if(qi>=Q.length)return end();
  scrollTo(0,0);const [q,...o]=Q[qi],right=o[0],opts=o.slice().sort(()=>Math.random()-.5);
  M.innerHTML=`<p class="sub">Phase ${p+1}, Level ${l+1}: question ${qi+1} of ${Q.length}</p><h2 id="qq" style="font-size:22px"></h2><div id="qo"></div><div id="qf"></div>`;
  $("qq").textContent=q;
  opts.forEach(t=>{const b=document.createElement("button");b.className="opt";b.textContent=t;
   b.onclick=()=>{const all2=$("qo").children;for(const k of all2){k.disabled=true;if(k.textContent===right)k.classList.add("ok")}
    const good=t===right;if(!good){b.classList.add("bad");bad++}
    const f=$("qf");f.innerHTML=`<p class="${good?"msg":""}" style="${good?"":"font-weight:600"}">${good?"Correct!":"Not quite. The right answer is highlighted."}</p><button class="b" id="qn">${qi+1<Q.length?"Next question":"See result"}</button>`;
    $("qn").onclick=()=>{qi++;ask()};$("qn").focus()};
   $("qo").appendChild(b)});
 };
 const end=()=>{
  scrollTo(0,0);
  if(bad===0){const first=!ok(x);if(first){G.passed[key(x)]=1;G.xp+=100;save()}side();
   const last=x+1>=all.length,newPhase=!last&&all[x+1][0]!==p;
   M.innerHTML=`<p class="big">🏆</p><h2>Level cleared!</h2><p class="sub">${first?"+100 XP. ":""}${newPhase?"Phase "+(p+1)+" complete! Next rank: "+P[all[x+1][0]].rank+".":last?"You finished the academy!":"Next level unlocked."}</p><div class="row"><button class="b" id="nl">${last?"Back to map":"Next level"}</button><button class="g" id="mp">Map</button></div>`;
   $("nl").onclick=()=>last?map():lesson(x+1);$("mp").onclick=map;
  }else{
   M.innerHTML=`<p class="big">💪</p><h2>Almost there</h2><p class="sub">You missed ${bad} of ${Q.length}. You need every answer right to unlock the next level. Review the lesson, then try again.</p><div class="row"><button class="b" id="rq">Try the quiz again</button><button class="g" id="rl">Review the lesson</button></div>`;
   $("rq").onclick=()=>quiz(x);$("rl").onclick=()=>lesson(x);
  }
 };
 ask();
}
$("exp").onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(G)],{type:"application/json"}));a.download="python-progress.json";a.click()};
$("rst").onclick=()=>{if(confirm("Erase all progress?")){G={passed:{},xp:0};save();map()}};
map();
})();
