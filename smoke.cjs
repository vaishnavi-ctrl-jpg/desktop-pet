const {app,BrowserWindow,screen}=require('electron'),fs=require('fs');
const read=fs.readFileSync;
fs.readFileSync=function(p,...args){
 const s=read.call(this,p,...args);
 if(String(p).endsWith('voice.ps1')){
 if(!s.includes('$engine.SetInputToDefaultAudioDevice()'))throw Error('No synthetic input');
 return s.replace('$engine.SetInputToDefaultAudioDevice()',`Add-Type -AssemblyName System.Speech
 $speaker=[System.Speech.Synthesis.SpeechSynthesizer]::new()
 $wav=[System.IO.MemoryStream]::new()
 $speaker.SetOutputToWaveStream($wav)
 $speaker.Speak('hello')
 $speaker.Dispose()
 $wav.Position=0
 $engine.SetInputToWaveStream($wav)`);
 }
 return s
};
require('./main.cjs');
const wait=t=>new Promise(r=>setTimeout(r,t));
app.whenReady().then(async()=>{
 const w=BrowserWindow.getAllWindows()[0],js=s=>w.webContents.executeJavaScript(s).catch(e=>{console.log(s);throw e});
 await wait(2000);console.log(await js("[document.title,typeof $,typeof micActive,typeof window.auraDesktop,document.getElementById('robot')?.tagName]"));
 const b=(await w.webContents.capturePage()).toBitmap();
 console.log('overlay',w.isVisible(),w.isAlwaysOnTop(),b[3],b.some((v,i)=>i%4===3&&v>200));
 await js("document.getElementById('robot').click()");await wait(600);
 await js("window.auraDesktop.onVoiceReady(()=>window.readyTest=true);document.getElementById('mic-btn').click()");
 console.log('startup',await js("document.getElementById('mic-label').textContent"));for(let i=0;i<35&&await js("!document.getElementById('stop-mic').disabled");i++)await wait(500);
 console.log('voice',await js('window.readyTest'),await js("[document.getElementById('voice-status').textContent,document.getElementById('command').value]"));
}).catch(e=>{console.error(e);process.exitCode=1}).finally(()=>app.exit(process.exitCode||0));
