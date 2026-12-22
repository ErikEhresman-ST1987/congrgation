const assert=require("node:assert/strict"),S=require("../state.js"),X=require("../exchange.js");
const standing="Standing Congregation Assignment", legacy=["Territory Servant","Territory Servant Assistant","Accounts Servant","Literature Servant","AV Overseer","Congregation Cleaning Captain","Congregation Operating Committee","Special Talk","Memorial Talk"];
assert.deepEqual(S.sections.Assignments.types,[standing,"Other"]);
const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)},db=S.open(storage);
const base={id:"test",title:"Sample assignment",owner:"Example brother",date:"",notes:"",status:"Active",type:standing};
for(const [i,type] of legacy.entries()){
  const r={...base,id:"legacy-"+i,title:type,type,date:i>=7?"2026-12-23":"",status:i>=7?"Upcoming":"Active"};db.change("Assignments",r);
  assert.equal(S.assignmentCategory(type),i>=7?"Other":standing);
  assert.deepEqual(S.open(storage).state.records.Assignments.find(x=>x.id===r.id),r);
}
for(const [i,type] of [standing,"Other"].entries()){
  const r={...base,id:"new-"+i,title:i?"Memorial speaker":"Territory servant",type};db.change("Assignments",r);
  assert.equal(S.validRecord("Assignments",{...r,date:"2026-02-30"}),false);
  assert.equal(S.validRecord("Assignments",{...r,title:""}),false);
  assert.equal(S.assignmentDefaultStatus(type,""),"Active");
}
assert.equal(S.assignmentDefaultStatus(standing,"2026-12-23"),"Active");
assert.equal(S.assignmentDefaultStatus("Other","2026-12-23"),"Active");
assert.throws(()=>db.change("Assignments",{...base,type:"Unrecognized"}));
assert.equal(S.forward(db.state,new Date(2026,11,22)).length,0);
assert.equal(S.search(db.state,"territory servant").length,3);
assert.equal(S.trackedAssignments(db.state).length,0);
const tracked={...db.state.records.Assignments.find(r=>r.id==="new-1"),date:"2026-12-22",showInCurrent:true};
db.change("Assignments",tracked);assert.deepEqual(S.trackedAssignments(db.state),[tracked]);
assert.deepEqual(S.trackedAssignments(S.open(storage).state),[tracked]);
assert.equal(S.forward(db.state,new Date(2026,11,22)).length,0);
assert.equal(S.validRecord("Assignments",{...tracked,showInCurrent:"true"}),false);
db.change("Assignments",{...tracked,status:"Completed"});assert.equal(S.trackedAssignments(db.state).length,0);
db.change("Assignments",{...tracked,status:"Active"});assert.equal(S.trackedAssignments(db.state).length,1);
db.change("Assignments",{...tracked,showInCurrent:false});assert.equal(S.trackedAssignments(db.state).length,0);
db.change("Assignments",{...tracked,date:""});assert.equal(S.trackedAssignments(db.state).length,1);
for(const kind of ["backup","update"])assert.deepEqual(X.decode(X.packet(db.state,kind),kind),db.state);
console.log("B07 assigned date, explicit Current tracking, legacy records, completion/reopen, reload, search and exchange passed.");
