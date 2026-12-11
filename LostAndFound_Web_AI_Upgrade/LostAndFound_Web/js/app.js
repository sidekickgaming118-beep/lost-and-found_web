const $=s=>document.querySelector(s);
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){toast("Couldn’t save. Browser storage is blocked or full.")}}};
const CATS={"Phone":"📱","Wallet":"👛","Bag":"🎒","Keys":"🔑","ID or cards":"🪪","Clothing":"🧥","Electronics":"🎧","Other":"📦"};
const day=n=>{const d=new Date();d.setDate(d.getDate()-n);return d.toISOString().slice(0,10)};
let users=store.get("lf_users",[]),items=store.get("lf_items",null),me=store.get("lf_session",null);
if(!items){items=[
{id:"s1",type:"lost",status:"open",name:"Black Samsung phone",cat:"Phone",date:day(1),time:"14:30",desc:"Cracked screen protector, blue case. Lost near the library.",owner:"demo@example.com",ownerName:"Demo User",phone:"",image:""},
{id:"s2",type:"found",status:"open",name:"Brown leather wallet",cat:"Wallet",date:day(2),time:"09:10",desc:"Found at the canteen table. Has a student ID inside.",owner:"demo@example.com",ownerName:"Demo User",phone:"",image:""},
{id:"s3",type:"lost",status:"open",name:"Keys with red lanyard",cat:"Keys",date:day(3),time:"17:45",desc:"Three keys and a small turtle keychain.",owner:"demo@example.com",ownerName:"Demo User",phone:"",image:""},
{id:"s4",type:"found",status:"open",name:"Gray umbrella",cat:"Other",date:day(4),time:"12:00",desc:"Left in Room 204 after the afternoon class.",owner:"demo@example.com",ownerName:"Demo User",phone:"",image:""}];store.set("lf_items",items)}
const user=()=>users.find(u=>u.email===me);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove("on"),2800)}
async function sha(s){try{const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}catch(e){return s}}
const fmt=it=>{const d=new Date(it.date+"T"+(it.time||"00:00"));return isNaN(d)?"":d.toLocaleDateString(undefined,{month:"short",day:"numeric"})+", "+d.toLocaleTimeString(undefined,{hour:"numeric",minute:"2-digit"})};
const ui={tab:"lost",q:"",cat:""};
const PUBLIC=["home","login","signup"];

function route(){
  let r=(location.hash||"#home").slice(1);
  const known=["home","login","signup","dashboard","report-lost","report-found","profile"];
  if(!known.includes(r))r="home";
  if(!PUBLIC.includes(r)&&!user())r="login";
  if(["login","signup"].includes(r)&&user())r="dashboard";
  if(r==="home"&&user())r="dashboard";
  closeModal();
  const v={home:viewHome,login:viewLogin,signup:viewSignup,dashboard:viewDash,"report-lost":()=>viewReport("lost"),"report-found":()=>viewReport("found"),profile:viewProfile}[r];
  $("#root").innerHTML=v();window.scrollTo(0,0);
  bind[r]&&bind[r]();
  document.title=({dashboard:"Dashboard",profile:"Profile","report-lost":"Report lost item","report-found":"Report found item",login:"Log in",signup:"Sign up"}[r]||"Lost & Found")+(r==="home"?"":" – Lost & Found");
}
addEventListener("hashchange",route);

function shell(title,active,body){
  const u=user(),ini=(u.first||u.email)[0].toUpperCase();
  const nav=(h,i,t)=>`<a href="#${h}" class="${active===h?"on":""}" ${active===h?'aria-current="page"':""}><span aria-hidden="true">${i}</span>${t}</a>`;
  return `<aside class="sb" id="sb"><div class="logo">🔎 Lost &amp; Found</div>${nav("dashboard","🏠","Dashboard")}${nav("report-lost","📣","Report lost item")}${nav("report-found","🤝","Report found item")}${nav("profile","👤","Profile")}<div class="sp"></div><a href="#login" id="out"><span aria-hidden="true">🚪</span>Log out</a></aside><div class="scrim" id="scrim"></div>
  <main><header class="top"><button class="mb" id="mb" aria-label="Open menu">☰</button><h1>${title}</h1><a class="av" href="#profile" aria-label="Your profile">${u.photo?`<img src="${u.photo}" alt="">`:ini}</a></header><div class="pg">${body}</div></main>`;
}

