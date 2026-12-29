const {app,BrowserWindow}=require('electron');
require('./main.cjs');
app.whenReady().then(async()=>{
const w=BrowserWindow.getAllWindows()[0];
await new Promise(r=>setTimeout(r,1400));
await w.webContents.executeJavaScript("document.getElementById('robot').click()");
await new Promise(r=>setTimeout(r,950));
require('fs').writeFileSync('docs/local-workbench.png',(await w.webContents.capturePage()).toPNG())
}).finally(()=>app.quit())
