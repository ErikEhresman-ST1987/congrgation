"use strict";
const Exchange=(()=>{
 const LIMIT=2*1024*1024;
 const packet=(s,kind)=>({app:GH.APP,formatVersion:2,kind,createdAt:new Date().toISOString(),data:GH.clone(kind==="update"?s.shared:s)});
 function decode(x,current,kind){
  if(!x||x.app!==GH.APP||![1,2].includes(x.formatVersion)||x.kind!==kind||typeof x.createdAt!=="string"||!Number.isFinite(Date.parse(x.createdAt)))throw Error("Choose a valid Group Hub "+kind+" file.");
  if(kind==="update"&&x.formatVersion===2&&!Array.isArray(x.data?.events))throw Error("Event support data is missing.");
  if(kind==="backup"&&x.formatVersion===2&&x.data?.schemaVersion!==2)throw Error("Invalid backup version.");
  let next=kind==="update"?{...GH.clone(current),schemaVersion:2,shared:x.formatVersion===1?{...x.data,events:GH.clone(current.shared.events)}:x.data,lastReceived:x.createdAt}:x.data;
  next=GH.validate(next);
  if(kind==="update"){if(!next.shared.group.trim())throw Error("The update has no group name.");if(current.shared.group.trim()&&current.shared.group.trim().toLowerCase()!==next.shared.group.trim().toLowerCase())throw Error("This update is for another group. Your information has not changed.");}
  return next;
 }
 async function read(file){if(!file)throw Error("No file selected.");if(file.size>LIMIT)throw Error("The file is too large.");return JSON.parse(await file.text())}
 function download(f){let u=URL.createObjectURL(f),a=document.createElement("a");a.href=u;a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)}
 async function send(s,kind){if(kind==="update"&&!s.shared.group.trim())throw Error("Set your group name in Settings & Data first.");let f=new File([JSON.stringify(packet(s,kind))],"Group-Hub-"+kind+"-"+GH.day()+".json",{type:"application/json"});if(f.size>LIMIT)throw Error("File is too large.");if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return "File shared to your chosen app. Send the email there."}catch(e){if(e.name==="AbortError")return "Sharing cancelled."}}download(f);return "File saved. Attach it to your email from Files."}
 return {packet,decode,read,send,LIMIT};
})(); 
if(typeof module!=="undefined")module.exports=Exchange;
