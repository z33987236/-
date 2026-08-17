$ErrorActionPreference = "Stop"

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$jsxScript = Join-Path $scriptDir "create-pixel-perfect-editable-homepage-psd-ascii.jsx"
$reference = Join-Path $scriptDir "platform-homepage-reference.png"
$runDir = Join-Path ([Environment]::GetFolderPath("MyDocuments")) "photoshop-psdgen-run"
$runJsxScript = Join-Path $runDir "create-pixel-perfect-editable-homepage-psd.jsx"
$runReference = Join-Path $runDir "platform-homepage-reference.png"
$runPsd = Join-Path $runDir "homepage-pixel-perfect-editable.psd"
$runPng = Join-Path $runDir "homepage-pixel-perfect-editable-preview.png"
$runLog = Join-Path $runDir "homepage-psd-script-error.log"
$finalPsd = Join-Path $scriptDir "homepage-pixel-perfect-editable.psd"
$finalPng = Join-Path $scriptDir "homepage-pixel-perfect-editable-preview.png"
$finalLog = Join-Path $scriptDir "homepage-psd-script-error.log"

if (-not (Test-Path -LiteralPath $jsxScript)) {
  throw "Photoshop JSX script not found: $jsxScript"
}

if (-not (Test-Path -LiteralPath $reference)) {
  throw "Reference image not found: $reference"
}

New-Item -ItemType Directory -Force -Path $runDir | Out-Null
Copy-Item -LiteralPath $jsxScript -Destination $runJsxScript -Force
Copy-Item -LiteralPath $reference -Destination $runReference -Force
Remove-Item -LiteralPath $runPsd,$runPng,$runLog -Force -ErrorAction SilentlyContinue

$photoshopExeCandidates = @(
  "C:\Program Files\Adobe\Adobe Photoshop 2020\Photoshop.exe",
  "C:\Program Files\Adobe\Adobe Photoshop (Beta)\Photoshop.exe"
)

try {
  $photoshop = New-Object -ComObject Photoshop.Application
  $photoshop.Visible = $true
  $photoshop.DoJavaScriptFile($runJsxScript)
  Write-Host "Done. Photoshop script executed through COM."
} catch {
  Write-Host "COM launch failed. Trying Photoshop.exe fallback..."
  $photoshopExe = $photoshopExeCandidates | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
  if (-not $photoshopExe) {
    throw "Photoshop.exe not found in expected Adobe install paths."
  }
  $argsText = "`"$runJsxScript`""
  Write-Host "Launching:"
  Write-Host $photoshopExe
  Write-Host $argsText
  Start-Process -FilePath $photoshopExe -ArgumentList $argsText -Wait
  Write-Host "Done. Photoshop script launched through Photoshop.exe."
}

$deadline = (Get-Date).AddMinutes(3)
while ((Get-Date) -lt $deadline) {
  if ((Test-Path -LiteralPath $runPsd) -or (Test-Path -LiteralPath $runLog)) {
    break
  }
  Start-Sleep -Seconds 2
}

if (Test-Path -LiteralPath $runPsd) {
  Copy-Item -LiteralPath $runPsd -Destination $finalPsd -Force
}
if (Test-Path -LiteralPath $runPng) {
  Copy-Item -LiteralPath $runPng -Destination $finalPng -Force
}
if (Test-Path -LiteralPath $runLog) {
  Copy-Item -LiteralPath $runLog -Destination $finalLog -Force
}

Write-Host "Please check the output PSD and preview PNG in:"
Write-Host $scriptDir
Write-Host "PSD: homepage-pixel-perfect-editable.psd"
Write-Host "PNG: homepage-pixel-perfect-editable-preview.png"
Write-Host "Run dir:"
Write-Host $runDir
