$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)
$engine = $null
try {
  Add-Type -AssemblyName System.Speech
  $recognizers = [System.Speech.Recognition.SpeechRecognitionEngine]::InstalledRecognizers()
  $english = $recognizers | Where-Object {$_.Culture.TwoLetterISOLanguageName -eq 'en'} | Select-Object -First 1
  if (-not $english) { throw 'No installed English Windows speech recognizer. Check Settings > Time & language > Speech.' }
  $engine = [System.Speech.Recognition.SpeechRecognitionEngine]::new($english.Id)
  $bytes=[Convert]::FromBase64String([Console]::In.ReadToEnd())
  $wav=[IO.MemoryStream]::new($bytes)
  $engine.SetInputToWaveStream($wav)
  $engine.LoadGrammar(([System.Speech.Recognition.DictationGrammar]::new()))
  $engine.BabbleTimeout = [TimeSpan]::FromSeconds(3)
  [Console]::Error.WriteLine('AURA_READY')
  $result = $engine.Recognize([TimeSpan]::FromSeconds(7))
  if ($null -eq $result) {
    @{ok=$false;error='No speech recognized. Try again or type a command.'} | ConvertTo-Json -Compress
  } else {
    @{ok=$true;text=$result.Text;confidence=[double]$result.Confidence} | ConvertTo-Json -Compress
  }
} catch {
  @{ok=$false;error=$_.Exception.Message} | ConvertTo-Json -Compress
} finally {
  if ($null -ne $engine) { $engine.Dispose() }
}
