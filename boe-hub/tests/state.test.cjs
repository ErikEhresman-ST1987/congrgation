const assert=require("node:assert/strict"),S=require("../state.js");
let raw=null,fail=false;
const storage={getItem:k=>raw,setItem(k,v){assert.equal(k,S.KEY);if(fail)throw Error("quota");raw=v}};
let db=S.open(storage);
assert.equal(db.blocked,false);
for(const [i,n] of S.names.entries()){
  const r={id:String(i),title:"Example "+n,owner:"Test Brother",date:"2026-12-20",notes:"test only",status:S.sections[n].statuses[0],type:n==="Assignments"?"Special Talk":""};
  db.change(n,r);assert.equal(S.open(storage).state.records[n][0].title,r.title);
  db.change(n,{...r,title:"Edited "+n});assert.equal(S.open(storage).state.records[n][0].title,"Edited "+n);
}
assert.equal(S.search(db.state,"test brother").length,4);
assert.equal(S.search(db.state,"special talk").length,1);
assert.equal(S.forward(db.state,new Date(2026,11,19)).length,4);
const original=raw;assert.throws(()=>db.change("Assignments",{...db.state.records.Assignments[0],date:"2026-02-30"}));assert.equal(raw,original);
assert.throws(()=>db.change("Responsibilities",{...db.state.records.Responsibilities[0],owner:""}));assert.equal(raw,original);
fail=true;assert.throws(()=>db.change("Current",db.state.records.Current[0],true));assert.equal(raw,original);assert.equal(db.state.records.Current.length,1);fail=false;
for(const n of S.names){db.change(n,{...db.state.records[n][0],status:"Completed"});assert.equal(S.open(storage).state.records[n][0].status,"Completed")}
assert.equal(S.forward(db.state,new Date(2026,11,19)).length,0);
for(const n of S.names){db.change(n,db.state.records[n][0],true);assert.equal(S.open(storage).state.records[n].length,0)}
for(const bad of ["{broken",JSON.stringify({...S.empty(),schemaVersion:2}),JSON.stringify({...S.empty(),records:{Current:[]}})]){
  raw=bad;db=S.open(storage);assert.equal(db.blocked,true);assert.throws(()=>db.change("Current",{id:"1"}));assert.equal(raw,bad)
}
console.log("State tests passed: four-section CRUD, reload, search, forward look, invalid date/owner, write failure, malformed/unsupported storage.");