function viewHome(){
  const latest=items.filter(i=>i.status!=="closed").slice(0,3).map(i=>`<li><span class="e">${CATS[i.cat]||"📦"}</span><div><b>${esc(i.name)}</b><small>${i.type==="lost"?"Lost":"Found"}, ${esc(fmt(i))}</small></div></li>`).join("");
  return `<div class="land"><nav><div class="logo">🔎 Lost &amp; Found</div><div><a class="btn ghost sm" href="#login">Log in</a></div></nav>
  <section class="hero"><div><h1>Lost something on campus? Someone may have already found it.</h1><p>Report what you lost, post what you found, and get items back to their owners faster.</p><a class="btn" href="#signup">Create an account</a></div>
  <div class="tag"><h3>Latest reports</h3><ul>${latest||"<li><div><small>No reports yet.</small></div></li>"}</ul></div></section></div>`;
}
function authHead(t,s){return `<div class="logo">🔎 Lost &amp; Found</div><h2>${t}</h2><p class="sub">${s}</p>`}
function field(id,label,type,extra=""){return `<label class="f"><span>${label}</span><input id="${id}" type="${type}" ${extra}><span class="err" id="${id}E"></span></label>`}
function viewLogin(){return `<div class="auth"><form class="panel" id="fm" novalidate>${authHead("Welcome back","Log in to report or find items.")}${field("email","Email","email",'autocomplete="email"')}${field("pw","Password","password",'autocomplete="current-password"')}<button class="btn" style="width:100%">Log in</button><p class="alt">No account yet? <a href="#signup">Sign up</a></p></form></div>`}
function viewSignup(){return `<div class="auth"><form class="panel" id="fm" novalidate>${authHead("Create your account","It takes less than a minute.")}<div class="row2">${field("first","First name","text",'autocomplete="given-name"')}${field("last","Last name","text",'autocomplete="family-name"')}</div>${field("email","Email","email",'autocomplete="email"')}${field("pw","Password (at least 6 characters)","password",'autocomplete="new-password"')}<button class="btn" style="width:100%">Sign up</button><p class="alt">Already registered? <a href="#login">Log in</a></p></form></div>`}

function setErr(id,msg){const f=$("#"+id).closest(".f");f.classList.toggle("bad",!!msg);$("#"+id+"E").textContent=msg||"";return !msg}
const okEmail=e=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

