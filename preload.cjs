'use strict';
const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('auraDesktop',Object.freeze({
 wallpaper:()=>ipcRenderer.send('aura:wallpaper'),
 drag:(x,y)=>ipcRenderer.send('aura:drag',x,y),
 panel:open=>ipcRenderer.send('aura:panel',open===true),
 roam:on=>ipcRenderer.send('aura:roam',on===true),
 openApp:name=>ipcRenderer.invoke('aura:open-app',name),
 onVoiceReady:callback=>{ipcRenderer.on('aura:voice-ready',()=>callback());},
 voiceOnce:()=>ipcRenderer.invoke('aura:voice-once'),
 voiceStop:()=>ipcRenderer.send('aura:voice-stop'),
 captureOnce:()=>ipcRenderer.invoke('aura:capture-once'),
 ocr:data=>ipcRenderer.invoke('aura:ocr',data),
 ocrStop:()=>ipcRenderer.send('aura:ocr-stop'),
 copyText:text=>ipcRenderer.invoke('aura:copy-text',text),
 nocaCheck:config=>ipcRenderer.invoke('aura:noca-check',config),
 nocaStart:(config,task,confirmed)=>ipcRenderer.invoke('aura:noca-start',config,task,confirmed),
 nocaStatus:()=>ipcRenderer.invoke('aura:noca-status'),
 nocaStop:()=>ipcRenderer.invoke('aura:noca-stop'),
 onDirection:callback=>ipcRenderer.on('aura:direction',(_e,value)=>callback(value)),
 onRoamStopped:callback=>ipcRenderer.on('aura:roam-stopped',()=>callback())
}));
