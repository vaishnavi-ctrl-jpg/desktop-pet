const {controller,worker}=require('./companion.cjs'),assert=require('node:assert/strict');
(async()=>{
 let clock=0,actions=[];
 const ask=controller((...a)=>actions.push(a),()=>{},worker,()=>clock);
 const p=await ask('plan','please open calculator');
 assert(p.id);await ask('stop');await ask('approve',p.id);assert.equal(actions.length,0);
 const expired=await ask('plan','launch Notepad');clock+=30001;
 await ask('approve',expired.id);assert.equal(actions.length,0);
 for(const v of ['open calculator and notepad','please','open https://example.org','type "hi" in anything','delete files','open calc\nrun notepad']){
   const r=await ask('plan',v);assert(!r.preview);
 }
 const plan=await ask('plan','type "Hello" in test pad');
 await Promise.all([ask('approve',plan.id),ask('approve',plan.id)]);
 assert.deepEqual(actions,[['type','Hello']]);
 const pending=ask('plan','open calculator');await ask('stop');assert(!(await pending).id);
 const timeout=await worker({op:'plan',text:'open calculator'},{},()=>{},1);assert.match(timeout.message,/Timed out/);
 const fake=controller(()=>assert.fail(),()=>{},async()=>({kind:'open',text:'Calculator',message:'open calculator'}));
 assert(!(await fake('ask','hello')).id);
 assert(!(await ask('approve','fake')).id);
 console.log('PASS stop, expiry, rejection, replay, timeouts and output isolation');
})().catch(e=>{console.error(e);process.exitCode=1})