function viewDash(){
  return shell("Dashboard","dashboard",`<div class="tools"><div class="tabs" role="tablist"><button role="tab" data-t="lost">Lost</button><button role="tab" data-t="found">Found</button></div><input id="q" type="search" placeholder="Search items" aria-label="Search items"><select id="cf" aria-label="Filter by category"><option value="">All categories</option>${Object.keys(CATS).map(c=>`<option>${c}</option>`).join("")}</select></div><div class="grid" id="list"></div>`);
}
function card(it){
  const lbl=it.status==="closed"?"Returned":it.type==="lost"?"Lost":"Found",cls=it.status==="closed"?"done":it.type;
  return `<button class="card" data-id="${it.id}"><div class="thumb">${it.image?`<img src="${it.image}" alt="">`:`<span aria-hidden="true">${CATS[it.cat]||"📦"}</span>`}<i class="badge ${cls}">${lbl}</i></div><div class="cb"><h3>${esc(it.name)}</h3><p>${esc(it.cat)}</p><p>${esc(fmt(it))}</p></div></button>`;
}
function renderList(){
  document.querySelectorAll(".tabs button").forEach(b=>{const on=b.dataset.t===ui.tab;b.classList.toggle("on",on);b.setAttribute("aria-selected",on)});
  const q=ui.q.toLowerCase();
  const rows=items.filter(i=>i.type===ui.tab&&(!ui.cat||i.cat===ui.cat)&&(!q||(i.name+" "+i.desc+" "+i.cat).toLowerCase().includes(q))).sort((a,b)=>(a.status==="closed")-(b.status==="closed")||(b.date+b.time).localeCompare(a.date+a.time));
  $("#list").innerHTML=rows.length?rows.map(card).join(""):`<div class="empty" style="grid-column:1/-1"><b>Nothing here yet</b>${ui.q||ui.cat?"No items match your search. Try a different word or category.":`No ${ui.tab} items reported. <a href="#report-${ui.tab}">Report one</a>.`}</div>`;
}
function openItem(id){
  const it=items.find(i=>i.id===id);if(!it)return;
  const mine=it.owner===me,u=user();
  let act="";
  if(it.status!=="closed")act+=`<button class="btn ai-btn" data-a="ai-match">✦ Find possible matches</button>`;
  if(mine&&it.status!=="closed")act+=it.type==="lost"?`<button class="btn ghost" data-a="found">Mark as found</button>`:`<button class="btn ghost" data-a="return">Mark as returned</button>`;
  else if(!mine)act+=`<a class="btn" href="mailto:${esc(it.owner)}?subject=${encodeURIComponent((it.type==="lost"?"I may have found your ":"Is this your ")+it.name)}">Contact reporter</a>`;
  $("#md").innerHTML=`<div class="thumb">${it.image?`<img src="${it.image}" alt="">`:`<span aria-hidden="true">${CATS[it.cat]||"📦"}</span>`}</div><div class="bd"><h2>${esc(it.name)}</h2><p style="margin:0;color:var(--muted)">${esc(it.desc)||"No description."}</p><dl><dt>Status</dt><dd>${it.status==="closed"?"Returned":it.type==="lost"?"Lost":"Found"}</dd><dt>Category</dt><dd>${esc(it.cat)}</dd><dt>When</dt><dd>${esc(fmt(it))}</dd><dt>Reported by</dt><dd>${esc(it.ownerName||it.owner)}</dd>${it.phone?`<dt>Phone</dt><dd>${esc(it.phone)}</dd>`:""}</dl><div class="ac">${act}<button class="btn ghost" data-a="close">Close</button></div><div id="ai-results" aria-live="polite"></div></div>`;
  $("#mo").classList.add("on");
  $("#md").onclick=e=>{const a=e.target.dataset.a;if(!a)return;
    if(a==="ai-match"){runAiMatch(it);return}
    if(a==="found"){it.type="found";ui.tab="found";toast("Moved to Found.")}
    if(a==="return"){it.status="closed";toast("Marked as returned.")}
    if(a==="found"||a==="return"){store.set("lf_items",items);renderList()}
    closeModal()};
  $("#md .btn,#md .ghost").focus();
}
async function runAiMatch(item){
  const out=$("#ai-results"),button=$("[data-a='ai-match']");
  if(!out||!button)return;
  const candidates=items.filter(x=>x.type!==(item.type)&&x.status!=="closed").slice(0,20);
  if(!candidates.length){out.innerHTML='<p class="ai-note">There are no active reports of the opposite type to compare yet.</p>';return}
  button.disabled=true;button.textContent="Analyzing reports…";
  out.innerHTML='<p class="ai-note">AI is comparing descriptions and available photos. Please wait.</p>';
  try{
    const res=await fetch('/api/ai/matches',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({item,candidates})});
    const data=await res.json();
    if(!res.ok)throw new Error(data.error||'AI matching is unavailable.');
    const matches=(data.matches||[]).filter(m=>candidates.some(c=>c.id===m.id)).slice(0,5);
    if(!matches.length){out.innerHTML='<div class="ai-result"><b>No strong matches found</b><p>AI did not find a convincing match among the current reports. Try again when more items are reported.</p></div>';return}
    out.innerHTML=`<h3 class="ai-heading">Possible matches</h3>${matches.map(m=>{const c=candidates.find(x=>x.id===m.id);return `<div class="ai-result"><div class="ai-result-top"><b>${esc(c.name)}</b><span>${Math.max(0,Math.min(100,Number(m.confidence)||0))}% match</span></div><p>${esc(m.reason||'Similar item details.')}</p><button class="btn ghost sm" data-open-match="${esc(c.id)}">View report</button></div>`}).join('')}<p class="ai-disclaimer">AI suggestions are not proof of ownership. Verify item details with the reporter before claiming anything.</p>`;
    out.querySelectorAll('[data-open-match]').forEach(b=>b.onclick=()=>openItem(b.dataset.openMatch));
  }catch(err){out.innerHTML=`<p class="ai-error">${esc(err.message)}<br><small>Start the app using the included Node.js server and configure your Gemini API key. Do not put the key in browser JavaScript.</small></p>`}
  finally{if(button.isConnected){button.disabled=false;button.textContent='✦ Find possible matches'}}
}

