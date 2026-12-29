const {app,BrowserWindow}=require('electron'),assert=require('node:assert/strict');
process.env.AURA_TEST_NOTES='1';require('./main.cjs');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
app.whenReady().then(async()=>{
 const w=BrowserWindow.getAllWindows()[0],wc=w.webContents,js=s=>wc.executeJavaScript(s);
 wc.on('console-message',e=>{if(e.level==='error')console.error(e.message)});
 await wait(1700);
 const click=id=>js("document.getElementById('"+id+"').click()");
 const status=()=>js("document.getElementById('pilotResult').textContent");
 async function until(fn){for(let i=0;i<190;i++){if(await fn())return;await wait(140)}throw Error('Timeout '+await status())}
 async function command(s){
  await js("document.getElementById('command').value="+JSON.stringify(s)+";document.getElementById('form').requestSubmit()");
  await until(async()=>!(await status()).startsWith('Working'));
  console.log(await status());
 }
 await click('robot');await wait(500);
 assert(await js("!document.getElementById('localDesk').hidden"));
 await command('do something');assert.match(await status(),/No clear action/);
 await command('open calculator');await click('denyPilot');assert.match(await status(),/Cancelled/);
 await command('type "AURA 42" in test pad');await click('allowPilot');await click('allowPilot');
 await until(async()=> (await status()).startsWith('Typed'));
 const windows=BrowserWindow.getAllWindows();assert.equal(windows.length,2);
 const pad=windows.find(b=>b!==w);
 assert.equal(await pad.webContents.executeJavaScript("document.querySelector('textarea').value"),'AURA 42');pad.destroy();console.log('PASS scoped typing and double approval');
 {
 await command('remember synthetic tea');await click('allowPilot');await until(async()=>/Saved|Already/.test(await status()));
 await command('show notes');assert.match(await status(),/synthetic tea/);
 await command('clear notes');await click('allowPilot');await until(async()=>/Removed 1/.test(await status()));
 }
 await click('screen-btn');await click('sample-screen');await wait(550);await click('read-screen');
 await until(()=>js("document.getElementById('ocr-text').textContent.length>10"));
 console.log('OCR',await js("document.getElementById('screen-status').textContent"));
 await click('clear-screen');
 await command('launch notepad');await click('stopPilot');
 assert(await js("document.getElementById('pilotDecision').hidden"));
 await js("document.getElementById('command').value='Synthetic question';document.querySelector('#localDesk details').open=true");
 await click('askPilot');await until(async()=>!(await status()).startsWith('Working'));console.log('Model check:',(await status()).slice(0,90));
 if(process.argv.includes('--calculator')){
 await command('could you please open the calculator?');await click('allowPilot');await until(async()=>/launch requested/.test(await status()));console.log(await status());await wait(1700)
 }
 console.log('PASS UI')
}).catch(e=>{console.error(e);process.exitCode=1}).finally(()=>app.exit(process.exitCode||0))
