"use strict";
// Standalone local-file exchange. No network calls or mail account access.
const BOEExchange=(()=>{
  const stateAPI=typeof module!=="undefined"&&module.exports?require("./state.js"):BOEState;
  const LIMIT=16*1024*1024, kinds=["update","backup"];
  function packet(state,kind,now=new Date()){
    if(!kinds.includes(kind)||!stateAPI.validate(state))throw Error("Cannot export invalid BOE Hub records.");
    return {app:"boe-hub",formatVersion:1,kind,createdAt:now.toISOString(),data:JSON.parse(JSON.stringify(state))};
  }
  function decode(x,kind){
    if(!kinds.includes(kind)||!x||x.app!=="boe-hub"||x.formatVersion!==1||x.kind!==kind||typeof x.createdAt!=="string"||!Number.isFinite(Date.parse(x.createdAt))||!stateAPI.validate(x.data))throw Error("Choose a valid BOE Hub "+kind+" file. No records were changed.");
    return JSON.parse(JSON.stringify(x.data));
  }
  async function read(file){
    if(!file)throw Error("No file selected.");
    if(file.size>LIMIT)throw Error("File is too large.");
    try{return JSON.parse(await file.text())}catch(e){throw Error("This is not a readable JSON file.")}
  }
  function download(f){
    const u=URL.createObjectURL(f),a=document.createElement("a");a.href=u;a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);
  }
  async function send(state,kind,forceDownload=false){
    const f=new File([JSON.stringify(packet(state,kind),null,2)],"BOE-Hub-"+kind+"-"+stateAPI.today()+".json",{type:"application/json"});
    if(f.size>LIMIT)throw Error("File is too large to export.");
    if(!forceDownload&&navigator.share&&navigator.canShare?.({files:[f]})){
      try{await navigator.share({files:[f]});return "File handed to your chosen app. If you chose Mail, send it there; if you chose Files, confirm the save."}
      catch(e){if(e.name==="AbortError")return "Sharing cancelled. No records changed."}
    }
    download(f);return "Download requested. Check Files / Downloads, then attach the JSON file to your email.";
  }
  return {packet,decode,read,send,LIMIT};
})();
if(typeof module!=="undefined")module.exports=BOEExchange;
