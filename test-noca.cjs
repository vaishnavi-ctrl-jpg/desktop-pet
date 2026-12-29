const assert=require('node:assert/strict');
const {createBridge,inspectNative,stateOf}=require('./noca-bridge.cjs');
const c={distro:'Ubuntu',sandbox:'aura-test',target:'vm-test'};
const info={sandbox:{id:'aura-test',agent_runtime:'native',interface:'regular',linked_vm:'vm-test',state:'ready'}};
let status='running',calls=[],failStart=false;
async function mock(d,args){
 calls.push({d,args});
 if(args[0]==='sandbox')return info;if(args[0]==='router')return {ok:true};
 if(args[1]==='start'){if(failStart)throw Error('simulated timeout');return {ok:true};}
 if(args[1]==='status')return {state:status};if(args[1]==='stop'){status='stopped';return {ok:true};}
 if(args[1]==='result')return {summary:'Verified test result'};
}
(async()=>{
 assert.throws(()=>inspectNative({sandbox:{...info.sandbox,interface:'lite'}},c.target,c.sandbox));
 assert.throws(()=>inspectNative({sandbox:{...info.sandbox,agent_runtime:'codex'}},c.target,c.sandbox));
 assert.throws(()=>inspectNative({sandbox:{...info.sandbox,image_verification_skipped:true}},c.target,c.sandbox));
 assert.throws(()=>inspectNative(info,'wrong',c.sandbox));
 assert.equal(stateOf({status:'awaiting_input'}),'awaiting_feedback');
 let a=createBridge(mock);assert.rejects(()=>a.start(c,'Observe test screen.',true));
 assert.equal((await a.check(c)).ok,true);await assert.rejects(()=>a.start(c,'Observe test screen.',false));
 let r=await a.start(c,'Observe test screen.',true);assert.equal(r.state,'starting');let start=calls.find(x=>x.args[1]==='start');assert(!start.args.includes('--approve-tools'));assert(start.args.at(-1).includes('untrusted data'));assert.equal(start.args[2],c.sandbox);
 status='awaiting_feedback';assert.equal((await a.status()).state,'awaiting_feedback');
 status='completed';r=await a.status();assert.equal(r.message,'Verified test result');assert(!a.hasActive());
 status='running';await a.start(c,'Open test settings.',true);await assert.rejects(()=>a.start(c,'duplicate',true));
 assert.equal((await a.stop()).state,'stopped');
 failStart=true;status='running';r=await a.start(c,'Observe.',true);assert.equal(r.ok,false);assert(a.hasActive());await assert.rejects(()=>a.start(c,'repeat',true));await a.stop();assert(!a.hasActive());
 console.log('PASS: verified native NOCA sandbox schema, target match, explicit task consent, no preapproval, duplicate prevention, status/result, and uncertain-start/stop handling.');
})().catch(e=>{console.error(e);process.exitCode=1;});
