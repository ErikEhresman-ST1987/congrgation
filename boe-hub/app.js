"use strict";
const VERSION="B02.1",tabs=[...BOEState.names,"Search","Data"],panel=document.getElementById("panel"),nav=document.getElementById("nav"),status=document.getElementById("status");
let store;try{store=BOEState.open(localStorage)}catch(e){store=BOEState.open({getItem(){throw e}})}
let active="Current",reg,hideCompleted=true,query="";
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n}
function button(label,fn,cls){const b=el("button",label,cls);b.type="button";b.onclick=fn;return b}
function notice(msg){status.textContent=msg}
function sectionLabel(t){return t==="Responsibilities"?"Duties":t}
function navigate(t){active=t;notice(store.error);render();window.scrollTo(0,0)}
for(const t of tabs){const b=button(sectionLabel(t),()=>navigate(t));b.dataset.tab=t;nav.append(b)}
function dateText(s){if(!s)return "";const [y,m,d]=s.split("-");return new Date(+y,+m-1,+d).toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"})}
function recordCard(n,r,showSection=false){
  const a=el("article");a.append(el("h3",r.title));if(showSection)a.append(el("p",sectionLabel(n),"meta"));
  a.append(el("p",[r.type,r.owner,r.date?dateText(r.date):"",r.status].filter(Boolean).join(" · "),"meta"));
  if(r.notes)a.append(el("p",r.notes));
  const actions=el("div",undefined,"actions");
  const edit=button("Edit",()=>editor(n,r)),complete=button(r.status==="Completed"?"Reopen":"Complete",()=>{try{store.change(n,{...r,status:r.status==="Completed"?BOEState.sections[n].statuses[0]:"Completed"});render();notice("Saved.")}catch(e){notice(e.message)}});
  const del=button("Delete",()=>{if(confirm("Delete this record? This cannot be undone.")){try{store.change(n,r,true);render();notice("Deleted.")}catch(e){notice(e.message)}}},"danger");
  for(const b of [edit,complete,del])b.disabled=store.blocked;
  actions.append(edit,complete,del);a.append(actions);return a;
}
function editor(n,r){
  if(store.blocked)return;const c=BOEState.sections[n];panel.replaceChildren(el("h2",(r?"Edit ":"Add ")+({Current:"current item",Decisions:"decision",Responsibilities:"duty",Assignments:"assignment"}[n])));
  const form=el("form"),fields={};
  function field(key,label,type,required,max,options){
    const l=el("label",label);let i=el(options?"select":type==="textarea"?"textarea":"input");
    if(options){for(const v of options){const o=el("option",v);o.value=v;i.append(o)}}else if(type!=="textarea")i.type=type;
    if(max)i.maxLength=max;if(type==="textarea")i.rows=4;i.required=required;i.value=r?.[key]??(options?options[0]:"");l.append(i);form.append(l);fields[key]=i;
  }
  field("title",n==="Responsibilities"?"Duty":n==="Assignments"?"Assignment":"Title","text",true,160);
  if(c.types)field("type","Assignment type","text",true,0,c.types);
  field("owner",c.owner,"text",n==="Responsibilities"||n==="Assignments",120);
  field("date",c.date,"date",n==="Assignments");field("status","Status","text",true,0,c.statuses);field("notes","Non-confidential notes","textarea",false,4000);
  const controls=el("div",undefined,"actions"),save=el("button","Save","primary");save.type="submit";controls.append(save,button("Cancel",render));form.append(controls);
  form.onsubmit=e=>{e.preventDefault();const values=Object.fromEntries(Object.entries(fields).map(([k,i])=>[k,i.value.trim()]));
    try{store.change(n,{id:r?.id??(globalThis.crypto?.randomUUID?.()||Date.now()+"-"+Math.random().toString(36).slice(2)),type:"",...values});active=n;render();notice("Saved.")}
    catch(err){notice(err.message);form.prepend(el("p",err.message,"warn"))}};
  panel.append(form);window.scrollTo(0,0);
}
function render(){
  for(const b of nav.children){const selected=b.dataset.tab===active;b.classList.toggle("active",selected);b.setAttribute("aria-pressed",String(selected))}
  panel.replaceChildren(el("h2",sectionLabel(active)));
  if(store.blocked)panel.append(el("p",store.error,"warn"));
  if(BOEState.names.includes(active)){
    if(active==="Current"){
      panel.append(el("h3","Forward Look"),el("p","Overdue and due within the next 14 days.","meta"));
      const upcoming=BOEState.forward(store.state);
      if(!upcoming.length)panel.append(el("p","Nothing due in this period."));
      for(const {section,record:r} of upcoming){const row=button([r.date<BOEState.today()?"Overdue":dateText(r.date),r.title,sectionLabel(section)].join(" · "),()=>editor(section,r),"forward");row.disabled=store.blocked;panel.append(row)}
      panel.append(el("h3","Tracking"));
    }
    const add=button("+ Add "+({Current:"Item",Decisions:"Decision",Responsibilities:"Duty",Assignments:"Assignment"}[active]),()=>editor(active),"primary");add.disabled=store.blocked;panel.append(add);
    const label=el("label",undefined,"toggle"),check=el("input");check.type="checkbox";check.checked=hideCompleted;check.onchange=()=>{hideCompleted=check.checked;render()};label.append(check,document.createTextNode(" Hide completed"));panel.append(label);
    const records=store.state.records[active].filter(r=>!hideCompleted||r.status!=="Completed").slice().sort((a,b)=>(a.status==="Completed")-(b.status==="Completed")||(a.date||"9999").localeCompare(b.date||"9999")||a.title.localeCompare(b.title));
    if(!records.length)panel.append(el("p","No records to display."));
    for(const r of records)panel.append(recordCard(active,r));
  }else if(active==="Search"){
    const l=el("label","Search all four sections"),input=el("input");input.type="search";input.placeholder="Name, topic, date or assignment";input.value=query;l.append(input);panel.append(l);
    const results=el("div");panel.append(results);
    const update=()=>{query=input.value;results.replaceChildren();const matches=BOEState.search(store.state,query);results.append(el("p",query.trim()?matches.length+" matching records":"Enter a search term."));for(const m of matches)results.append(recordCard(m.section,m.record,true))};input.oninput=update;update();
  }else{
    panel.append(el("p","Loaded version: "+VERSION),el("p","Records are stored only on this device. Do not enter confidential information. Backup and email update exchange are planned for B03; use test records until backup is available."));
    panel.append(button("Check for Updates",async()=>{try{if(!reg)throw Error("Offline service not ready");await reg.update();const response=await fetch("version.json?check="+Date.now(),{cache:"no-store"});if(!response.ok)throw Error("Version check failed");const v=await response.json();notice(v.version===VERSION?"Current version: "+VERSION:"Update found; reopen the app after activation.")}catch(e){notice(e.message)}}));
  }
}
render();notice(store.error);
if("serviceWorker" in navigator){let controlled=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener("controllerchange",()=>{if(controlled)location.reload();controlled=true});navigator.serviceWorker.register("./service-worker.js",{updateViaCache:"none"}).then(r=>reg=r).catch(e=>notice(e.message))}
