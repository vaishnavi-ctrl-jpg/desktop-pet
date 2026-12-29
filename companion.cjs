'use strict';
const {spawn}=require('node:child_process'),path=require('node:path'),fs=require('node:fs'),{randomUUID}=require('node:crypto');
const stopped={message:'Stopped. Pending approvals are void.'};
function worker(data,job,ready,ms=5500){
 return new Promise(resolve=>{
  let child,out='',done=false;
  const finish=value=>{if(done)return;done=true;clearTimeout(timer);job.kill=null;resolve(value)};
  const timer=setTimeout(()=>{child?.kill();finish({message:'Timed out. Check the result before retrying.'})},ms);
  const env={};for(const key of ['SystemRoot','WINDIR','TEMP','TMP','LOCALAPPDATA','USERPROFILE','PATH'])env[key]=process.env[key];
  if(process.env.AURA_TEST_NOTES==='1')env.AURA_TEST_NOTES='1';
  const decode=data.op==='decode';
  const exe=decode?path.join(env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe'):path.join(fs.readFileSync(path.join(__dirname,'.venv','pyvenv.cfg'),'utf8').match(/^home = (.+)$/m)[1].trim(),'python.exe');
  const args=decode?['-NoProfile','-NonInteractive','-Command',fs.readFileSync(path.join(__dirname,'bridge','decode.ps1'),'utf8')]:['-I','-S',path.join(__dirname,'bridge','worker.py')];
  child=spawn(exe,args,{env,windowsHide:true,shell:false});
  job.kill=()=>{child.kill();finish(stopped)};
  child.stdin.on('error',()=>{});child.stdin.end(decode?data.wav:JSON.stringify(data)+'\n');
  child.stdout.setEncoding('utf8');child.stdout.on('data',s=>{out+=s;if(out.length>500000)job.kill?.()});
  child.stderr.on('data',s=>{if(!done&&data.op==='voice'&&s.toString().includes('AURA_READY'))ready()});
  const failed=()=>finish({message:data.op==='voice'?'Microphone unavailable. Check permissions and default input.':'Local helper unavailable. Check setup.'});
  child.on('error',failed);child.on('close',code=>{if(code)return failed();try{finish(JSON.parse(out.trim()))}catch{failed()}});
 });
}
function controller(execute,ready,run=worker,now=Date.now){
 let pending,active;
 function stop(){pending=null;const a=active;active=null;if(a)a.kill?.();return stopped}
 return async (op,value,context='',notes=false)=>{
  if(op==='stop')return stop();
  if(active)return {message:'Busy. Stop the current request first.'};
  const job=active={};
  const plan=pending;pending=null;
  try{
   if(op==='approve'){
    if(!plan||value!==plan.id||now()>=plan.until)return {message:'Expired or cancelled. Review again.'};
    if(['save','clear'].includes(plan.kind))return await run({op:plan.kind,text:plan.text},job,ready);
    return await execute(plan.kind,plan.text);
   }
   if(op==='voice'){
    const audio=await run({op},job,ready,13000);
    if(job!==active||!audio.wav)return audio;
    const result=await run({op:'decode',wav:audio.wav},job,ready,8000);
    return result.ok?{draft:result.text}:{message:result.error||result.message};
   }
   if(!['plan','ask'].includes(op)||typeof value!=='string'||!value.trim()||value.length>500||/[\x00-\x1f]/.test(value)||typeof context!=='string'||context.length>1500)return {message:'Enter one short request.'};
   const r=await run({op,text:value,notes:op==='ask'&&notes===true,context:op==='ask'?context:''},job,ready,op==='ask'?21000:5500);
   if(job!==active)return stopped;
   if(op==='ask'||!r.kind)return {message:r.message};
   const t=r.text;
   let preview;
   if(r.kind==='open'&&['Calculator','Notepad'].includes(t))preview='Launch Windows '+t+' once';
   if(r.kind==='type'&&typeof t==='string'&&/^[ -~]{1,120}$/.test(t))preview='Create a temporary AURA pad and type '+JSON.stringify(t)+' without sending';
   if(r.kind==='clear')preview='Delete all locally saved AURA notes';
   if(r.kind==='save'&&typeof t==='string'&&t.length<=240)preview='Save in local plaintext notes: '+JSON.stringify(t);
   if(!preview)return {message:'Unsupported proposal.'};
   pending={kind:r.kind,text:t,id:randomUUID(),until:now()+30000};
   return {preview,id:pending.id};
  }catch{return {message:'Could not complete request. Check the target before retrying.'}}
  finally{if(active===job)active=null}
 }
}
module.exports={controller,worker};
