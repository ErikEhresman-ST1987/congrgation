"use strict";
// Import only the NW Scheduler approval roster; manual DUTIES and all other sections stay untouched.
const BOENW=(()=>{
  const stateAPI=typeof module!=="undefined"&&module.exports?require("./state.js"):BOEState;
  const PREFIX="nw-duty:", clean=s=>s.trim().replace(/\s+/g," "), norm=s=>clean(s).normalize("NFKC").toLowerCase();
  const key=(d,p)=>JSON.stringify([norm(d),norm(p)]);
  const imported=r=>r.id.startsWith(PREFIX);
  const field=(s,max)=>typeof s==="string"&&clean(s).length>0&&clean(s).length<=max&&!/[\u0000-\u001f\u007f]/.test(s);
  function decode(x){
    if(!x||x.app!=="boe-hub"||x.formatVersion!==1||x.kind!=="nw-duties"||x.sourceReport!=="Duties Person List"||typeof x.createdAt!=="string"||!Number.isFinite(Date.parse(x.createdAt))||!Array.isArray(x.groups)||!x.groups.length||x.groups.length>100)throw Error("Choose a converted NW Scheduler Duties Person List JSON file.");
    if(x.reportDate!==null&&(typeof x.reportDate!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(x.reportDate)||!Number.isFinite(Date.parse(x.reportDate+"T00:00:00Z"))||new Date(x.reportDate+"T00:00:00Z").toISOString().slice(0,10)!==x.reportDate))throw Error("Invalid report date.");
    const labels=new Set(),pairs=new Set(),groups=[];
    for(const g of x.groups){
      if(!g||!field(g.duty,160)||!Array.isArray(g.people)||g.people.length>5000||labels.has(norm(g.duty)))throw Error("Invalid or duplicate duty column.");
      labels.add(norm(g.duty));const duty=clean(g.duty),people=[];
      for(const p of g.people){
        if(!field(p,120)||pairs.has(key(duty,p)))throw Error("Invalid or duplicate brother in a duty column.");
        pairs.add(key(duty,p));people.push(clean(p));
        if(pairs.size>5000)throw Error("Too many roster entries.");
      }
      groups.push({duty,people});
    }
    if(!pairs.size)throw Error("Empty roster: no existing duties will be removed.");
    return {reportDate:x.reportDate,createdAt:x.createdAt,groups,count:pairs.size};
  }
  function plan(state,packet,makeID=()=>globalThis.crypto?.randomUUID?.()||Date.now()+"-"+Math.random().toString(36).slice(2)){
    if(!stateAPI.validate(state))throw Error("Existing records are invalid. Restore a valid backup first.");
    const roster=decode(packet),next=JSON.parse(JSON.stringify(state)),existing=next.records.Responsibilities;
    const manual=existing.filter(r=>!imported(r)),old=existing.filter(imported),manualPairs=new Set(manual.map(r=>key(r.title,r.owner))),oldPairs=new Map();
    for(const r of old){const k=key(r.title,r.owner);if(!oldPairs.has(k))oldPairs.set(k,r)}
    const ids=new Set(stateAPI.names.flatMap(n=>next.records[n].map(r=>r.id))),retained=new Set(),added=[],stats={added:0,kept:0,manualMatches:0,removed:0,manualPreserved:manual.length};
    for(const g of roster.groups)for(const person of g.people){
      const k=key(g.duty,person);
      if(manualPairs.has(k)){stats.manualMatches++;continue}
      if(oldPairs.has(k)){retained.add(oldPairs.get(k).id);stats.kept++;continue}
      const id=PREFIX+makeID();if(ids.has(id))throw Error("Could not allocate a unique record ID; try again.");ids.add(id);
      added.push({id,title:g.duty,owner:person,date:"",notes:"",status:"Active",type:""});stats.added++;
    }
    stats.removed=old.length-retained.size;
    next.records.Responsibilities=existing.filter(r=>!imported(r)||retained.has(r.id)).concat(added);
    if(!stateAPI.validate(next))throw Error("Import would create invalid records; nothing changed.");
    return {next,roster,stats,changed:stats.added>0||stats.removed>0};
  }
  return {decode,plan,imported,norm};
})();
if(typeof module!=="undefined")module.exports=BOENW;
