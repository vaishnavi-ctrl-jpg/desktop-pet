$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)
$stream=$null; $writer=$null; $bitmap=$null
try {
 Add-Type -AssemblyName System.Runtime.WindowsRuntime
 $null = [Windows.Storage.Streams.InMemoryRandomAccessStream,Windows.Storage.Streams,ContentType=WindowsRuntime]
 $null = [Windows.Storage.Streams.DataWriter,Windows.Storage.Streams,ContentType=WindowsRuntime]
 $null = [Windows.Graphics.Imaging.BitmapDecoder,Windows.Graphics.Imaging,ContentType=WindowsRuntime]
 $null = [Windows.Graphics.Imaging.SoftwareBitmap,Windows.Graphics.Imaging,ContentType=WindowsRuntime]
 $null = [Windows.Media.Ocr.OcrEngine,Windows.Foundation,ContentType=WindowsRuntime]
 $null = [Windows.Media.Ocr.OcrResult,Windows.Foundation,ContentType=WindowsRuntime]
 $method = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.IsGenericMethod -and $_.GetGenericArguments().Length -eq 1 -and $_.GetParameters().Length -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' } | Select-Object -First 1
 if (-not $method) { throw 'Windows OCR bridge is unavailable.' }
 function Wait-WinRT($operation, [Type]$type) {
   $task = $method.MakeGenericMethod($type).Invoke($null, @($operation))
   $task.GetAwaiter().GetResult()
 }
 $bytes = [Convert]::FromBase64String([Console]::In.ReadToEnd().Trim())
 if ($bytes.Length -gt 8388608) { throw 'Screenshot too large for OCR.' }
 $stream = [Windows.Storage.Streams.InMemoryRandomAccessStream]::new()
 $writer = [Windows.Storage.Streams.DataWriter]::new($stream)
 $writer.WriteBytes($bytes)
 $null = Wait-WinRT ($writer.StoreAsync()) ([uint32])
 $null = $writer.DetachStream()
 $writer.Dispose(); $writer=$null
 $stream.Seek(0)
 $decoder = Wait-WinRT ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
 $bitmap = Wait-WinRT ($decoder.GetSoftwareBitmapAsync([Windows.Graphics.Imaging.BitmapPixelFormat]::Bgra8,[Windows.Graphics.Imaging.BitmapAlphaMode]::Premultiplied)) ([Windows.Graphics.Imaging.SoftwareBitmap])
 $engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
 if ($null -eq $engine) { throw 'No Windows OCR language is available.' }
 if ($bitmap.PixelWidth -gt [Windows.Media.Ocr.OcrEngine]::MaxImageDimension -or $bitmap.PixelHeight -gt [Windows.Media.Ocr.OcrEngine]::MaxImageDimension) { throw 'Screenshot exceeds Windows OCR dimensions.' }
 $result = Wait-WinRT ($engine.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult])
 @{ok=$true;text=$result.Text} | ConvertTo-Json -Compress
} catch {
 @{ok=$false;error=$_.Exception.Message} | ConvertTo-Json -Compress
} finally {
 if($writer){$writer.Dispose()}
 if($bitmap){$bitmap.Dispose()}
 if($stream){$stream.Dispose()}
}
