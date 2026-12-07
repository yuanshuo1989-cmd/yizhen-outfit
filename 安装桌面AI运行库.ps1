$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$Target = Join-Path $Root 'vendor\onnxruntime'
New-Item -ItemType Directory -Force -Path $Target | Out-Null
$Base = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/'
$Files = @('ort.min.js','ort-wasm-simd-threaded.mjs','ort-wasm-simd-threaded.wasm')
foreach ($File in $Files) {
  $Out = Join-Path $Target $File
  Write-Host "Downloading $File ..."
  Invoke-WebRequest -UseBasicParsing -Uri ($Base + $File) -OutFile $Out
  if ((Get-Item $Out).Length -lt 1000) { throw "Downloaded file is too small: $File" }
}
Write-Host ''
Write-Host 'ORT runtime is ready. No Python was used.' -ForegroundColor Green
