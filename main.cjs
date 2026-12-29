'use strict';
const {app,BrowserWindow,ipcMain,screen,Menu,Tray,nativeImage,desktopCapturer,clipboard,dialog}=require('electron');
const path=require('node:path');
const fs=require('node:fs');
const {spawn}=require('node:child_process');
const nocaBridge=require('./noca-bridge.cjs').createBridge();
if(app.getPath)app.setPath('userData',path.join(app.getPath('appData'),'AURA-Local-Pilot'));
let win, tray, walk, dir=1, expanded=false;
let voiceProcess=null, ocrProcess=null, capturing=false;
function stopWalk(){if(walk)clearInterval(walk);walk=null;}
const clamp=require('./fit.cjs');
function place(b,a=screen.getDisplayMatching(b).workArea){
 const next=clamp(b,a),current=win.getBounds();
 if(Math.abs(current.width-next.width)>4||Math.abs(current.height-next.height)>4)win.setBounds(next);
 else if(Math.abs(current.x-next.x)>2||Math.abs(current.y-next.y)>2)win.setPosition(next.x,next.y);
}
function recover(){
 if(!win||win.isDestroyed()||win.isMinimized?.())return;
 const b=win.getBounds(),a=screen.getDisplayMatching(b).workArea;
 const width=expanded?376:218,height=expanded?690:226;
 place({...b,width,height},a);
}
let watcher,desktopMenu;
function wallpaper(on){
 clearInterval(watcher);watcher=null;
 const hotkeys=require('electron').globalShortcut,key='Control+Alt+Shift+F9';
 if(hotkeys?.isRegistered(key))hotkeys.unregister(key);
 if(on&&hotkeys?.register(key,reveal))tray.setToolTip('Restore AURA: Ctrl+Alt+Shift+F9 or double-click this icon');
 else tray.setToolTip('Pilot | Alt+tap Wallpaper | 1 Move | 2 Roam | 3 Sleep | Right-click pet for workbench');
 if(desktopMenu)desktopMenu.getMenuItemById('wallpaper').checked=on;
 if(!win||win.isDestroyed())return;
 win.setAlwaysOnTop(!on);
 if(!on){if(win.isMinimized())win.restore();recover();win.showInactive();return}
 let misses=0;
 function maintain(){
   if(!win||win.isDestroyed()){clearInterval(watcher);return}
   try{
     if(win.isMinimized()||!win.isVisible()){win.showInactive();recover()}
     if(require('./layer.cjs').align(win)&&!win.isMinimized())misses=0;
     else if(++misses>=6)wallpaper(false);
   }catch{wallpaper(false)}
 }
 watcher=setInterval(maintain,200);maintain();
}
ipcMain.on('aura:wallpaper',e=>{if(safe(e))wallpaper(!watcher)});
app.on('will-quit',()=>clearInterval(watcher));

function reveal(){ if(watcher)wallpaper(false);
 if(!win||win.isDestroyed())return create();
 stopWalk();win.webContents.send('aura:roam-stopped');
 if(win.isMinimized())win.restore();
 recover();win.show();win.focus();
}
function create(){expanded=false;const a=screen.getPrimaryDisplay().workArea;win=new BrowserWindow({...clamp({width:218,height:226,x:a.x+a.width-490,y:a.y+a.height-236},a),frame:false,transparent:true,alwaysOnTop:true,resizable:false,skipTaskbar:true,hasShadow:false,backgroundColor:'#00000000',webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true}});win.webContents.session.setPermissionRequestHandler((_wc,_permission,callback)=>callback(false));win.webContents.session.setPermissionCheckHandler(()=>false);win.loadFile('index.html');win.webContents.setWindowOpenHandler(()=>({action:'deny'}));win.webContents.on('will-navigate',e=>e.preventDefault());win.on('closed',()=>{stopWalk();stopInputs();win=null;});
 win.on('will-move',(event,b)=>{
   stopWalk();win.webContents.send('aura:roam-stopped');
   event.preventDefault();place(b,screen.getDisplayNearestPoint(screen.getCursorScreenPoint()).workArea);
 });
 for(const event of ['move','moved','restore','show','resize'])win.on(event,recover);}
