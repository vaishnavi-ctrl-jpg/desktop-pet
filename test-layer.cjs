const {app,BrowserWindow,Tray}=require('electron'),assert=require('assert/strict');
let menu;const original=Tray.prototype.setContextMenu;
Tray.prototype.setContextMenu=function(m){menu=m;return original.call(this,m)};
require('./main.cjs');
const wait=t=>new Promise(r=>setTimeout(r,t));
const l=require('./layer.cjs'),k=require('koffi'),u=k.load('user32.dll');
const key=u.func('keybd_event','void',['uint8','uint8','uint32','uintptr_t']);
async function showDesktop(){key(91,0,0,0);key(68,0,0,0);key(68,0,2,0);key(91,0,2,0);await wait(1400)}
app.whenReady().then(async()=>{
 await wait(1500);
 const w=BrowserWindow.getAllWindows()[0],wc=w.webContents;
 await wait(250);w.setPosition(450,300);await wait(300);const work=new BrowserWindow({...w.getBounds(),width:300,height:260});
 await work.loadURL('data:text/html,AURA temporary work window');
 w.focus();await wait(250);
 const pt=await wc.executeJavaScript("(()=>{let r=document.getElementById('sprite').getBoundingClientRect();return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)}})()");
 for(const type of ['mouseDown','mouseUp']){wc.sendInputEvent({...pt,type,button:'left',clickCount:1,modifiers:['alt']});await wait(55)}
 work.focus();await wait(600);
 const pointType=k.struct('Point',{x:'int32',y:'int32'});
 const hit=u.func('WindowFromPoint','intptr_t',[pointType]),root=u.func('GetAncestor','intptr_t',['intptr_t','uint32']);
 function check(silent=false){
 const b=w.getBounds(),p=require('electron').screen.dipToScreenPoint({x:b.x+pt.x,y:b.y+pt.y});
 const target=root(hit(p),2);
 if(!silent)console.log('visible,mini,top,menu',w.isVisible(),w.isMinimized(),w.isAlwaysOnTop(),menu.items[0].checked);const ok=w.isVisible()&&!w.isMinimized()&&menu.items[0].checked&&(work.isMinimized()?target===w.getNativeWindowHandle().readUInt32LE():!w.isAlwaysOnTop()&&target!==w.getNativeWindowHandle().readUInt32LE());
 if(!silent)console.log('above desktop',ok,'work minimized',work.isMinimized(),'work focused',work.isFocused());return ok
 }
 async function settled(min){
  for(let i=0;i<25;i++){if(work.isMinimized()===min&&check(true))break;await wait(200)}
  return check()&&work.isMinimized()===min;
 }
 assert(await settled(false));
 for(let i=0;i<3;i++){
 await showDesktop();const shown=await settled(true);
 if(work.isMinimized())await showDesktop();assert(await settled(false)&&shown);
 }
 console.log('shortcut registered',require('electron').globalShortcut.isRegistered('Control+Alt+Shift+F9'));menu.items[1].click();await wait(400);assert(w.isAlwaysOnTop()&&w.isVisible());console.log('PASS')
}).catch(e=>{console.error(e);process.exitCode=1}).finally(()=>app.exit(process.exitCode||0))
