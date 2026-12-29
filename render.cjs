const {app,BrowserWindow}=require('electron');
require('./main.cjs');
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
app.whenReady().then(async()=>{
 const pet=BrowserWindow.getAllWindows()[0];
 await wait(1500);
 const image=(await pet.webContents.capturePage()).toDataURL();
 const banner=new BrowserWindow({width:1000,height:380,useContentSize:true,frame:false,show:false,webPreferences:{backgroundThrottling:false}});
 const html=`<style>body{margin:0;background:radial-gradient(circle at 77% 50%,#fff,#f9eafa 28%,#e4e6fc 85%);color:#302a50;font:24px Segoe UI}main{padding:75px 80px}b{font-size:16px;letter-spacing:4px;color:#684899}h1{font-size:94px;margin:12px 0 0;letter-spacing:-4px}img{position:absolute;right:75px;top:38px;width:302px;image-rendering:pixelated}</style><main><b>WINDOWS &nbsp; / &nbsp; DESKTOP PET</b><h1>AURA</h1>Tap to move. Double-tap to roam.</main><img src="${image}">`;
 await banner.loadURL('data:text/html;charset=utf-8,'+encodeURIComponent(html));
 await wait(500);
 require('fs').writeFileSync('docs/aura.png',(await banner.webContents.capturePage()).toPNG());
}).catch(e=>{console.error(e);process.exitCode=1}).finally(()=>app.quit());
