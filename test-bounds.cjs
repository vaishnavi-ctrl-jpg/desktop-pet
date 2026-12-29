const fit=require('./fit.cjs'),assert=require('assert/strict');
for(const a of [{x:-1600,y:-300,width:1600,height:900},{x:40,y:60,width:1200,height:600}]){
 for(const x of [-5000,5000])for(const y of [-5000,5000]){
 const b=fit({x,y,width:376,height:690},a);
 assert.deepEqual(fit(b,a),b);
 assert(b.x>=a.x&&b.y>=a.y&&b.x+b.width<=a.x+a.width&&b.y+b.height<=a.y+a.height);
 }}
const {app,BrowserWindow,screen}=require('electron');
require('./main.cjs');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
app.whenReady().then(async()=>{
 await wait(1400);
 const w=BrowserWindow.getAllWindows()[0],a=screen.getPrimaryDisplay().workArea,js=s=>w.webContents.executeJavaScript(s);
 console.log(a,screen.getPrimaryDisplay().scaleFactor);
 async function check(){
 await wait(250);const b=w.getBounds();console.log(b);
 assert(w.isVisible()&&b.x>=a.x&&b.y>=a.y&&b.x+b.width<=a.x+a.width&&b.y+b.height<=a.y+a.height);
 assert(await js("(()=>{const r=document.querySelector('#sprite').getBoundingClientRect();return r.left>=0&&r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth&&r.width>0})()"));
 }
 await check();
 for(const x of [a.x-40,a.x+a.width-120])for(const y of [a.y-40,a.y+a.height-120]){
 w.setPosition(x,y);await check();
 await js("document.getElementById('robot').click()");await check();assert(w.getBounds().width>300);
 await js("document.getElementById('close').click()");await check();
 }
 w.setPosition(a.x+a.width-225,a.y+300);await check();const start=w.getBounds();await js('window.auraDesktop.roam(true)');await wait(1800);await check();
 assert(Math.abs(w.getBounds().y-start.y)<=1&&w.getBounds().x<start.x);
 console.log('PASS')
}).catch(e=>{console.error(e);process.exitCode=1}).finally(()=>app.exit(process.exitCode||0))
