(()=>{
const st=document.createElement("style");
st.textContent=`#tb{position:fixed;right:16px;bottom:16px;z-index:50;background:var(--gold);color:#14213d;border:0;border-radius:99px;padding:12px 18px;font:700 15px system-ui;cursor:pointer;box-shadow:0 4px 14px #0004}
#tp{position:fixed;right:16px;bottom:72px;width:min(620px,calc(100vw - 32px));height:min(76vh,680px);background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:12px;display:none;flex-direction:column;z-index:50;box-shadow:0 8px 30px #0005}
#tp.open{display:flex}
#tp .tt{display:flex;border-bottom:1px solid var(--line)}
#tp .tt button{flex:1;background:none;border:0;color:var(--mute);padding:11px;font:600 14px system-ui;cursor:pointer}
#tp .tt button.on{color:var(--blue);box-shadow:inset 0 -3px var(--blue)}
#tp .pane{display:none;flex:1;overflow:auto;padding:12px;flex-direction:column;gap:8px}
#tp .pane.on{display:flex}
#tp input,#tp textarea{width:100%;background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:8px;font:14px Consolas,Menlo,monospace}
#tp textarea{resize:vertical}
#tp .r{border-bottom:1px solid var(--line);padding:6px 0;font-size:14px}
#tp .r a{font-weight:600}
#tp .r small{color:var(--mute);display:block}
#tp .cl{display:block;white-space:pre-wrap;font:13px/1.5 Consolas,Menlo,monospace;background:var(--code);color:#e6edf7;border-radius:8px;padding:8px;margin:0;overflow:auto;max-height:180px}
#tp .ln{display:block;padding:0 4px}
#tp .ln.cur{background:#ffc83d;color:#14213d}
#tp .m{padding:8px 10px;border-radius:8px;font-size:14px;white-space:pre-wrap}
#tp .m.u{background:var(--blue);color:#fff;align-self:flex-end}
#tp .m.a{background:var(--bg);border:1px solid var(--line)}
#tp table{border-collapse:collapse;font:13px Consolas,monospace;width:100%}
#tp td{border:1px solid var(--line);padding:3px 6px}
#tp .s{color:var(--mute);font-size:13px}`;
document.head.appendChild(st);
const w=document.createElement("div");
w.innerHTML=`<button id="tb">Tools</button>
<div id="tp"><div class="tt"><button data-t="s" class="on">Search</button><button data-t="d">Run &amp; Debug</button><button data-t="c">Assistant</button></div>
<div class="pane on" id="ps"><div style="display:flex;gap:6px"><input id="q" placeholder="Search Brave, e.g. list comprehension"><button class="b" id="qg" style="padding:6px 14px;background:var(--blue);color:#fff;border:0;border-radius:8px;cursor:pointer">Go</button></div>
<label class="s"><input type="checkbox" id="qp" checked style="width:auto"> Add "python" to my search</label><div id="qr" class="s">Results from Brave Search appear here.</div></div>
<div class="pane" id="pd"><textarea id="cd" rows="9" spellcheck="false">for i in range(3):\n    total = i * 2\n    print(i, total)</textarea>
<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="g" id="rn">Run</button><button class="g" id="db">Debug step by step</button><button class="g" id="bk">Back</button><button class="g" id="nx">Next</button></div>
<div class="s" id="ds">Runs real Python in your browser. input() is not supported here, and an endless loop in Run mode freezes this tab (reload to recover). Use Debug mode for loops: it stops safely.</div>
<div id="dv"></div><pre class="cl" id="do" style="display:none"></pre></div>
<div class="pane" id="pc"><div id="cm" style="display:flex;flex-direction:column;gap:6px;flex:1;overflow:auto"><div class="m a">Ask me anything about Python or the lesson you are on. I can also see the code in the Run &amp; Debug tab.</div></div>
<div style="display:flex;gap:6px"><input id="ci" placeholder="Ask a question..."><button class="g" id="cs">Send</button></div></div>
<div style="padding:6px 12px;border-top:1px solid var(--line)"><input id="ac" type="password" placeholder="Access code (only if you set one)" style="font-size:12px;padding:4px 8px"></div></div>`;
document.body.appendChild(w);
const $=i=>document.getElementById(i),tp=$("tp");
$("ac").value=localStorage.getItem("pa.code")||"";
$("ac").onchange=()=>localStorage.setItem("pa.code",$("ac").value);
const hdr=()=>({"content-type":"application/json","x-access-code":$("ac").value});
const tab=t=>{tp.classList.add("open");tp.querySelectorAll(".tt button").forEach(b=>b.classList.toggle("on",b.dataset.t===t));["s","d","c"].forEach(k=>$("p"+k).classList.toggle("on",k===t))};
$("tb").onclick=()=>tp.classList.toggle("open");
tp.querySelector(".tt").onclick=e=>{if(e.target.dataset.t)tab(e.target.dataset.t)};
window.PA={debug(c){$("cd").value=c;tab("d")}};
const strip=s=>(s||"").replace(/<[^>]+>/g,"");
async function api(url,opt){try{const r=await fetch(url,opt);const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||(r.status===404?"Backend not deployed yet. Deploy with Wrangler (see steps).":"Error "+r.status));return j}catch(e){throw e}}
async function search(){
 const q=$("q").value.trim();if(!q)return;const o=$("qr");o.textContent="Searching...";
 try{const j=await api("/api/brave?q="+encodeURIComponent(($("qp").checked?"python ":"")+q),{headers:hdr()});o.textContent="";
  if(!j.results.length)o.textContent="No results.";
  j.results.forEach(x=>{const d=document.createElement("div");d.className="r";const a=document.createElement("a");a.textContent=strip(x.title);a.href=x.url;a.target="_blank";a.rel="noopener noreferrer";const s=document.createElement("small");s.textContent=strip(x.description);d.append(a,s);o.appendChild(d)})}
 catch(e){o.textContent=e.message}}
$("qg").onclick=search;$("q").onkeydown=e=>{if(e.key==="Enter")search()};
let py,steps=[],ix=0,src="";
async function getPy(){if(py)return py;$("ds").textContent="Loading Python (first time only, about 10 MB)...";
 await new Promise((ok,no)=>{const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js";s.onload=ok;s.onerror=()=>no(new Error("Could not load Python runtime. Check your connection."));document.head.appendChild(s)});
 py=await loadPyodide();return py}
const TR=`import sys, json
_ev=[]; _err=""
def _t(f,e,a):
    if f.f_code.co_filename!="<user>": return None
    if e=="line":
        if len(_ev)>=1500: raise RuntimeError("Stopped after 1500 steps (infinite loop?)")
        _ev.append([f.f_lineno,{k:repr(v)[:50] for k,v in f.f_locals.items() if not k.startswith("__") and type(v).__name__ not in ("function","module","type")}])
    return _t
sys.settrace(_t)
try:
    exec(compile(_SRC,"<user>","exec"),{"__name__":"__main__"})
except BaseException as e:
    _err=type(e).__name__+": "+str(e)
finally:
    sys.settrace(None)
json.dumps([_ev,_err])`;
async function go(trace){
 src=$("cd").value;const out=[],o=$("do");$("dv").innerHTML="";steps=[];
 try{const p=await getPy();p.setStdout({batched:s=>out.push(s)});p.setStderr({batched:s=>out.push(s)});$("ds").textContent="Running...";
  if(trace){p.globals.set("_SRC",src);const [ev,err]=JSON.parse(await p.runPythonAsync(TR));steps=ev;if(err)out.push("Error: "+err);ix=0;draw();$("ds").textContent=ev.length+" steps. Use Back and Next to walk through the code."}
  else{try{p.globals.set("_SRC",src);await p.runPythonAsync('exec(compile(_SRC,"<user>","exec"),{"__name__":"__main__"})');$("ds").textContent="Finished."}catch(e){out.push(String(e.message).trim().split("\n").slice(-3).join("\n"));$("ds").textContent="Error."}}
 }catch(e){$("ds").textContent=e.message}
 o.style.display=out.length?"block":"none";o.textContent=out.join("\n")}
function draw(){
 const dv=$("dv");dv.innerHTML="";if(!steps.length)return;const [ln,vars]=steps[ix];
 const pre=document.createElement("pre");pre.className="cl";
 src.split("\n").forEach((t,k)=>{const s=document.createElement("span");s.className="ln"+(k+1===ln?" cur":"");s.textContent=(k+1)+"  "+t;pre.appendChild(s)});
 const info=document.createElement("div");info.className="s";info.textContent="Step "+(ix+1)+" of "+steps.length+", about to run line "+ln;
 const tb=document.createElement("table");Object.entries(vars).forEach(([k,v])=>{const r=tb.insertRow();r.insertCell().textContent=k;r.insertCell().textContent=v});
 dv.append(info,pre,tb)}
$("rn").onclick=()=>go(false);$("db").onclick=()=>go(true);
$("bk").onclick=()=>{if(ix>0){ix--;draw()}};$("nx").onclick=()=>{if(ix<steps.length-1){ix++;draw()}};
const msgs=[];
function say(t,c){const d=document.createElement("div");d.className="m "+c;d.textContent=t;$("cm").appendChild(d);d.scrollIntoView();return d}
async function ask(){
 const q=$("ci").value.trim();if(!q)return;$("ci").value="";say(q,"u");msgs.push({role:"user",content:q});
 const w=say("Thinking...","a");
 try{const lv=(document.querySelector("main h2")||{}).textContent||"";
  const j=await api("/api/chat",{method:"POST",headers:hdr(),body:JSON.stringify({messages:msgs.slice(-20),level:lv,code:$("cd").value})});
  w.textContent=j.text;msgs.push({role:"assistant",content:j.text})}
 catch(e){w.textContent=e.message;msgs.pop()}}
$("cs").onclick=ask;$("ci").onkeydown=e=>{if(e.key==="Enter")ask()};
})();
