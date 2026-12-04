$ErrorActionPreference = 'Stop'
$Version = '1.20.1'
$Dest = Join-Path $PSScriptRoot 'vendor\onnxruntime'
New-Item -ItemType Directory -Force -Path $Dest | Out-Null

$Sources = @(
  "https://registry.npmmirror.com/onnxruntime-web/$Version/files/dist/",
  "https://cdn.jsdelivr.net/npm/onnxruntime-web@$Version/dist/",
  "https://unpkg.com/onnxruntime-web@$Version/dist/"
)
$Files = @(
  @{ Name = 'ort.min.js'; Minimum = 50000 },
  @{ Name = 'ort-wasm-simd-threaded.wasm'; Minimum = 5000000 }
)

foreach ($File in $Files) {
  $Target = Join-Path $Dest $File.Name
  $Downloaded = $false
  foreach ($Base in $Sources) {
    try {
      Write-Host "Downloading $($File.Name) from $Base"
      Invoke-WebRequest -UseBasicParsing -Uri ($Base + $File.Name) -OutFile $Target -TimeoutSec 180
      $Size = (Get-Item $Target).Length
      if ($Size -lt $File.Minimum) { throw "File too small: $Size bytes" }
      $Downloaded = $true
      break
    } catch {
      Write-Warning $_.Exception.Message
      Remove-Item $Target -Force -ErrorAction SilentlyContinue
    }
  }
  if (-not $Downloaded) { throw "Failed to download $($File.Name) from all fixed-version sources." }
}

Write-Host 'ONNX Runtime Web 1.20.1 assets are ready:' -ForegroundColor Green
Get-ChildItem $Dest | Select-Object Name, Length
