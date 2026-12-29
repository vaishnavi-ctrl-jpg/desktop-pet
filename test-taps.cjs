const {app,BrowserWindow}=require('electron'),assert=require('assert/strict');
require('./main.cjs');
const wait=t=>new Promise(r=>setTimeout(r,t));
app.whenReady().then(async()=>{
 await wait(1500);
 const w=BrowserWindow.getAllWindows()[0],wc=w.webContents,js=s=>wc.executeJavaScript(s);
 w.focus();
 const point=await js("(()=>{let r=document.getElementById('sprite').getBoundingClientRect();return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)}})()");
 const event=(type,button='left',dx=0)=>wc.sendInputEvent({...point,x:point.x+dx,type,button,clickCount:1,modifiers:type==='mouseMove'?['leftButtonDown']:[]});
 async function taps(n,button='left'){
 for(let i=0;i<n;i++){event('mouseDown',button);await wait(35);event('mouseUp',button);await wait(65)}
 await wait(430);
 }
 async function status(){const v=await js("['bubble','nap','roam'].map(id=>document.getElementById(id).textContent)");console.log(v,w.getBounds());return v}
 assert(w.isVisible()&&await js("!document.querySelector('.pet-controls').offsetWidth"));
 await taps(1);assert.equal((await status())[0],'Drag me!');
 await taps(2);assert.equal((await status())[2],'Stay');
 await taps(2);assert.equal((await status())[2],'Roam');
 await js("window.logTaps=[];new MutationObserver(()=>logTaps.push(document.getElementById('bubble').textContent)).observe(document.getElementById('bubble'),{childList:true})");
 await taps(3);assert.equal((await status())[1],'Wake');assert.equal(await js("logTaps.some(t=>/Exploring|Drag me/.test(t))"),false);
 await taps(3);assert.equal((await status())[1],'Nap');
 const x=w.getBounds().x;event('mouseDown');await wait(40);event('mouseMove','left',-45);event('mouseUp','left',-45);await wait(600);
 assert.equal((await status())[0],'Right here!');assert(w.getBounds().x<x-30);
 await taps(1,'right');assert(w.getBounds().width>300);console.log('PASS');
}).catch(e=>{console.error(e);process.exitCode=1}).finally(()=>app.exit(process.exitCode||0))