function safe(e){return win&&!win.isDestroyed()&&e.sender===win.webContents&&e.senderFrame===win.webContents.mainFrame;}
function stopInputs(){revision++;if(pad&&!pad.isDestroyed())pad.destroy();companion('stop');if(voiceProcess)voiceProcess.kill();if(ocrProcess)ocrProcess.kill();}
let origin;
ipcMain.on('aura:drag',(e,x,y)=>{
 if(!safe(e))return;
 if(x===null){origin=win.getBounds();return;}
 if(!origin||!Number.isFinite(x)||!Number.isFinite(y))return;
 const b={...origin,x:origin.x+Math.round(x),y:origin.y+Math.round(y)};
 place(b,screen.getDisplayMatching(b).workArea);
});
ipcMain.on('aura:panel',(e,open)=>{if(!safe(e)||typeof open!=='boolean')return;stopWalk();if(!open)stopInputs();const b=win.getBounds();const a=screen.getDisplayMatching(b).workArea;expanded=open;const width=open?376:218,height=open?690:226,actualHeight=Math.min(a.height,height);const next=clamp({x:b.x+Math.round((b.width-width)/2),y:b.y+b.height-actualHeight,width,height:actualHeight},a);win.setBounds(next);});
ipcMain.on('aura:roam',(e,on)=>{
 if(!safe(e)||typeof on!=='boolean')return;
 stopWalk();if(!on||expanded)return;
 const y=Math.floor(win.getBounds().y/4)*4;
 walk=setInterval(()=>{
  if(!win||win.isDestroyed())return stopWalk();
  const b=win.getBounds(),a=screen.getDisplayMatching(b).workArea;
  const proposed=b.x+dir*4,next=clamp({width:218,height:226,x:proposed,y},a);
  if(Math.abs(next.x-b.x)<3||next.x!==proposed){dir=-dir;win.webContents.send('aura:direction',dir);}
  place({...next,width:218,height:226},a);
 },130);
});
async function launch(requested){if(typeof requested!=='string')return {ok:false,error:'Invalid request'};if(process.platform!=='win32')return {ok:false,error:'Windows only'};const appName=new Map([['Calculator','calc.exe'],['Notepad','notepad.exe']]).get(requested);if(!appName)return {ok:false,error:'Not an allowed app'};const root=process.env.SystemRoot||'C:\\Windows';return await new Promise(resolve=>{try{const child=spawn(path.join(root,'System32',appName),[],{shell:false,detached:true,stdio:'ignore'});child.once('error',err=>resolve({ok:false,error:err.message}));child.once('spawn',()=>{child.unref();resolve({ok:true});});}catch(e){resolve({ok:false,error:e.message});}});}

// AURA only uses bundled fixed scripts. No user text is interpreted as shell code.
const powershell=()=>path.join(process.env.SystemRoot||'C:\\Windows','System32','WindowsPowerShell','v1.0','powershell.exe');
function localScript(name,input,onChild,onDone,maxMs){
 return new Promise(resolve=>{
  let child,stdout='',settled=false,timeout;
  function finish(value){if(settled)return;settled=true;clearTimeout(timeout);onDone(child);resolve(value);}
  try{
   if(!['voice.ps1','ocr.ps1'].includes(name))return finish({ok:false,error:'Unknown local task'});
   const script=fs.readFileSync(path.join(__dirname,name),'utf8');
   child=spawn(powershell(),['-NoLogo','-NoProfile','-NonInteractive','-Command',script],{shell:false,windowsHide:true,stdio:['pipe','pipe','pipe']});onChild(child);
   child.stdin.on('error',()=>{});child.stdin.end(input||'');
   if(name==='voice.ps1'){
    let status='';
    child.stderr.on?.('data',part=>{
     status=(status+part.toString()).slice(-128);
     if(status.includes('AURA_READY')&&!settled&&child===voiceProcess&&expanded&&win&&!win.isDestroyed()){
      win.webContents.send('aura:voice-ready');status='';
     }
    });
   }
   child.stderr.resume();
   child.stdout.setEncoding('utf8');child.stdout.on('data',chunk=>{stdout+=chunk;if(stdout.length>300000){child.kill();finish({ok:false,error:'Local result exceeded size limit'});}});
   child.on('error',err=>finish({ok:false,error:'Could not start Windows service: '+err.message}));
   child.on('close',()=>{try{const obj=JSON.parse(stdout.trim().replace(/^\uFEFF/,''));finish(obj&&typeof obj.ok==='boolean'?obj:{ok:false,error:'Invalid local result'});}catch{finish({ok:false,error:'Windows input service stopped or returned no result.'});}});
   timeout=setTimeout(()=>{child.kill();finish({ok:false,error:'Input timed out.'});},maxMs);
  }catch(err){finish({ok:false,error:err.message});}
 });
}
ipcMain.handle('aura:voice-once',async(e)=>{
 if(!safe(e)||!expanded)return {ok:false,error:'Open AURA workbench first'};
 if(process.platform!=='win32')return {ok:false,error:'Local speech recognition is Windows-only'};
 if(voiceProcess)return {ok:false,error:'Already listening'};
 return localScript('voice.ps1','',c=>voiceProcess=c,c=>{if(voiceProcess===c)voiceProcess=null;},15000);
});
ipcMain.on('aura:voice-stop',e=>{if(safe(e)&&voiceProcess)voiceProcess.kill();});
ipcMain.handle('aura:capture-once',async(e)=>{
 if(!safe(e)||!expanded||capturing)return {ok:false,error:'Capture unavailable'};
 capturing=true;
 try{
  const display=screen.getPrimaryDisplay();
  const scale=display.scaleFactor||1;
  const ratio=Math.min(1,1920/(display.size.width*scale),1440/(display.size.height*scale));
  const sources=await desktopCapturer.getSources({types:['screen'],thumbnailSize:{width:Math.max(1,Math.round(display.size.width*scale*ratio)),height:Math.max(1,Math.round(display.size.height*scale*ratio))}});
  const source=sources.find(s=>s.display_id===String(display.id))||(sources.length===1?sources[0]:null);
  if(!source||source.thumbnail.isEmpty())return {ok:false,error:'Primary display capture is unavailable'};
  return {ok:true,image:source.thumbnail.toDataURL()};
 }catch(err){return {ok:false,error:err.message};}finally{capturing=false;}
});
ipcMain.handle('aura:ocr',async(e,data)=>{
 if(!safe(e)||!expanded||ocrProcess||process.platform!=='win32')return {ok:false,error:'Local OCR is unavailable'};
 if(typeof data!=='string'||data.length>11200000||!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(data))return {ok:false,error:'Invalid screenshot'};
 return localScript('ocr.ps1',data.split(',')[1],c=>ocrProcess=c,c=>{if(ocrProcess===c)ocrProcess=null;},20000);
});
ipcMain.on('aura:ocr-stop',e=>{if(safe(e)&&ocrProcess)ocrProcess.kill();});

