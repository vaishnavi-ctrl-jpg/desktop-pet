const {execFileSync}=require('node:child_process'),assert=require('node:assert/strict');
const {worker}=require('./companion.cjs');
const speech=`Add-Type -AssemblyName System.Speech
$s=[System.Speech.Synthesis.SpeechSynthesizer]::new()
$b=[IO.MemoryStream]::new()
$f=[System.Speech.AudioFormat.SpeechAudioFormatInfo]::new(16000,[System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen,[System.Speech.AudioFormat.AudioChannel]::Mono)
$s.SetOutputToAudioStream($b,$f)
$s.Speak('open calculator')
$s.Dispose()
[Console]::Write([Convert]::ToBase64String($b.ToArray()))`;
const pcm=execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',speech],{windowsHide:true});
const harness=`import sys,types,base64,io
sys.path.insert(0,'bridge')
import speech
class Audio:
 def __init__(self,**kw): self.data=io.BytesIO(base64.b64decode(sys.stdin.buffer.read()))
 def __enter__(self):return self
 def __exit__(self,*args):pass
 def read(self,n):return self.data.read(n*2).ljust(n*2,bytes(1)),False
sys.modules['sounddevice']=types.SimpleNamespace(RawInputStream=Audio)
print(base64.b64encode(speech.record_until_silence(max_seconds=9)).decode())`;
const wav=execFileSync('.venv/Scripts/python.exe',['-I','-c',harness],{input:pcm,windowsHide:true}).toString().trim();
worker({op:'decode',wav},{},()=>{},10000).then(r=>{console.log(r);assert(r.ok&&/calculator/i.test(r.text))}).catch(e=>{console.error(e);process.exitCode=1});
