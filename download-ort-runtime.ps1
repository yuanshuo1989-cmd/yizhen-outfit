param([string]$Version = "1.20.1")
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$Target = Join-Path $Root "vendor\onnxruntime"
New-Item -ItemType Directory -Force -Path $Target | Out-Null
$Base = "https://cdn.jsdelivr.net/npm/onnxruntime-web@$Version/dist"
$Files = @("ort.min.js", "ort-wasm-simd-threaded.mjs", "ort-wasm-simd-threaded.wasm")
foreach ($File in $Files) {
  $Out = Join-Path $Target $File
  Write-Host "Downloading $File ..."
  Invoke-WebRequest -UseBasicParsing -Uri "$Base/$File" -OutFile $Out
  if ((Get-Item $Out).Length -lt 1024) { throw "Downloaded file is too small: $Out" }
}
Write-Host "PASS: ONNX Runtime Web $Version is ready in vendor\onnxruntime" -ForegroundColor Green
