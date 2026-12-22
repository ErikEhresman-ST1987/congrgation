const assert=require("node:assert/strict"),S=require("../state.js"),X=require("../exchange.js");
const expected=["Territory Servant","Territory Servant Assistant","Accounts Servant","Literature Servant","AV Overseer","Congregation Cleaning Captain","Congregation Operating Committee"];
assert.deepEqual(S.sections.Assignments.types,["Special Talk","Memorial Talk",...expected,"Other"]);
let raw=null;const storage={getItem:()=>raw,setItem:(k,v)=>raw=v};const db=S.open(storage);
const base={id:"test",title:"Sample assignment",owner:"Example brother",date:"",notes:"",status:"Active",type:""};
for(const [i,type] of expected.entries()){
  const r={...base,id:"role-"+i,title:type,type};assert.equal(S.assignmentDateRequired(type),false);assert.equal(S.assignmentDefaultStatus(type,""),"Active");db.change("Assignments",r);assert.deepEqual(S.open(storage).state.records.Assignments.find(x=>x.id===r.id),r);assert.equal(S.validRecord("Assignments",{...r,date:"2026-02-30"}),false);
}
for(const type of ["Special Talk","Memorial Talk"]){const record={...base,id:type,type,status:"Upcoming"};assert.equal(S.validRecord("Assignments",record),false);db.change("Assignments",{...record,date:"2026-12-23"});assert.equal(S.assignmentDefaultStatus(type,"2026-12-23"),"Upcoming")}
db.change("Assignments",{...base,id:"other",type:"Other"});
assert.equal(S.assignmentDefaultStatus("Other",""),"Active");assert.equal(S.assignmentDefaultStatus("Other","2026-12-23"),"Upcoming");assert.throws(()=>db.change("Assignments",{...base,type:"Unrecognized"}));
assert.equal(S.forward(db.state,new Date(2026,11,22)).length,2);assert.equal(S.search(db.state,"territory servant").length,2);
for(const kind of ["backup","update"])assert.deepEqual(X.decode(X.packet(db.state,kind),kind),db.state);
console.log("B05 standing assignments, dates, status, reload, search and exchange passed.");