function closeModal(){$("#mo").classList.remove("on")}
$("#mo").addEventListener("click",e=>{if(e.target.id==="mo")closeModal()});
addEventListener("keydown",e=>{if(e.key==="Escape")closeModal()});

function viewReport(type){
  const L=type==="lost";
  return shell(L?"Report lost item":"Report found item",L?"report-lost":"report-found",`<form class="form" id="fm" novalidate>
  <div class="seg" role="radiogroup" aria-label="Report type"><label><input type="radio" name="type" value="lost" ${L?"checked":""}><span>I lost it</span></label><label><input type="radio" name="type" value="found" ${L?"":"checked"}><span>I found it</span></label></div>
  ${field("name","Item name","text",'placeholder="e.g. Blue water bottle"')}
  <label class="f"><span>Category</span><select id="cat"><option value="">Choose a category</option>${Object.keys(CATS).map(c=>`<option>${c}</option>`).join("")}</select><span class="err" id="catE"></span></label>
  <div class="row2">${field("date","Date","date",`max="${day(0)}" value="${day(0)}"`)}${field("time","Time","time")}</div>
  <label class="f"><span>Description</span><textarea id="desc" placeholder="Color, brand, marks, where you saw it"></textarea></label>
  ${field("phone","Contact number (optional)","tel",'autocomplete="tel"')}
  <label class="f"><span>Photo (optional)</span><input id="img" type="file" accept="image/*"><img class="pv" id="pv" alt="Selected photo preview"></label>
  <button class="btn">Submit report</button></form>`);
}
function viewProfile(){
  const u=user(),ini=(u.first||u.email)[0].toUpperCase();
  return shell("Profile","profile",`<form class="form" id="fm" novalidate><div class="pf"><div class="av" id="pav">${u.photo?`<img src="${u.photo}" alt="">`:ini}</div><label class="btn ghost sm" style="cursor:pointer">Change photo<input id="img" type="file" accept="image/*" hidden></label></div>
  <div class="row2">${field("first","First name","text",`value="${esc(u.first)}"`)}${field("last","Last name","text",`value="${esc(u.last)}"`)}</div>
  ${field("email","Email","email",`value="${esc(u.email)}" readonly`)}${field("phone","Phone","tel",`value="${esc(u.phone||"")}"`)}
  <label class="f"><span>Gender</span><select id="gender">${["","Female","Male","Prefer not to say"].map(g=>`<option ${u.gender===g?"selected":""} value="${g}">${g||"Select"}</option>`).join("")}</select></label>
  <button class="btn">Save changes</button></form>`);
}

function shrink(file,max=640){return new Promise((res,rej)=>{const r=new FileReader();r.onerror=rej;r.onload=()=>{const i=new Image();i.onerror=rej;i.onload=()=>{const k=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement("canvas");c.width=i.width*k;c.height=i.height*k;c.getContext("2d").drawImage(i,0,0,c.width,c.height);res(c.toDataURL("image/jpeg",.72))};i.src=r.result};r.readAsDataURL(file)})}

