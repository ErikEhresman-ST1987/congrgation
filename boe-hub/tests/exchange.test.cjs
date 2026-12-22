const assert=require("node:assert/strict"),S=require("../state.js"),X=require("../exchange.js");
const memory=()=>{const data=new Map();return {data,failKey:null,getItem(k){return data.has(k)?data.get(k):null},removeItem(k){data.delete(k)},setItem(k,v){if(k===this.failKey)throw Error("quota");data.set(k,v)}}};
const old=S.empty();
for(const [i,n] of S.names.entries())old.records[n].push({id:"example-"+i,title:"Sample "+n,owner:"Example",date:"2026-12-23",notes:"Sample only",status:S.sections[n].statuses[0],type:n==="Assignments"?"Special Talk":""});
const store=memory();store.setItem(S.KEY,JSON.stringify(old));const db=S.open(store);
assert.equal(db.blocked,false);assert.deepEqual(db.state,old);
const updated=S.empty();updated.records.Current.push({...old.records.Current[0],title:"Updated example"});
for(const kind of ["backup","update"]){
 const packet=X.packet(old,kind,new Date("2026-12-22T10:00:00Z"));
 assert.deepEqual(X.decode(JSON.parse(JSON.stringify(packet)),kind),old);
 assert.throws(()=>X.decode(packet,kind==="update"?"backup":"update"));
 for(const invalid of [{...packet,app:"group-hub"},{...packet,formatVersion:2},{...packet,createdAt:"bad"},{...packet,data:{...old,schemaVersion:2}},{...packet,data:{...old,records:{...old.records,Current:[old.records.Current[0],old.records.Current[0]]}}}])assert.throws(()=>X.decode(invalid,kind));
 assert.deepEqual(db.state,old);assert.deepEqual(JSON.parse(store.getItem(S.KEY)),old);
}
const packet=X.packet(updated,"update");
db.replace(X.decode(packet,"update"));assert.deepEqual(db.state,updated);assert.deepEqual(S.open(store).state,updated);assert.deepEqual(db.previous(),old);
db.undo();assert.deepEqual(db.state,old);assert.deepEqual(S.open(store).state,old);assert.deepEqual(db.previous(),updated);
for(const key of [S.KEY+"-recovery",S.KEY]){
 store.failKey=key;const before=store.getItem(S.KEY),previous=store.getItem(S.KEY+"-recovery");assert.throws(()=>db.replace(updated));assert.equal(store.getItem(S.KEY),before);assert.equal(store.getItem(S.KEY+"-recovery"),previous);assert.deepEqual(db.state,old);store.failKey=null;
}
assert.throws(()=>db.replace({app:"group-hub"}));assert.deepEqual(db.state,old);
const corrupt=memory();corrupt.setItem(S.KEY,"{broken");const blocked=S.open(corrupt);assert.equal(blocked.blocked,true);
blocked.replace(X.decode(X.packet(old,"backup"),"backup"));assert.equal(blocked.blocked,false);assert.deepEqual(blocked.state,old);assert.equal(corrupt.getItem(S.KEY+"-invalid"),"{broken");
assert.deepEqual(S.open(corrupt).state,old);
(async()=>{
 assert.deepEqual(await X.read({size:1,text:async()=>JSON.stringify(packet)}),packet);
 await assert.rejects(()=>X.read({size:1,text:async()=>"{broken"}));
 await assert.rejects(()=>X.read({size:X.LIMIT+1,text:async()=>{throw Error("must not read")}}));
 console.log("B03 exchange tests passed: B02 data, both file kinds, rejection, replacement, persisted reload, recovery, failed writes, corrupt-state recovery and file reading.");
})().catch(e=>{console.error(e);process.exitCode=1});
