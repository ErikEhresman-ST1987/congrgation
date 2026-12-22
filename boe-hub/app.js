"use strict";
const VERSION="B05",tabs=[...BOEState.names,"Search","Data"],panel=document.getElementById("panel"),nav=document.getElementById("nav"),status=document.getElementById("status");
let store;try{store=BOEState.open(localStorage)}catch(e){store=BOEState.open({getItem(){throw e}})}
let active="Current",reg,hideCompleted=true,query="";
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n}
function button(label,fn,cls){const b=el("button",label,cls);b.type="button";b.onclick=fn;return b}
function notice(msg){const local=document.getElementById("data-status");if(local){local.textContent=msg;status.textContent=""}else status.textContent=msg}
function sectionLabel(t){return t==="Responsibilities"?"Duties":t}
function navigate(t){active=t;notice(store.error);render();window.scrollTo(0,0)}
for(const t of tabs){const b=button(sectionLabel(t),()=>navigate(t));b.dataset.tab=t;nav.append(b)}
function dateText(s){if(!s)return "";const [y,m,d]=s.split("-");return new Date(+y,+m-1,+d).toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"})}
function recordCard(n,r,showSection=false){
  const a=el("article");a.append(el("h3",r.title));if(showSection)a.append(el("p",sectionLabel(n),"meta"));
  a.append(el("p",[r.type,r.owner,r.date?dateText(r.date):"",r.status].filter(Boolean).join(" · "),"meta"));
  if(n==="Responsibilities"&&BOENW.imported(r))a.append(el("p","NW Scheduler","meta"));
  if(r.notes)a.append(el("p",r.notes));
  const actions=el("div",undefined,"actions");
  const edit=button("Edit",()=>editor(n,r)),complete=button(r.status==="Completed"?"Reopen":"Complete",()=>{try{store.change(n,{...r,status:r.status==="Completed"?(n==="Assignments"?BOEState.assignmentDefaultStatus(r.type,r.date):BOEState.sections[n].statuses[0]):"Completed"});render();notice("Saved.")}catch(e){notice(e.message)}});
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
  if(c.types)field("type","Assignment type","text",true,0,c.types);
  field("title",n==="Responsibilities"?"Duty":n==="Assignments"?"Assignment":"Title","text",true,160);
  field("owner",c.owner,"text",n==="Responsibilities"||n==="Assignments",120);
  field("date",c.date,"date",n==="Assignments");field("status","Status","text",true,0,c.statuses);field("notes","Non-confidential notes","textarea",false,4000);
  if(n==="Assignments"){
    let priorType=fields.type.value;
    function syncAssignment(reselect=false){
      const type=fields.type.value,required=BOEState.assignmentDateRequired(type);
      fields.date.required=required;
      fields.date.parentNode.firstChild.nodeValue=required?"Assignment date":BOEState.standingTypes.includes(type)?"Review date (optional)":"Assignment / review date (optional)";
      if(reselect){
        const wasDefault=BOEState.standingTypes.includes(priorType)&&fields.title.value===priorType;
        if(!r&&(!fields.title.value.trim()||wasDefault))fields.title.value=BOEState.standingTypes.includes(type)?type:"";
        if(fields.status.value!=="Completed")fields.status.value=BOEState.assignmentDefaultStatus(type,fields.date.value);
        priorType=type;
      }
    }
    fields.type.onchange=()=>syncAssignment(true);
    fields.date.onchange=()=>{if(!r&&fields.type.value==="Other"&&fields.status.value!=="Completed")fields.status.value=BOEState.assignmentDefaultStatus(fields.type.value,fields.date.value)};
    syncAssignment();
  }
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
    if(active==="Responsibilities"){const imp=button("Import NW Scheduler Duties",receiveNW,"exchange-wide");imp.disabled=store.blocked;const feedback=el("p",undefined,"exchange-feedback");feedback.id="data-status";feedback.setAttribute("role","status");feedback.setAttribute("aria-live","polite");panel.append(imp,feedback)}
    const label=el("label",undefined,"toggle"),check=el("input");check.type="checkbox";check.checked=hideCompleted;check.onchange=()=>{hideCompleted=check.checked;render()};label.append(check,document.createTextNode(" Hide completed"));panel.append(label);
    const records=store.state.records[active].filter(r=>!hideCompleted||r.status!=="Completed").slice().sort((a,b)=>(a.status==="Completed")-(b.status==="Completed")||(a.date||"9999").localeCompare(b.date||"9999")||a.title.localeCompare(b.title));
    if(!records.length)panel.append(el("p","No records to display."));
    if(active==="Responsibilities"){
      const groups=new Map();
      for(const r of records){const k=BOENW.norm(r.title);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r)}
      for(const group of groups.values()){
        if(group.length===1){panel.append(recordCard(active,group[0]));continue}
        const d=el("details",undefined,"duty-group");d.append(el("summary",group[0].title+" ("+group.length+")"));
        for(const r of group.slice().sort((a,b)=>a.owner.localeCompare(b.owner)))d.append(recordCard(active,r));panel.append(d);
      }
    }else for(const r of records)panel.append(recordCard(active,r));
  }else if(active==="Search"){
    const l=el("label","Search all four sections"),input=el("input");input.type="search";input.placeholder="Name, topic, date or assignment";input.value=query;l.append(input);panel.append(l);
    const results=el("div");panel.append(results);
    const update=()=>{query=input.value;results.replaceChildren();const matches=BOEState.search(store.state,query);results.append(el("p",query.trim()?matches.length+" matching records":"Enter a search term."));for(const m of matches)results.append(recordCard(m.section,m.record,true))};input.oninput=update;update();
  }else{
    panel.append(el("p","Loaded version: "+VERSION),el("p","Records are stored on this device. Use your approved Exchange email for sharing. Files are not encrypted; do not enter confidential information."));
    const feedback=el("p",undefined,"exchange-feedback");feedback.id="data-status";feedback.setAttribute("role","status");feedback.setAttribute("aria-live","polite");panel.append(feedback);
    const email=el("article");email.append(el("h3","Email updates"),el("p","Send a complete copy of organizational records. Receiving replaces all four sections; it does not merge them. Everyone should update to B05 or later before receiving files containing new assignment types."));
    const send=button("Send Update",()=>shareFile("update"),"primary exchange-wide");send.disabled=store.blocked;
    email.append(send,button("Receive Update",()=>receiveFile("update"),"exchange-wide"));
    const help=el("details");help.append(el("summary","How to send and receive"),el("p","Send: Tap Send Update, choose Mail or your approved email app, select recipients and send. If sharing is unavailable, the JSON file downloads; attach it from Files.\nReceive: Save the attachment to Files. Open BOE Hub, go to Data, tap Receive Update and select the update file. Review the record counts and confirm. The previous local copy is retained."));email.append(help);panel.append(email);
    const backup=el("article");backup.append(el("h3","Backup & recovery"),el("p","Keep an independent copy in Files or email it to yourself."));
    const saveBackup=button("Save / Email Backup",()=>shareFile("backup"),"primary exchange-wide"),downloadBackup=button("Download Backup",()=>shareFile("backup",true),"exchange-wide");saveBackup.disabled=downloadBackup.disabled=store.blocked;
    const undo=button("Restore Previous Copy",()=>{const prior=store.previous();if(!prior){notice("No valid previous copy exists.");return}if(confirm("Restore the previous local copy? This replaces current records.")){try{store.undo();render();notice("Previous copy restored.")}catch(e){notice(e.message)}}},"exchange-wide");undo.disabled=!store.previous();
    backup.append(saveBackup,downloadBackup,button("Restore Backup",()=>receiveFile("backup"),"exchange-wide"),undo);panel.append(backup);
    panel.append(button("Check for Updates",async()=>{try{if(!reg)throw Error("Offline service not ready");await reg.update();const response=await fetch("version.json?check="+Date.now(),{cache:"no-store"});if(!response.ok)throw Error("Version check failed");const v=await response.json();notice(v.version===VERSION?"Current version: "+VERSION:"Update found; reopen the app after activation.")}catch(e){notice(e.message)}}));
  }
}
async function shareFile(kind,download=false){
  try{if(store.blocked)throw Error(store.error);notice(await BOEExchange.send(store.state,kind,download))}catch(e){notice(e.message)}
}
function counts(state){return BOEState.names.map(n=>sectionLabel(n)+": "+state.records[n].length).join("\n")}
function receiveFile(kind){
  const file=el("input");file.type="file";file.accept=".json,application/json";file.hidden=true;document.body.append(file);
  file.oncancel=()=>file.remove();
  file.onchange=async()=>{
    try{
      const packet=await BOEExchange.read(file.files[0]),next=BOEExchange.decode(packet,kind);
      if(active!=="Data"){notice("Import cancelled. Return to Data to import.");return}
      if(!store.blocked&&JSON.stringify(next)===JSON.stringify(store.state)){notice("This file matches your current records. No changes needed.");return}
      const message=(kind==="update"?"Receive this update?":"Restore this backup?")+"\nCreated: "+new Date(packet.createdAt).toLocaleString()+"\n\nIncoming records:\n"+counts(next)+"\n\n"+(store.blocked?"Current records could not be read.":"Current records:\n"+counts(store.state))+"\n\nAll four sections will be replaced, not merged. A previous copy will be retained where available.";
      if(confirm(message)){store.replace(next);render();notice(kind==="update"?"Update received.":"Backup restored.")}
      else notice("Import cancelled. No records changed.");
    }catch(e){notice("Import failed: "+e.message)}finally{file.remove()}
  };file.click();
}
function receiveNW(){
  const file=el("input");file.type="file";file.accept=".json,application/json";file.hidden=true;document.body.append(file);
  file.oncancel=()=>file.remove();
  file.onchange=async()=>{
    try{
      const packet=await BOEExchange.read(file.files[0]);
      if(active!=="Responsibilities"||store.blocked){notice("Import cancelled. Return to Duties to import.");return}
      const {next,roster,stats,changed}=BOENW.plan(store.state,packet);
      const report=el("section");report.append(el("h2","Review NW Scheduler Import"),el("p","Report date: "+(roster.reportDate||"Not specified")),el("p",roster.count+" duty/person entries in the file."));
      for(const g of roster.groups)report.append(el("p",g.duty+": "+g.people.length,"meta"));
      report.append(el("p","New: "+stats.added+" · Already imported: "+stats.kept+" · Matched manual duties: "+stats.manualMatches+" · Previous NW entries to remove: "+stats.removed),
        el("p","All "+stats.manualPreserved+" manual duty records and all other sections will be preserved. Matching imported entries keep their current notes, dates and status. Old imported entries missing from the new report will be removed. A previous local copy is saved before any change."));
      const actions=el("div",undefined,"actions");
      const accept=button(changed?"Confirm Import":"Done",()=>{
        if(!changed){render();notice("Roster already current. No records changed.");return}
        try{if(store.blocked)throw Error(store.error);store.replace(next);render();notice("Duties imported. "+stats.added+" new, "+stats.removed+" removed.")}
        catch(e){notice(e.message);report.prepend(el("p",e.message,"warn"))}
      },"primary");
      actions.append(accept,button("Cancel",()=>{render();notice("Import cancelled. No records changed.")}));report.append(actions);
      panel.replaceChildren(report);window.scrollTo(0,0);
    }catch(e){notice("Import failed: "+e.message)}finally{file.remove()}
  };file.click();
}
render();notice(store.error);
if("serviceWorker" in navigator){let controlled=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener("controllerchange",()=>{if(controlled)location.reload();controlled=true});navigator.serviceWorker.register("./service-worker.js",{updateViaCache:"none"}).then(r=>reg=r).catch(e=>notice(e.message))}