const bind={
 shellEvents(){
  const sb=$("#sb"),sc=$("#scrim");
  $("#mb").onclick=()=>{sb.classList.add("open");sc.classList.add("open")};
  sc.onclick=()=>{sb.classList.remove("open");sc.classList.remove("open")};
  $("#out").onclick=()=>{me=null;store.set("lf_session",null)};
 },
 login(){$("#fm").onsubmit=async e=>{e.preventDefault();
  const em=$("#email").value.trim().toLowerCase(),pw=$("#pw").value;
  const a=setErr("email",okEmail(em)?"":"Enter a valid email address."),b=setErr("pw",pw?"":"Enter your password.");
  if(!a||!b)return;
  const u=users.find(x=>x.email===em);
  if(!u||u.hash!==await sha(pw))return setErr("pw","Email or password is incorrect.");
  me=em;store.set("lf_session",me);toast("Logged in.");location.hash="#dashboard"}},
 signup(){$("#fm").onsubmit=async e=>{e.preventDefault();
  const first=$("#first").value.trim(),last=$("#last").value.trim(),em=$("#email").value.trim().toLowerCase(),pw=$("#pw").value;
  const ok=[setErr("first",first?"":"Enter your first name."),setErr("email",!okEmail(em)?"Enter a valid email address.":users.some(u=>u.email===em)?"This email is already registered. Log in instead.":""),setErr("pw",pw.length>=6?"":"Use at least 6 characters.")];
  if(ok.includes(false))return;
  users.push({email:em,first,last,hash:await sha(pw),phone:"",gender:"",photo:""});store.set("lf_users",users);
  me=em;store.set("lf_session",me);toast("Account created.");location.hash="#dashboard"}},
 dashboard(){bind.shellEvents();
  $("#cf").value=ui.cat;$("#q").value=ui.q;
  document.querySelectorAll(".tabs button").forEach(b=>b.onclick=()=>{ui.tab=b.dataset.t;renderList()});
  $("#q").oninput=e=>{ui.q=e.target.value.trim();renderList()};
  $("#cf").onchange=e=>{ui.cat=e.target.value;renderList()};
  $("#list").onclick=e=>{const c=e.target.closest(".card");c&&openItem(c.dataset.id)};
  renderList()},
 reportForm(){bind.shellEvents();let img="";
  $("#img").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{img=await shrink(f);$("#pv").src=img;$("#pv").style.display="block"}catch(x){toast("That image couldn’t be read.")}};
  $("#fm").onsubmit=e=>{e.preventDefault();
   const name=$("#name").value.trim(),cat=$("#cat").value,date=$("#date").value,time=$("#time").value;
   const ok=[setErr("name",name?"":"Enter the item name."),setErr("cat",cat?"":"Choose a category."),setErr("date",date?"":"Pick a date."),setErr("time",time?"":"Pick a time.")];
   if(ok.includes(false))return;
   const u=user(),type=document.querySelector("input[name=type]:checked").value;
   items.unshift({id:"i"+Date.now(),type,status:"open",name,cat,date,time,desc:$("#desc").value.trim(),owner:u.email,ownerName:(u.first+" "+u.last).trim(),phone:$("#phone").value.trim(),image:img});
   store.set("lf_items",items);ui.tab=type;toast("Report submitted.");location.hash="#dashboard"}},
 profile(){bind.shellEvents();
  $("#img").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const p=await shrink(f,240);user().photo=p;store.set("lf_users",users);$("#pav").innerHTML=`<img src="${p}" alt="">`;toast("Photo updated.")}catch(x){toast("That image couldn’t be read.")}};
  $("#fm").onsubmit=e=>{e.preventDefault();const u=user(),first=$("#first").value.trim();
   if(!setErr("first",first?"":"Enter your first name."))return;
   Object.assign(u,{first,last:$("#last").value.trim(),phone:$("#phone").value.trim(),gender:$("#gender").value});store.set("lf_users",users);toast("Profile saved.")}}
};
bind["report-lost"]=bind["report-found"]=bind.reportForm;
route();
