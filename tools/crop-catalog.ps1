# Madeira katalog PDF'larini modellarga ajratadi: assets/doors/<KOD>.jpg va js/catalog.js
param(
  [string]$PdfDir = "C:\Users\majid\Downloads\Telegram Desktop",
  [string]$Site = (Split-Path $PSScriptRoot -Parent),
  [int]$Width = 1000
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime, System.Drawing
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]
$null = [Windows.Data.Pdf.PdfDocument, Windows.Data.Pdf, ContentType = WindowsRuntime]
$null = [Windows.Storage.Streams.InMemoryRandomAccessStream, Windows.Storage.Streams, ContentType = WindowsRuntime]
$ext = [System.WindowsRuntimeSystemExtensions].GetMethods()
$asOp = ($ext | ? { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
$asAct = ($ext | ? { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncAction' })[0]
function Await($op, [Type]$t) { $k = $asOp.MakeGenericMethod($t).Invoke($null, @($op)); $k.Wait(-1) | Out-Null; $k.Result }
function AwaitA($op) { $k = $asAct.Invoke($null, @($op)); $k.Wait(-1) | Out-Null }

function Get-Page($doc, [int]$i) {
  $p = $doc.GetPage($i)
  $o = New-Object Windows.Data.Pdf.PdfPageRenderOptions; $o.DestinationWidth = $Width
  $ms = New-Object Windows.Storage.Streams.InMemoryRandomAccessStream
  AwaitA ($p.RenderToStreamAsync($ms, $o))
  $st = [System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($ms.GetInputStreamAt(0))
  $p.Dispose()
  return [Drawing.Bitmap]::FromStream($st)
}
$jpg = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | ? { $_.MimeType -eq 'image/jpeg' }
$ep = New-Object Drawing.Imaging.EncoderParameters 1
$ep.Param[0] = New-Object Drawing.Imaging.EncoderParameter ([Drawing.Imaging.Encoder]::Quality), 82L
function Save-Crop($bmp, [double]$x0, [double]$y0, [double]$x1, [double]$y1, [string]$file) {
  $r = New-Object Drawing.Rectangle ([int]($x0 * $bmp.Width)), ([int]($y0 * $bmp.Height)), ([int](($x1 - $x0) * $bmp.Width)), ([int](($y1 - $y0) * $bmp.Height))
  $c = $bmp.Clone($r, $bmp.PixelFormat)
  $c.Save($file, $jpg, $ep); $c.Dispose()
}

# kvadrantlar: chap-yuqori, o'ng-yuqori, chap-past, o'ng-past (yorliq va logotipsiz)
$Q = @(@(0.03, 0.075, 0.48, 0.495), @(0.50, 0.075, 0.95, 0.495), @(0.03, 0.535, 0.455, 0.925), @(0.535, 0.535, 0.95, 0.925))
$Q2 = @(@(0.03, 0.20, 0.48, 0.76), @(0.50, 0.20, 0.95, 0.76))        # Premium 46-bet: 2 ta eshik
$Qw = @(@(0.0, 0.06, 0.5, 0.51), @(0.5, 0.06, 1.0, 0.51), @(0.0, 0.53, 0.5, 0.97), @(0.5, 0.53, 1.0, 0.97))  # keng eshiklar

function Codes([string]$col, [int]$n) {
  $c = @()
  switch ($col) {
    'H' { $b = 4 * $n - 3; 0..3 | % { $c += 'H{0:d3}' -f ($b + $_) } }
    'S' { if ($n -le 5) { $b = 4 * $n - 3; 0..3 | % { $c += 'S{0:d3}' -f ($b + $_) } }
          elseif ($n -eq 6) { 0..3 | % { $c += 'S{0:d3}-2' -f (17 + $_) } }
          else { $b = 4 * ($n - 1) - 3; 0..3 | % { $c += 'S{0:d3}' -f ($b + $_) } } }
    'E' { if ($n -le 7) { $b = 4 * $n - 3; 0..3 | % { $c += 'E{0:d3}' -f ($b + $_) } }
          elseif ($n -eq 8) { 0..3 | % { $c += 'E{0:d3}-2' -f (25 + $_) } }
          else { $b = 4 * ($n - 1) - 3; 0..3 | % { $c += 'E{0:d3}' -f ($b + $_) } } }
    'P' { if ($n -le 32) { $b = 4 * $n - 3; 0..3 | % { $c += 'P{0:d3}' -f ($b + $_) } }
          elseif ($n -eq 33) { 0..3 | % { $c += 'P{0:d3}-2' -f (121 + $_) } }
          elseif ($n -eq 34) { 0..3 | % { $c += 'P{0:d3}-2' -f (125 + $_) } }
          elseif ($n -le 45) { $b = 4 * ($n - 2) - 3; 0..3 | % { $c += 'P{0:d3}' -f ($b + $_) } }
          elseif ($n -eq 46) { $c = @('P173', 'P174') }
          else { $c = @('P175', 'P176', 'P177', 'P178') } }
  }
  return $c
}

$out = Join-Path $Site 'assets\doors'; New-Item -ItemType Directory -Force $out | Out-Null
$sets = @(
  @{ file = 'Hi tech Madeira.pdf';  col = 'H'; pages = 8 },
  @{ file = 'Exclusive Madeira.pdf'; col = 'S'; pages = 10 },
  @{ file = 'Prestij Madeira.pdf';   col = 'E'; pages = 16 },
  @{ file = 'Premium Madeira.pdf';   col = 'P'; pages = 47 }
)
$items = New-Object Collections.ArrayList
foreach ($s in $sets) {
  $f = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync((Join-Path $PdfDir $s.file))) ([Windows.Storage.StorageFile])
  $doc = Await ([Windows.Data.Pdf.PdfDocument]::LoadFromFileAsync($f)) ([Windows.Data.Pdf.PdfDocument])
  for ($n = 1; $n -le $s.pages; $n++) {
    $bmp = Get-Page $doc ($n - 1)
    $codes = Codes $s.col $n
    $boxes = $Q
    if ($s.col -eq 'P' -and $n -eq 46) { $boxes = $Q2 }
    if ($s.col -eq 'P' -and $n -eq 47) { $boxes = $Qw }
    for ($i = 0; $i -lt $codes.Count; $i++) {
      $b = $boxes[$i]
      Save-Crop $bmp $b[0] $b[1] $b[2] $b[3] (Join-Path $out ($codes[$i] + '.jpg'))
      $double = ($s.col -eq 'P' -and ($n -ge 21 -and $n -le 47) -and $false)
      [void]$items.Add(@{ code = $codes[$i]; col = $s.col; page = $n })
    }
    if ($s.col -eq 'E' -and $n -eq 16) {
      $k = Get-Page $doc 16
      Save-Crop $k 0.0 0.05 1.0 0.94 (Join-Path $Site 'assets\karniz.jpg'); $k.Dispose()
    }
    $bmp.Dispose()
  }
  "$($s.col): $(($items | ? { $_.col -eq $s.col }).Count)"
}
$lines = $items | % { "  ['{0}','{1}']" -f $_.code, $_.col }
$js = "// Avtomatik yaratilgan: tools/crop-catalog.ps1`n// [kod, kolleksiya]`nwindow.MADEIRA_MODELS = [`n" + ($lines -join ",`n") + "`n];`n"
[IO.File]::WriteAllText((Join-Path $Site 'js\catalog.js'), $js, (New-Object Text.UTF8Encoding $false))
"jami: $($items.Count)"
