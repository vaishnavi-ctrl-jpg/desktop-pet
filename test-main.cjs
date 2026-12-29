const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),EventEmitter=require('node:events');
const handlers={},listeners={},captures=[],spawns=[];let win,displaySource=true,exitVoice=true;
const display={id:123,scaleFactor:1,size:{width:1920,height:1080},workArea:{x:0,y:0,width:1920,height:1040}};
class BrowserWindow extends EventEmitter{constructor(b){super();this.b=b;win=this;this.webContents={mainFrame:{id:1},session:{setPermissionRequestHandler(){},setPermissionCheckHandler(){}},setWindowOpenHandler(){},on(){},send(){}}}loadFile(){}isDestroyed(){return false}getBounds(){return this.b}setBounds(b){this.b=b}setPosition(){}}
class Tray extends EventEmitter{setToolTip(){}setContextMenu(){}}
let ready;const electron={app:{whenReady(){return {then(fn){ready=fn}}},on(){},quit(){}},BrowserWindow,ipcMain:{on(k,f){listeners[k]=f},handle(k,f){handlers[k]=f}},screen:{getPrimaryDisplay:()=>display,getDisplayMatching:()=>display},Tray,Menu:{buildFromTemplate:a=>a},nativeImage:{createFromDataURL:()=>({}),createFromPath:()=>({isEmpty:()=>false})},desktopCapturer:{async getSources(arg){captures.push(arg);return displaySource?[{display_id:'999',thumbnail:{isEmpty:()=>false,toDataURL:()=>{throw Error('wrong display')}}},{display_id:'123',thumbnail:{isEmpty:()=>false,toDataURL:()=> 'data:image/png;base64,YQ=='}}]:[];}}};
function spawn(command,args,options){const child=new EventEmitter();child.stdout=new EventEmitter();child.stdout.setEncoding=()=>{};child.stderr={resume(){}};child.stdin=new EventEmitter();child.stdin.end=v=>{child.input=v};child.kill=()=>{child.killed=true;queueMicrotask(()=>child.emit('close'));};child.unref=()=>{};spawns.push({command,args,options,child});
 if(args.includes('-Command')&&exitVoice)queueMicrotask(()=>{child.stdout.emit('data',JSON.stringify({ok:true,text:'hello'}));child.emit('close');});
 else if(!args.includes('-Command'))queueMicrotask(()=>child.emit('spawn'));
 return child;
}
const fakeRequire=n=>n==='electron'?electron:n==='node:child_process'?{spawn}:require(n);
const ctx={require:fakeRequire,__dirname:__dirname,process:{platform:'win32',env:{SystemRoot:'C:\\Windows'}},setTimeout,clearTimeout,setInterval,clearInterval,console};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('main.cjs','utf8'),ctx);ready();
(async()=>{const good={sender:win.webContents,senderFrame:win.webContents.mainFrame};const bad={sender:{},senderFrame:{}};const send=(k,v)=>listeners[k](good,v);assert.equal((await handlers['aura:capture-once'](good)).ok,false);send('aura:panel',true);assert.equal((await handlers['aura:capture-once'](bad)).ok,false);assert.equal(captures.length,0);
 const cap=await handlers['aura:capture-once'](good);assert.equal(cap.image,'data:image/png;base64,YQ==');assert.equal(captures[0].types[0],'screen');displaySource=false;assert.equal((await handlers['aura:capture-once'](good)).ok,false);
 assert.equal((await handlers['aura:voice-once'](bad)).ok,false);const voiced=await handlers['aura:voice-once'](good);assert.equal(voiced.text,'hello');assert.equal(spawns[0].options.shell,false);assert(spawns[0].args.includes('-Command'));assert(spawns[0].args.join(' ').includes('SpeechRecognitionEngine'));
 assert.equal((await handlers['aura:ocr'](good,'file:///secret')).ok,false);assert.equal((await handlers['aura:ocr'](good,'data:image/png;base64,YQ==')).ok,true);assert.equal(spawns.at(-1).child.input,'YQ==');
 exitVoice=false;const p=handlers['aura:voice-once'](good);assert.equal((await handlers['aura:voice-once'](good)).ok,false);send('aura:voice-stop');assert.equal((await p).ok,false);assert.equal(spawns.at(-1).child.killed,true);
 const q=handlers['aura:voice-once'](good);send('aura:panel',false);assert.equal((await q).ok,false);
 assert.equal((await handlers['aura:open-app'](good,'powershell')).ok,false);assert.equal((await handlers['aura:open-app'](good,'Calculator')).ok,true);
 console.log('PASS: IPC origin gating, primary-display selection, missing display, local process arguments, OCR input validation, duplicate listen rejection, stop/close cancellation, and allowlisted launches.');
})().catch(e=>{console.error(e);process.exitCode=1});
