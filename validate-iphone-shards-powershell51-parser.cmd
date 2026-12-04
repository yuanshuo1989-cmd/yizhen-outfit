@echo off
setlocal
set "SCRIPT=%~dp0prepare-iphone-model-shards.ps1"
if not exist "%SCRIPT%" (
  echo FAIL: Script not found: %SCRIPT%
  exit /b 2
)
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -Command "$tokens=$null; $errors=$null; [System.Management.Automation.Language.Parser]::ParseFile($env:SCRIPT,[ref]$tokens,[ref]$errors) | Out-Null; if($errors.Count -gt 0){ $errors | ForEach-Object { Write-Host ('FAIL line {0}, column {1}: {2}' -f $_.Extent.StartLineNumber,$_.Extent.StartColumnNumber,$_.Message) -ForegroundColor Red }; exit 1 } else { Write-Host 'PASS: Windows PowerShell parser found no syntax errors in shard generator.' -ForegroundColor Green; exit 0 }"
set "RC=%ERRORLEVEL%"
exit /b %RC%