ipcMain.handle('aura:copy-text',(e,text)=>{if(!safe(e)||!expanded||typeof text!=='string'||text.length>100000)return {ok:false};clipboard.writeText(text);return {ok:true};});
function nocaHandler(fn){return async(e,...args)=>{if(!safe(e)||!expanded)return {ok:false,message:'Open AURA workbench first.'};try{return await fn(...args);}catch(err){return {ok:false,message:err.message};}};}
ipcMain.handle('aura:noca-check',nocaHandler(config=>nocaBridge.check(config)));
ipcMain.handle('aura:noca-start',nocaHandler((config,task,confirmed)=>nocaBridge.start(config,task,confirmed)));
ipcMain.handle('aura:noca-status',nocaHandler(()=>nocaBridge.status()));
ipcMain.handle('aura:noca-stop',nocaHandler(()=>nocaBridge.stop()));

app.whenReady().then(()=>{for(const event of ['display-added','display-removed','display-metrics-changed'])screen.on?.(event,()=>{stopWalk();recover();win?.webContents.send('aura:roam-stopped')});create();const icon=nativeImage.createFromDataURL('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLbtAAAAABJRU5ErkJggg==');const trayIcon=nativeImage.createFromPath(path.join(__dirname,'tray.png'));tray=new Tray(trayIcon.isEmpty()?icon:trayIcon);tray.setToolTip('Alt+tap Wallpaper | 1 Move (drag) | 2 Roam | 3 Sleep or wake | Right-click pet for workbench');tray.setContextMenu(desktopMenu=Menu.buildFromTemplate([{id:'wallpaper',label:'Wallpaper only (Alt + tap)',type:'checkbox',click:item=>wallpaper(item.checked)},{label:'Restore AURA on top',click:reveal},{label:'Stop local task',click:()=>{stopInputs();win?.webContents.send('aura:halt')}},{label:'Stop roaming',click:()=>{stopWalk();if(win)win.webContents.send('aura:roam-stopped');}},{label:'Quit AURA',click:()=>app.quit()}]));tray.on('double-click',reveal);});
app.on('window-all-closed',()=>app.quit());let quitting=false;app.on('before-quit',async e=>{stopWalk();stopInputs();if(quitting)return;if(nocaBridge.hasActive()||nocaBridge.isBusy()){e.preventDefault();if(nocaBridge.isBusy()){dialog.showErrorBox('NOCA is busy','Wait for the current NOCA operation, then use Stop task before quitting.');return;}try{const r=await nocaBridge.stop();if(!r.ok){dialog.showErrorBox('NOCA stop not confirmed',r.message);return;}quitting=true;app.quit();}catch(err){dialog.showErrorBox('NOCA stop not confirmed',err.message);}}});

let pad,revision=0;
const companion=require('./companion.cjs').controller(async(kind,text)=>{
 if(kind==='open'){
  const result=await launch(text);
  return {message:result.ok?text+' launch requested.':'Windows launch failed.'};
 }
 if(kind!=='type')throw Error();
 const serial=revision;
 const target=new BrowserWindow({width:440,height:280,show:false,autoHideMenuBar:true,webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false}});
 pad=target;
 const limit=setTimeout(()=>{if(!target.isDestroyed())target.destroy()},4000);
 try{
  await target.loadFile(path.join(__dirname,'pad.html'));
  if(serial!==revision||!expanded||target.isDestroyed())throw Error();
  target.show();target.focus();
  await target.webContents.insertText(text);
  return {message:'Typed into a new temporary AURA pad. Close it to discard.'};
 }catch(e){if(!target.isDestroyed())target.destroy();throw e}
 finally{clearTimeout(limit);pad=null}
},()=>win?.webContents.send('aura:ready'));
ipcMain.handle('aura:assistant',(e,op,text,context,notes)=>{
 if(!safe(e)||(!expanded&&op!=='stop'))return {message:'Open the workbench first.'};
 if(op==='stop'){revision++;if(pad&&!pad.isDestroyed())pad.destroy()}
 return companion(op,text,context,notes);
});
