PowerShell 5.1 downloader fix
============================

The PWA application files are unchanged. Only the ORT downloader was replaced.

Recommended command:

  powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File ".\download-ort-runtime.ps1"

The Chinese-named file is an identical byte-for-byte alias:

  .\download-ort-runtime.ps1
  .\[Chinese filename: download ORT runtime].ps1

Compatibility changes:

- ASCII-only file contents (no Chinese text, smart quotes, em dash, or non-ASCII punctuation).
- CRLF line endings.
- No UTF-8 BOM dependency.
- No double-quoted strings; therefore the reported missing double-quote terminator cannot recur.
- #Requires -Version 5.1.
- No PowerShell 7-only operators or syntax.
- Explicitly closed try/catch/finally blocks and balanced grouping tokens.

Optional parser-only check on Windows:

  validate-powershell51-parser.cmd

That command invokes the installed Windows PowerShell parser without executing the downloader. It prints PASS when no parser errors are found.

Expected downloader output files:

  vendor\onnxruntime\ort.min.js
  vendor\onnxruntime\ort-wasm-simd-threaded.mjs
  vendor\onnxruntime\ort-wasm-simd-threaded.wasm
  vendor\onnxruntime\ort-runtime-manifest.json
