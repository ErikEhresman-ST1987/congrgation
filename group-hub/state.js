"use strict";
const GH=(()=>{
 const KEY="congrgation-group-hub-v1",APP="group-hub",THEMES=["teal","light","dark","green","blue","orange"],LISTS=["families","brothers1","brothers2","days","locations","hospitalityTypes","eventStatuses","reservationStatuses"];
 const clone=x=>JSON.parse(JSON.stringify(x)), day=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-"), month=d=>day(d).slice(0,7);
 const dates=s=>s===""||typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(Date.parse(s+"T00:00:00Z"))&&new Date(s+"T00:00:00Z").toISOString().slice(0,10)===s;
 const months=s=>typeof s==="string"&&/^\d{4}-(0[1-9]|1[0-2])$/.test(s);
 const times=s=>s===""||typeof s==="string"&&/^([01]\d|2[0-3]):[0-5]\d$/.test(s);
 const str=(v,n=160)=>typeof v==="string"&&v.length<=n;
 const obj=x=>x&&typeof x==="object"&&!Array.isArray(x);
 const defaults=()=>({app:APP,schemaVersion:2,shared:{group:"",lists:{families:[],brothers1:[],brothers2:[],days:["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],locations:[],hospitalityTypes:["Undecided","Home","Restaurant"],eventStatuses:["Planning","Confirmed","Complete","Cancelled"],reservationStatuses:["Not Started","Reserved","Confirmed","Cancelled"]},shepherding:[],hospitality:[],cleaning:[],events:[]},prefs:{theme:"teal",hideDone:true},lastReceived:""});
 const fields=(r,keys,n=160)=>keys.every(k=>str(r[k],n));
 const common=r=>obj(r)&&str(r.id,100)&&r.id.length>0&&dates(r.date)&&times(r.time)&&typeof r.done==="boolean"&&dates(r.completed)&&r.done===Boolean(r.completed);
 const call=r=>common(r)&&months(r.month)&&["Primary","Additional"].includes(r.kind)&&fields(r,["family","brother1","brother2","location","day"])&&["Planned","Scheduled"].includes(r.status)&&(!r.done||!!r.date);
 const hosp=r=>common(r)&&fields(r,["guest","coordinator","host","restaurant","organizer","reservationStatus","status","type"])&&str(r.notes,2000)&&str(r.restaurantNotes,2000)&&times(r.reservationTime)&&Number.isInteger(r.attending)&&r.attending>=0&&r.attending<=999&&["Undecided","Home","Restaurant"].includes(r.mode)&&Array.isArray(r.slots)&&r.slots.length===10&&r.slots.every(s=>obj(s)&&fields(s,["category","item","person"])&&str(s.notes,500)&&typeof s.confirmed==="boolean")&&(!r.done||!!r.date);
 const clean=r=>common(r)&&r.date&&dates(r.weekStart)&&dates(r.weekEnd)&&(!r.weekStart||!r.weekEnd||r.weekStart<=r.weekEnd)&&fields(r,["meeting","timing"])&&str(r.notes,2000)&&["After-Meeting Clean","Deep Clean"].includes(r.kind);
 const event=r=>common(r)&&!!r.date&&str(r.title)&&r.title.trim()&&str(r.coordinator)&&str(r.notes,2000)&&Array.isArray(r.items)&&r.items.length<=100&&r.items.every(i=>obj(i)&&str(i.task,300)&&i.task.trim()&&str(i.quantity)&&str(i.family)&&str(i.notes,500)&&typeof i.confirmed==="boolean");
 function migrate(s){if(s?.schemaVersion===1&&obj(s.shared)){if(Object.hasOwn(s.shared,"events"))throw Error("Unexpected legacy event data.");return {...s,schemaVersion:2,shared:{...s.shared,events:[]}}}return s}
 function validate(s){
  s=migrate(s);
  if(!obj(s)||s.app!==APP||s.schemaVersion!==2||!obj(s.shared)||!obj(s.prefs)||!THEMES.includes(s.prefs.theme)||typeof s.prefs.hideDone!=="boolean"||!str(s.lastReceived,40))throw Error("Unsupported or invalid Group Hub data.");
  let a=s.shared;if(!str(a.group,80)||!obj(a.lists)||!LISTS.every(k=>Array.isArray(a.lists[k])&&a.lists[k].length<=100&&a.lists[k].every(v=>str(v)&&v.trim())&&new Set(a.lists[k]).size===a.lists[k].length))throw Error("Invalid group or dropdown lists.");
  let ids=new Set(),slots=new Set();
  for(let [k,test] of [["shepherding",call],["hospitality",hosp],["cleaning",clean],["events",event]]){if(!Array.isArray(a[k])||a[k].length>5000)throw Error("Invalid records.");for(let r of a[k]){if(!test(r)||ids.has(r.id))throw Error("Invalid or duplicate "+k+" record.");ids.add(r.id);if(k==="shepherding"){let key=r.month+":"+r.kind;if(slots.has(key))throw Error("Duplicate monthly call.");slots.add(key)}}}
  return s;
 }
 function open(storage){
  let state=defaults(),blocked=false,error="";
  try{let v=storage.getItem(KEY);if(v!==null)state=validate(JSON.parse(v))}catch(e){blocked=true;error="Saved information could not be opened. It has not been erased. Restore a valid backup."}
  function put(next,recovery=false,allowBlocked=false){if(blocked&&!allowBlocked)throw Error(error);next=validate(next);try{if(recovery){let raw=storage.getItem(KEY);if(raw!==null)storage.setItem(KEY+"-recovery",raw)}storage.setItem(KEY,JSON.stringify(next))}catch(e){throw Error("Save failed. Existing information was not replaced.")}state=next;blocked=false;error="";return state}
  function change(fn){if(blocked)throw Error(error);let next=clone(state);fn(next);return put(next)}
  function replace(next){return put(clone(next),true,true)}
  function undo(){let raw=storage.getItem(KEY+"-recovery");if(!raw)throw Error("No previous copy is available.");return replace(validate(JSON.parse(raw)))}
  return {get state(){return state},get blocked(){return blocked},get error(){return error},change,replace,undo};
 }
 function rolling(now=new Date()){return Array.from({length:12},(_,i)=>month(new Date(now.getFullYear(),now.getMonth()+i,1,12)))}
 function newRecord(section,extra={}){let r={id:globalThis.crypto?.randomUUID?.()||Date.now()+"-"+Math.random(),date:"",time:"",done:false,completed:""};let fields=section==="shepherding"?{month:month(new Date()),kind:"Primary",family:"",brother1:"",brother2:"",location:"",day:"",status:"Planned"}:section==="hospitality"?{guest:"",coordinator:"",host:"",type:"Undecided",mode:"Undecided",status:"Planning",attending:0,notes:"",restaurant:"",organizer:"",reservationTime:"",reservationStatus:"Not Started",restaurantNotes:"",slots:Array.from({length:10},()=>({category:"",item:"",person:"",confirmed:false,notes:""}))}:section==="events"?{title:"",coordinator:"",notes:"",items:[]}:{kind:"After-Meeting Clean",weekStart:"",weekEnd:"",meeting:"",timing:"",notes:""};return Object.assign(r,fields,extra)}
 function upcoming(s,now=new Date()){
  const today=day(now),m=month(now),out=[];
  for(let k of ["shepherding","hospitality","cleaning","events"])for(let r of s.shared[k])if(k==="cleaning"?r.date>=today:k==="events"?r.date>=today&&!r.done:!r.done&&r.status!=="Cancelled"&&r.status!=="Complete"){if(r.date||k!=="shepherding"||r.month<=m)out.push({section:k,record:r,sort:r.date|| (k==="shepherding"?r.month+"-15":"9999"),overdue:!!r.date&&r.date<today})}
  if(!s.shared.shepherding.some(r=>r.month===m&&r.kind==="Primary"))out.push({section:"shepherding",record:{month:m,kind:"Primary"},sort:m+"-15",placeholder:true});
  return out.sort((a,b)=>a.sort.localeCompare(b.sort));
 }
 function changeFamily(s,oldName,newName){let list=s.shared.lists.families;newName=newName.trim();if(!str(newName)||!newName)throw Error("Enter a family name.");if(list.some(n=>n!==oldName&&n.toLowerCase()===newName.toLowerCase()))throw Error("That family is already listed.");if(oldName===null){list.push(newName);return}let i=list.indexOf(oldName);if(i<0)throw Error("Family not found.");list[i]=newName;for(let r of s.shared.shepherding)if(r.family===oldName)r.family=newName;for(let r of s.shared.hospitality){if(r.host===oldName)r.host=newName;for(let slot of r.slots)if(slot.person===oldName)slot.person=newName}for(let r of s.shared.events)for(let item of r.items)if(item.family===oldName)item.family=newName}
 return {changeFamily,KEY,APP,THEMES,LISTS,defaults,validate,open,day,month,dates,times,rolling,newRecord,upcoming,clone};
})();
if(typeof module!=="undefined")module.exports=GH;
