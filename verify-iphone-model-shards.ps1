#Requires -Version 5.1
param(
    [Parameter(Mandatory = $true)]
    [string]$BaseUrl
)

Set-StrictMode -Version 2.0
$ErrorActionPreference = 'Stop'
$MinimumModelBytes = 30 * 1024 * 1024
$MaximumModelBytes = 160 * 1024 * 1024
$ModelBase = $BaseUrl.TrimEnd('/') + '/models/mobileclip2-s0/'
$ManifestUrl = $ModelBase + 'vision_model.parts.json'

Write-Host ('Checking {0}' -f $ManifestUrl)
$ManifestResponse = Invoke-WebRequest -UseBasicParsing -Uri $ManifestUrl -TimeoutSec 60
$Manifest = $ManifestResponse.Content | ConvertFrom-Json
if ($Manifest.format -ne 'yizhen-onnx-bmp-shards-v2' -or [int]$Manifest.version -ne 2) {
    throw 'Shard manifest must use yizhen-onnx-bmp-shards-v2 version 2. Regenerate old .bin shards.'
}
if ($Manifest.transport -ne 'bmp-rgb24-raw-sequential') {
    throw ('Shard manifest transport is invalid: {0}' -f $Manifest.transport)
}
$ManifestBytes = [long]$Manifest.totalBytes
$ManifestSha256 = ([string]$Manifest.sha256).ToLowerInvariant()
$ManifestPartSize = [long]$Manifest.partSize
if ($ManifestBytes -lt $MinimumModelBytes -or $ManifestBytes -gt $MaximumModelBytes) {
    throw ('Shard manifest totalBytes is outside the safe range: {0}' -f $ManifestBytes)
}
if ($ManifestSha256 -notmatch '^[0-9a-f]{64}$') {
    throw ('Shard manifest SHA256 is invalid: {0}' -f $ManifestSha256)
}
if ($ManifestPartSize -lt 262144 -or $ManifestPartSize -gt 8388608) {
    throw ('Shard manifest partSize is invalid: {0}' -f $ManifestPartSize)
}
$ExpectedPartCount = [int][Math]::Ceiling($ManifestBytes / [double]$ManifestPartSize)
if ($Manifest.parts.Count -ne $ExpectedPartCount) {
    throw ('Shard count mismatch. Expected {0}, found {1}' -f $ExpectedPartCount, $Manifest.parts.Count)
}
Write-Host ('Manifest model: {0} bytes, SHA256 {1}' -f $ManifestBytes, $ManifestSha256) -ForegroundColor Cyan

$Index = 0
$Total = 0
foreach ($Part in $Manifest.parts) {
    $ExpectedName = 'vision_model.parts/part-{0:D3}.bmp' -f $Index
    if ([string]$Part.file -ne $ExpectedName) {
        throw ('Unexpected part path at index {0}: {1}' -f $Index, $Part.file)
    }
    $PartBytes = [long]$Part.bytes
    $PartSha256 = ([string]$Part.sha256).ToLowerInvariant()
    $TransportBytes = [long]$Part.transportBytes
    $ExpectedPartBytes = if ($Index -eq ($ExpectedPartCount - 1)) { $ManifestBytes - ($ManifestPartSize * $Index) } else { $ManifestPartSize }
    if ($PartBytes -ne $ExpectedPartBytes) {
        throw ('Part size in manifest is invalid for {0}. Expected {1}, found {2}' -f $Part.file, $ExpectedPartBytes, $PartBytes)
    }
    if ($PartSha256 -notmatch '^[0-9a-f]{64}$') {
        throw ('Part SHA256 is invalid for {0}: {1}' -f $Part.file, $PartSha256)
    }
    if ($TransportBytes -lt ($PartBytes + 54) -or $TransportBytes -gt ($PartBytes + 3125)) {
        throw ('BMP transportBytes is invalid for {0}: {1}' -f $Part.file, $TransportBytes)
    }
    $PartUrl = $ModelBase + [string]$Part.file
    $Response = Invoke-WebRequest -UseBasicParsing -Method Head -Uri $PartUrl -TimeoutSec 60
    $LengthHeader = $Response.Headers['Content-Length']
    if ($null -ne $LengthHeader -and [long]$LengthHeader -ne $TransportBytes) {
        throw ('Part Content-Length mismatch for {0}. Expected BMP transport {1}, found {2}' -f $Part.file, $TransportBytes, $LengthHeader)
    }
    $ContentType = [string]$Response.Headers['Content-Type']
    $ContentEncoding = [string]$Response.Headers['Content-Encoding']
    if ($ContentType -notmatch '(?i)image/(x-ms-)?bmp') {
        throw ('Part MIME must be image/bmp for {0}, found: {1}' -f $Part.file, $ContentType)
    }
    if (-not [string]::IsNullOrWhiteSpace($ContentEncoding) -and $ContentEncoding -notmatch '(?i)^identity$') {
        throw ('Part must not use Content-Encoding for {0}, found: {1}' -f $Part.file, $ContentEncoding)
    }
    $Total += [long]$Part.bytes
    Write-Host ('PASS {0}: HTTP {1}, {2} model bytes, {3} BMP bytes, {4}, no gzip' -f $Part.file, $Response.StatusCode, $Part.bytes, $TransportBytes, $ContentType) -ForegroundColor Green
    $Index += 1
}

if ($Total -ne $ManifestBytes) {
    throw ('Part total mismatch. Manifest has {0}, parts have {1}' -f $ManifestBytes, $Total)
}
Write-Host ('PASS: {0} deployed parts, {1} total bytes.' -f $Index, $Total) -ForegroundColor Green
