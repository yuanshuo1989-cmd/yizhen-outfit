#Requires -Version 5.1
# Windows PowerShell 5.1 compatible. This file intentionally uses ASCII only.
Set-StrictMode -Version 2.0
$ErrorActionPreference = 'Stop'

$OrtVersion = '1.20.1'
$Destination = Join-Path -Path $PSScriptRoot -ChildPath 'vendor\onnxruntime'
$TempName = 'yizhen-ort-' + [Guid]::NewGuid().ToString('N')
$TempRoot = Join-Path -Path ([System.IO.Path]::GetTempPath()) -ChildPath $TempName

$Sources = @(
    ('https://registry.npmmirror.com/onnxruntime-web/{0}/files/dist/' -f $OrtVersion),
    ('https://cdn.jsdelivr.net/npm/onnxruntime-web@{0}/dist/' -f $OrtVersion),
    ('https://unpkg.com/onnxruntime-web@{0}/dist/' -f $OrtVersion),
    ('https://cdnjs.cloudflare.com/ajax/libs/onnxruntime-web/{0}/' -f $OrtVersion)
)

$RequiredFiles = @(
    @{ Name = 'ort.min.js'; MinimumBytes = 50000; Kind = 'JavaScript' },
    @{ Name = 'ort-wasm-simd-threaded.mjs'; MinimumBytes = 10000; Kind = 'JavaScript' },
    @{ Name = 'ort-wasm-simd-threaded.wasm'; MinimumBytes = 5000000; Kind = 'Wasm' }
)

function Test-JavaScriptFile {
    param([Parameter(Mandatory = $true)][string]$Path)

    $Text = [System.IO.File]::ReadAllText($Path)
    $ReadLength = [Math]::Min(512, $Text.Length)
    $Prefix = $Text.Substring(0, $ReadLength)

    if ($Prefix -match '^\s*<(!doctype|html)') {
        throw ('HTML was returned instead of JavaScript: {0}' -f $Path)
    }
}

function Test-WasmFile {
    param([Parameter(Mandatory = $true)][string]$Path)

    $Stream = [System.IO.File]::OpenRead($Path)
    try {
        $Magic = New-Object byte[] 4
        $Count = $Stream.Read($Magic, 0, 4)
        $Valid = ($Count -eq 4) -and
            ($Magic[0] -eq 0) -and
            ($Magic[1] -eq 97) -and
            ($Magic[2] -eq 115) -and
            ($Magic[3] -eq 109)
        if (-not $Valid) {
            throw ('Invalid WASM magic bytes: {0}' -f $Path)
        }
    }
    finally {
        $Stream.Dispose()
    }
}

function Get-AttemptDirectoryName {
    param([Parameter(Mandatory = $true)][string]$Value)

    $Bytes = [System.Text.Encoding]::UTF8.GetBytes($Value)
    $Name = [Convert]::ToBase64String($Bytes)
    $Name = $Name.Replace('/', '_').Replace('+', '-').TrimEnd('=')
    return $Name
}

New-Item -ItemType Directory -Force -Path $TempRoot | Out-Null
$SelectedSource = $null

try {
    foreach ($BaseUrl in $Sources) {
        $AttemptName = Get-AttemptDirectoryName -Value $BaseUrl
        $AttemptDirectory = Join-Path -Path $TempRoot -ChildPath $AttemptName
        New-Item -ItemType Directory -Force -Path $AttemptDirectory | Out-Null

        try {
            Write-Host ('Trying complete ONNX Runtime Web {0} triplet from {1}' -f $OrtVersion, $BaseUrl)

            foreach ($FileInfo in $RequiredFiles) {
                $Target = Join-Path -Path $AttemptDirectory -ChildPath $FileInfo.Name
                $Uri = $BaseUrl + $FileInfo.Name
                Invoke-WebRequest -UseBasicParsing -Uri $Uri -OutFile $Target -TimeoutSec 300

                $Size = (Get-Item -LiteralPath $Target).Length
                if ($Size -lt $FileInfo.MinimumBytes) {
                    throw ('{0} is too small: {1} bytes' -f $FileInfo.Name, $Size)
                }

                if ($FileInfo.Kind -eq 'JavaScript') {
                    Test-JavaScriptFile -Path $Target
                }
                else {
                    Test-WasmFile -Path $Target
                }
            }

            $SelectedSource = $BaseUrl
            New-Item -ItemType Directory -Force -Path $Destination | Out-Null
            foreach ($FileInfo in $RequiredFiles) {
                $SourcePath = Join-Path -Path $AttemptDirectory -ChildPath $FileInfo.Name
                $DestinationPath = Join-Path -Path $Destination -ChildPath $FileInfo.Name
                Copy-Item -LiteralPath $SourcePath -Destination $DestinationPath -Force
            }
            break
        }
        catch {
            $WarningMessage = 'Source failed as a complete triplet: {0} - {1}' -f $BaseUrl, $_.Exception.Message
            Write-Warning $WarningMessage
            Remove-Item -LiteralPath $AttemptDirectory -Recurse -Force -ErrorAction SilentlyContinue
        }
    }

    if (-not $SelectedSource) {
        throw 'Failed to download the complete matching ORT 1.20.1 JS/MJS/WASM triplet from every source.'
    }

    $ManifestFiles = @()
    foreach ($FileInfo in $RequiredFiles) {
        $FilePath = Join-Path -Path $Destination -ChildPath $FileInfo.Name
        $Hash = Get-FileHash -LiteralPath $FilePath -Algorithm SHA256
        $ManifestFiles += [ordered]@{
            name = $FileInfo.Name
            bytes = (Get-Item -LiteralPath $FilePath).Length
            sha256 = $Hash.Hash.ToLowerInvariant()
        }
    }

    $Manifest = [ordered]@{
        package = 'onnxruntime-web'
        version = $OrtVersion
        sourceBase = $SelectedSource
        downloadedAt = (Get-Date).ToUniversalTime().ToString('o')
        files = $ManifestFiles
    }

    $ManifestPath = Join-Path -Path $Destination -ChildPath 'ort-runtime-manifest.json'
    $ManifestJson = $Manifest | ConvertTo-Json -Depth 5
    $Utf8NoBom = New-Object -TypeName System.Text.UTF8Encoding -ArgumentList $false
    [System.IO.File]::WriteAllText($ManifestPath, $ManifestJson, $Utf8NoBom)

    Write-Host ('ONNX Runtime Web {0} matching triplet is ready from one source.' -f $OrtVersion) -ForegroundColor Green
    Get-ChildItem -LiteralPath $Destination | Select-Object Name, Length
    Write-Host 'Deploy all three files and ort-runtime-manifest.json to GitHub Pages.' -ForegroundColor Cyan
}
finally {
    Remove-Item -LiteralPath $TempRoot -Recurse -Force -ErrorAction SilentlyContinue
}
