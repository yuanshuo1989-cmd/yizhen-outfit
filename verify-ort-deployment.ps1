param(
  [Parameter(Mandatory=$true)][string]$BaseUrl
)
$ErrorActionPreference = 'Stop'
$BaseUrl = $BaseUrl.TrimEnd('/') + '/vendor/onnxruntime/'
$Assets = @(
  @{ Name='ort.min.js'; Kind='js'; Minimum=50000 },
  @{ Name='ort-wasm-simd-threaded.mjs'; Kind='js'; Minimum=10000 },
  @{ Name='ort-wasm-simd-threaded.wasm'; Kind='wasm'; Minimum=5000000 }
)

$Results = @()
foreach ($Asset in $Assets) {
  $Url = $BaseUrl + $Asset.Name
  try {
    $Response = Invoke-WebRequest -UseBasicParsing -Uri $Url -Headers @{ Range='bytes=0-2047' } -TimeoutSec 90
    $Status = [int]$Response.StatusCode
    $Type = [string]$Response.Headers['Content-Type']
    $Range = [string]$Response.Headers['Content-Range']
    $LengthHeader = [string]$Response.Headers['Content-Length']
    $Total = 0
    if ($Range -match '/(\d+)$') { $Total = [int64]$Matches[1] }
    elseif ($LengthHeader -match '^\d+$') { $Total = [int64]$LengthHeader }
    if ($Status -notin @(200,206)) { throw "HTTP $Status" }
    if ($Type -match 'text/html') { throw "HTML response: $Type" }
    if ($Asset.Kind -eq 'js' -and $Type -notmatch 'javascript|ecmascript') { throw "Wrong JavaScript MIME: $Type" }
    if ($Asset.Kind -eq 'wasm' -and $Type -notmatch '^application/wasm') { throw "Wrong WASM MIME: $Type" }
    if ($Total -gt 0 -and $Total -lt $Asset.Minimum) { throw "File too small: $Total bytes" }
    $Results += [pscustomobject]@{ File=$Asset.Name; Status=$Status; ContentType=$Type; TotalBytes=$Total; ContentRange=$Range; Result='PASS' }
  } catch {
    $Results += [pscustomobject]@{ File=$Asset.Name; Status=''; ContentType=''; TotalBytes=''; ContentRange=''; Result=('FAIL: ' + $_.Exception.Message) }
  }
}
$Results | Format-Table -AutoSize
if ($Results.Result -match '^FAIL') { throw 'ORT deployment verification failed. Do not test inference until all three rows pass.' }
Write-Host 'PASS: all three same-origin ORT 1.20.1 resources are reachable with correct MIME.' -ForegroundColor Green
