#Requires -Version 5.1
# Windows PowerShell 5.1 compatible. This file intentionally uses ASCII only.
[CmdletBinding()]
param(
    [string]$ModelPath,
    [ValidateRange(1, 8)]
    [int]$PartSizeMiB = 4
)

Set-StrictMode -Version 2.0
$ErrorActionPreference = 'Stop'

$ScriptFile = $MyInvocation.MyCommand.Path
if ([string]::IsNullOrWhiteSpace($ScriptFile)) {
    throw 'Cannot determine the shard generator script path. Run this script with powershell.exe -File.'
}
$ScriptDirectory = Split-Path -Parent $ScriptFile
if ([string]::IsNullOrWhiteSpace($ScriptDirectory)) {
    throw ('Cannot determine the shard generator directory from: {0}' -f $ScriptFile)
}
if ([string]::IsNullOrWhiteSpace($ModelPath)) {
    $ModelPath = Join-Path -Path $ScriptDirectory -ChildPath 'models\mobileclip2-s0\vision_model.onnx'
}

$MinimumModelBytes = 30 * 1024 * 1024
$MaximumModelBytes = 160 * 1024 * 1024
$PartSizeBytes = $PartSizeMiB * 1024 * 1024
$ModelItem = Get-Item -LiteralPath $ModelPath -ErrorAction Stop
if ($ModelItem.PSIsContainer) {
    throw ('ModelPath points to a directory, not vision_model.onnx: {0}' -f $ModelPath)
}
if ($ModelItem.Name -ne 'vision_model.onnx') {
    throw ('Model filename must be vision_model.onnx, found: {0}' -f $ModelItem.Name)
}
$ModelBytes = [long]$ModelItem.Length
if ($ModelBytes -lt $MinimumModelBytes -or $ModelBytes -gt $MaximumModelBytes) {
    throw ('Model size is outside the safe MobileCLIP2-S0 range. Found {0} bytes; allowed {1} to {2}: {3}' -f $ModelBytes, $MinimumModelBytes, $MaximumModelBytes, $ModelPath)
}
$ModelHash = (Get-FileHash -LiteralPath $ModelPath -Algorithm SHA256).Hash.ToLowerInvariant()
if ($ModelHash -notmatch '^[0-9a-f]{64}$') {
    throw ('Could not calculate a valid model SHA256: {0}' -f $ModelHash)
}
$PrefixStream = [System.IO.File]::OpenRead($ModelPath)
try {
    $FirstByte = $PrefixStream.ReadByte()
}
finally {
    $PrefixStream.Dispose()
}
if ($FirstByte -ne 8) {
    throw ('Model does not have the expected ONNX ModelProto prefix byte 0x08. Found 0x{0:X2}: {1}' -f $FirstByte, $ModelPath)
}
Write-Host ('Source model: {0}' -f $ModelPath)
Write-Host ('Source bytes: {0}' -f $ModelBytes)
Write-Host ('Source SHA256: {0}' -f $ModelHash)
$ModelDirectory = $ModelItem.DirectoryName
$FinalPartDirectory = Join-Path -Path $ModelDirectory -ChildPath 'vision_model.parts'
$ManifestPath = Join-Path -Path $ModelDirectory -ChildPath 'vision_model.parts.json'
$WorkName = '.vision_model.parts-' + [Guid]::NewGuid().ToString('N')
$WorkDirectory = Join-Path -Path $ModelDirectory -ChildPath $WorkName
$ManifestTempPath = Join-Path -Path $ModelDirectory -ChildPath ($WorkName + '.json')

New-Item -ItemType Directory -Force -Path $WorkDirectory | Out-Null
$Parts = @()
$InputStream = $null

