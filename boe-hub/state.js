"use strict";
// Single owner of durable organizational records. No data leaves the device.
const BOEState=(()=>{
  const legacyStandingTypes=["Territory Servant","Territory Servant Assistant","Accounts Servant","Literature Servant","AV Overseer","Congregation Cleaning Captain","Congregation Operating Committee"];
  const STANDING="Standing Congregation Assignment", legacyTalkTypes=["Special Talk","Memorial Talk"];
  const assignmentCategory=t=>t===STANDING||legacyStandingTypes.includes(t)?STANDING:"Other";
  const assignmentTypeValid=t=>[STANDING,"Other",...legacyStandingTypes,...legacyTalkTypes].includes(t);
  const assignmentDefaultStatus=()=>"Active";
  const KEY="congrgation-boe-hub-v1", sections={
    Current:{date:"Follow-up date",owner:"Responsible brother",statuses:["Open","Completed"]},
    Decisions:{date:"Decision / follow-up date",owner:"Responsible brother",statuses:["Pending","Follow-through","Completed"]},
    Responsibilities:{date:"Review date (optional)",owner:"Assigned brother",statuses:["Active","Completed"]},
    Assignments:{date:"Date assigned (optional)",owner:"Assigned brother",statuses:["Upcoming","Active","Completed"],types:[STANDING,"Other"]}
  };
  const names=Object.keys(sections);
  const empty=()=>({app:"boe-hub",schemaVersion:1,records:Object.fromEntries(names.map(n=>[n,[]]))});
  const dateValid=s=>{if(s==="")return true;if(typeof s!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+"T00:00:00Z");return Number.isFinite(+d)&&d.toISOString().slice(0,10)===s};
  const plain=(s,max)=>typeof s==="string"&&s.length<=max;
  function validRecord(n,r){
    const c=sections[n];return !!(r&&typeof r==="object"&&plain(r.id,100)&&r.id&&plain(r.title,160)&&r.title.trim()&&plain(r.owner,120)&&(!(n==="Responsibilities"||n==="Assignments")||r.owner.trim())&&plain(r.date,10)&&dateValid(r.date)&&plain(r.notes,4000)&&c.statuses.includes(r.status)&& (c.types?assignmentTypeValid(r.type):r.type==="")&&(n==="Assignments"?(r.showInCurrent===undefined||typeof r.showInCurrent==="boolean"):r.showInCurrent===undefined));
  }
  function validate(s){
    if(!s||s.app!=="boe-hub"||s.schemaVersion!==1||!s.records||Object.keys(s.records).length!==names.length)return false;
    const ids=new Set();
    return names.every(n=>Array.isArray(s.records[n])&&s.records[n].every(r=>{if(!validRecord(n,r)||ids.has(r.id))return false;ids.add(r.id);return true}));
  }
  function open(storage){
    let state=empty(),blocked=false,error="";
    try{const raw=storage.getItem(KEY);if(raw!==null){const parsed=JSON.parse(raw);if(!validate(parsed))throw Error("Invalid or unsupported stored records");state=parsed}}
    catch(e){blocked=true;error="Stored records could not be opened. Editing is blocked; existing data has not been changed."}
    function change(n,record,remove=false){
      if(blocked)throw Error(error);
      if(!names.includes(n)||!record||!record.id)throw Error("Invalid record");
      const next=JSON.parse(JSON.stringify(state)),list=next.records[n],i=list.findIndex(r=>r.id===record.id);
      if(remove){if(i<0)throw Error("Record not found");list.splice(i,1)}
      else {if(!validRecord(n,record))throw Error("Check the required fields and date.");if(i<0)list.push(record);else list[i]=record}
      if(!validate(next))throw Error("Record validation failed.");
      try{storage.setItem(KEY,JSON.stringify(next))}catch(e){throw Error("Save failed. Your previous records are unchanged.")}
      state=next;
    }
    function replace(next){
      if(!validate(next))throw Error("Invalid or unsupported BOE Hub records.");
      const candidate=JSON.parse(JSON.stringify(next));
      let recoveryKey=null,priorRecovery=null,recoveryWritten=false;
      try{
        const raw=storage.getItem(KEY);
        if(raw!==null){
          // Keep a valid previous copy; preserve unreadable data separately.
          let valid=false;try{valid=validate(JSON.parse(raw))}catch(e){}
          recoveryKey=KEY+(valid?"-recovery":"-invalid");
          priorRecovery=storage.getItem(recoveryKey);
          storage.setItem(recoveryKey,raw);recoveryWritten=true;
        }
        storage.setItem(KEY,JSON.stringify(candidate));
      }catch(e){
        // If the live write failed, restore the recovery slot as well when possible.
        if(recoveryWritten)try{if(priorRecovery===null)storage.removeItem(recoveryKey);else storage.setItem(recoveryKey,priorRecovery)}catch(rollbackError){}
        throw Error("Restore failed. Existing records were not replaced. Save a backup and check available device storage.");
      }
      state=candidate;blocked=false;error="";
    }
    function previous(){
      try{const raw=storage.getItem(KEY+"-recovery");if(raw===null)return null;const parsed=JSON.parse(raw);return validate(parsed)?parsed:null}catch(e){return null}
    }
    function undo(){const prior=previous();if(!prior)throw Error("No valid previous copy is available.");replace(prior)}
    return {get state(){return state},get blocked(){return blocked},get error(){return error},change,replace,previous,undo};
  }
  function search(state,query){
    const words=query.trim().toLowerCase().split(/\s+/).filter(Boolean);if(!words.length)return [];
    return names.flatMap(n=>state.records[n].filter(r=>words.every(w=>[n==="Responsibilities"?"Responsibilities Duties Duty":n,r.title,r.owner,r.date,r.notes,r.status,r.type].join(" ").toLowerCase().includes(w))).map(r=>({section:n,record:r})));
  }
  function today(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")}
  function forward(state,now=new Date()){
    const end=new Date(now);end.setDate(end.getDate()+14);
    return names.filter(n=>n!=="Assignments").flatMap(n=>state.records[n].filter(r=>r.status!=="Completed"&&r.date&&r.date<=today(end)).map(r=>({section:n,record:r}))).sort((a,b)=>a.record.date.localeCompare(b.record.date));
  }
  function trackedAssignments(state){
    return state.records.Assignments.filter(r=>r.showInCurrent===true&&r.status!=="Completed");
  }
  return {KEY,names,sections,trackedAssignments,assignmentCategory,assignmentDefaultStatus,empty,validate,validRecord,open,search,today,forward};
})();
if(typeof module!=="undefined")module.exports=BOEState;
