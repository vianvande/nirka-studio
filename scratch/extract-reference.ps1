Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]
$null = [Windows.Media.Editing.MediaClip, Windows.Media.Editing, ContentType = WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics.Imaging, ContentType = WindowsRuntime]
function Await-Result($operation, $resultType) {
  $method = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.IsGenericMethod } | Select-Object -First 1
  $task = $method.MakeGenericMethod($resultType).Invoke($null, @($operation))
  $task.Wait()
  $task.Result
}
$videoFile = Await-Result ([Windows.Storage.StorageFile]::GetFileFromPathAsync('C:\Users\oktavian\Videos\Captures\Tellet_ AI research interviews _ Consumer insight. Cheaper. Faster. Deeper. - Google Chrome 2026-10-17 18-29-39.mp4')) ([Windows.Storage.StorageFile])
$clip = Await-Result ([Windows.Media.Editing.MediaClip]::CreateFromFileAsync($videoFile)) ([Windows.Media.Editing.MediaClip])
$composition = New-Object Windows.Media.Editing.MediaComposition
$composition.Clips.Add($clip)
Write-Output ('Duration: ' + $clip.OriginalDuration.TotalSeconds)
foreach ($seconds in @(0,5,10,15,20,30,45,60)) {
 if ($seconds -ge $clip.OriginalDuration.TotalSeconds) { continue }
 $stream = Await-Result ($composition.GetThumbnailAsync([TimeSpan]::FromSeconds($seconds), 960, 540, [Windows.Media.Editing.VideoFramePrecision]::NearestFrame)) ([Windows.Storage.Streams.ImageStream])
 $reader = [System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($stream)
 $output = [System.IO.File]::Create(('C:\Data\web\nirka-studio\scratch\tellet-frame-' + $seconds + '.jpg'))
 $reader.CopyTo($output)
 $output.Dispose()
 $reader.Dispose()
}