try {
    $InputStream = [System.IO.File]::OpenRead($ModelPath)
    $Index = 0

    while ($InputStream.Position -lt $InputStream.Length) {
        $Remaining = $InputStream.Length - $InputStream.Position
        $CurrentLength = [int][Math]::Min([long]$PartSizeBytes, $Remaining)
        $Buffer = New-Object byte[] $CurrentLength
        $Offset = 0

        while ($Offset -lt $CurrentLength) {
            $Read = $InputStream.Read($Buffer, $Offset, $CurrentLength - $Offset)
            if ($Read -le 0) {
                throw ('Unexpected end of model while reading part {0}' -f $Index)
            }
            $Offset += $Read
        }

        $PartName = 'part-{0:D3}.bin' -f $Index
        $PartPath = Join-Path -Path $WorkDirectory -ChildPath $PartName
        [System.IO.File]::WriteAllBytes($PartPath, $Buffer)
        $PartHash = (Get-FileHash -LiteralPath $PartPath -Algorithm SHA256).Hash.ToLowerInvariant()
        $Parts += [ordered]@{
            file = 'vision_model.parts/' + $PartName
            bytes = $CurrentLength
            sha256 = $PartHash
        }
        Write-Host ('Prepared {0}: {1} bytes' -f $PartName, $CurrentLength)
        $Index += 1
    }
}
catch {
    Remove-Item -LiteralPath $WorkDirectory -Recurse -Force -ErrorAction SilentlyContinue
    throw
}
finally {
    if ($null -ne $InputStream) {
        $InputStream.Dispose()
    }
}

$TotalPartBytes = 0
foreach ($Part in $Parts) {
    $TotalPartBytes += [long]$Part.bytes
}
if ($TotalPartBytes -ne $ModelBytes) {
    throw ('Generated part total mismatch. Source has {0} bytes, parts have {1}' -f $ModelBytes, $TotalPartBytes)
}
$ModelItemAfterSplit = Get-Item -LiteralPath $ModelPath -ErrorAction Stop
$ModelHashAfterSplit = (Get-FileHash -LiteralPath $ModelPath -Algorithm SHA256).Hash.ToLowerInvariant()
if ([long]$ModelItemAfterSplit.Length -ne $ModelBytes -or $ModelHashAfterSplit -ne $ModelHash) {
    throw ('Source model changed while shards were generated. Before: {0} bytes / {1}; after: {2} bytes / {3}' -f $ModelBytes, $ModelHash, $ModelItemAfterSplit.Length, $ModelHashAfterSplit)
}

$Manifest = [ordered]@{
    format = 'yizhen-onnx-shards-v1'
    version = 1
    model = 'vision_model.onnx'
    totalBytes = $ModelBytes
    sha256 = $ModelHash
    partSize = $PartSizeBytes
    parts = $Parts
}
$ManifestJson = $Manifest | ConvertTo-Json -Depth 6
$Utf8NoBom = New-Object -TypeName System.Text.UTF8Encoding -ArgumentList $false
[System.IO.File]::WriteAllText($ManifestTempPath, $ManifestJson, $Utf8NoBom)

try {
    $Parsed = Get-Content -LiteralPath $ManifestTempPath -Raw | ConvertFrom-Json
    if ($Parsed.parts.Count -ne $Parts.Count) {
        throw 'Manifest part count failed validation after JSON serialization.'
    }
    if ([long]$Parsed.totalBytes -ne $ModelBytes -or ([string]$Parsed.sha256).ToLowerInvariant() -ne $ModelHash) {
        throw 'Manifest model size or SHA256 failed validation after JSON serialization.'
    }

    if (Test-Path -LiteralPath $FinalPartDirectory) {
        Remove-Item -LiteralPath $FinalPartDirectory -Recurse -Force
    }
    if (Test-Path -LiteralPath $ManifestPath) {
        Remove-Item -LiteralPath $ManifestPath -Force
    }
    Move-Item -LiteralPath $WorkDirectory -Destination $FinalPartDirectory
    Move-Item -LiteralPath $ManifestTempPath -Destination $ManifestPath
}
catch {
    Remove-Item -LiteralPath $WorkDirectory -Recurse -Force -ErrorAction SilentlyContinue
    Remove-Item -LiteralPath $ManifestTempPath -Force -ErrorAction SilentlyContinue
    throw
}

Write-Host ('PASS: Generated {0} static model parts.' -f $Parts.Count) -ForegroundColor Green
Write-Host ('Manifest: {0}' -f $ManifestPath) -ForegroundColor Cyan
Write-Host ('Parts: {0}' -f $FinalPartDirectory) -ForegroundColor Cyan
Write-Host 'Keep vision_model.onnx for desktop. Deploy the manifest and every .bin part for iPhone.' -ForegroundColor Cyan
