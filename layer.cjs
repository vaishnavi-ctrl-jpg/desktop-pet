const k=require('koffi'),u=k.load('user32.dll');
const fn=(name,args,ret='intptr_t')=>u.func(name,ret,args);
const find=fn('FindWindowExW',['intptr_t','intptr_t','str16','str16']);
const prev=fn('GetWindow',['intptr_t','uint32']);
const visible=fn('IsWindowVisible',['intptr_t'],'bool');
const position=fn('SetWindowPos',['intptr_t','intptr_t','int','int','int','int','uint32'],'bool');
function shell(){
 for(const cls of ['Progman','WorkerW']){
  let h=0;
  while((h=find(0,h,cls,null))){
   if(visible(h)&&find(h,0,'SHELLDLL_DefView',null))return h;
  }
 }
 return find(0,0,'Progman',null);
}
function desktop(){
 const base=shell();
 if(!base)return 0;
 // Keep AURA above the desktop widget layer without moving any widget.
 const widget=find(0,0,'RainmeterMeterWindow',null);
 if(!widget)return base;
 for(let h=prev(base,3),n=0;h&&n++<300;h=prev(h,3)){
  if(h===widget)return widget;
 }
 return base;
}
function align(w){
 const h=w.getNativeWindowHandle().readUInt32LE();
 const shell=desktop();
 if(!shell)throw Error('No desktop');
 const above=prev(shell,3);
 if(above!==h&&!position(h,above,0,0,0,0,0x13))throw Error('Position failed');
 return prev(shell,3)===h;
}
module.exports={align,desktop,prev};
