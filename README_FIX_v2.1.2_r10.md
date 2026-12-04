# Yizhen 的每天穿搭 v2.1.2 — 2026-12-04-r10

本包不包含 `vision_model.onnx`，也不包含由它生成的模型分片。继续保留仓库中的：

```text
models/mobileclip2-s0/vision_model.onnx
```

## 本次确定性问题

iPhone OS 18.7 / Safari WebKit 对模型正文请求得到：

- HTTP 200；
- `Content-Length: 42303586`；
- `Accept-Ranges: bytes`，但没有 `Content-Range`；
- `Content-Encoding: gzip`；
- Range 请求仍返回完整响应；
- URL 直传和单次 `fetch → arrayBuffer()` 均以 `TypeError: Load failed` 失败。

这份早期网络诊断记录的是线上旧响应；用户当前实际使用的本地 MobileCLIP2-S0 `vision_model.onnx` 为 45,555,784 字节。GitHub Pages 的单个大型 gzip 响应不能作为可靠的 iPhone 传输路径。r10 保留电脑端原来的 `vision_model.onnx` 路径，只为 iPhone 增加静态分片。

## r10 的 iPhone 加载路径

1. 读取同源 `models/mobileclip2-s0/vision_model.parts.json`。
2. 按顺序逐个读取约 4 MiB 的 `.bin` 分片。
3. 最终缓冲区大小读取 manifest 的实际 `totalBytes`；当前模型为45,555,784字节。每次只额外保留当前一个分片。
4. 校验清单格式、安全大小范围、manifest整文件SHA-256、分片顺序、每片字节数和每片SHA-256；组装时增量计算整文件SHA-256并与manifest比较。
5. 组装完成后，以 ORT 1.20.1 WASM 单线程配置初始化 Session。
6. 初始化成功后复用 Session；分片不进入 Service Worker 或 Cache Storage。

如果清单尚未部署，r10 仍会回退到 r9 的 URL 直传/有上限单文件读取路径，并在失败诊断中明确提示生成分片。清单已存在但无效、缺片、大小错误或哈希错误时不会伪装成普通识别失败。

## 生成分片（必须在仓库根目录执行）

确保原模型存在后运行：

```powershell
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File .\prepare-iphone-model-shards.ps1
```

修复版不会在 `param()` 默认值中读取 `$PSScriptRoot`。脚本进入主体后通过正在执行的脚本路径确定目录，再默认查找与脚本同目录下的：

```text
models\mobileclip2-s0\vision_model.onnx
```

因此命令可以从任意当前工作目录调用脚本；默认模型位置始终相对于脚本文件，而不是 PowerShell 当前目录。

也可以运行同内容中文别名：

```powershell
powershell -ExecutionPolicy Bypass -File ".\生成iPhone模型分片.ps1"
```

脚本不会删除完整性保护，也不会继续使用旧版固定大小/哈希。它会：

- 要求文件名为 `vision_model.onnx`；
- 要求文件处于30–160 MiB安全范围并具有ONNX ModelProto前缀；
- 从实际文件读取 `totalBytes`；
- 对实际文件计算SHA-256；
- 按默认4 MiB生成分片并计算每片SHA-256；
- 分片后再次检查源文件大小和SHA-256没有变化；
- 将实际大小、整文件哈希和各分片校验值写入manifest。

当前45,555,784字节模型会生成11片。

脚本保留原始 `vision_model.onnx`，并生成：

```text
models/mobileclip2-s0/vision_model.parts.json
models/mobileclip2-s0/vision_model.parts/part-000.bin
...
models/mobileclip2-s0/vision_model.parts/part-010.bin
```

脚本为 ASCII、CRLF、无 BOM，并只使用 Windows PowerShell 5.1 语法。可先运行：

```bat
validate-iphone-shards-powershell51-parser.cmd
```

## 部署后验证

先验证 ORT：

```powershell
.\verify-ort-deployment.ps1 -BaseUrl "https://yuanshuo1989-cmd.github.io/yizhen-outfit"
```

再验证分片清单和全部 11 个分片 URL：

```powershell
.\verify-iphone-model-shards.ps1 -BaseUrl "https://yuanshuo1989-cmd.github.io/yizhen-outfit"
```

也可使用 `验证iPhone模型分片部署.ps1`。然后打开 App 的“设置 → 检查”，应同时显示：

- 单文件模型可访问；
- iPhone 分片清单正常（当前模型11片，约43.4 MiB）；
- ORT 1.20.1 JS/MJS/WASM 三项正常。

## 新增诊断阶段与错误码

阶段：

- `ios-shard-manifest`
- `ios-shard-fetch`
- `ios-shard-assemble`
- `ios-shard-session`

错误码：

- `MODEL_SHARD_MANIFEST_FAILED`
- `MODEL_SHARD_MANIFEST_MISSING`
- `MODEL_SHARD_MANIFEST_INVALID`
- `MODEL_SHARD_FETCH_FAILED`
- `MODEL_SHARD_SIZE_MISMATCH`
- `MODEL_SHARD_HASH_MISMATCH`
- `MODEL_SHARD_ASSEMBLY_FAILED`
- `WASM_RUNTIME_FAILED`（正文已组装、失败发生在 ONNX/WASM 初始化）

每个网络错误继续保留 HTTP status、Content-Type、Content-Length、Content-Range、Content-Encoding、最终 URL 和原始异常。

## 保持不变

- 电脑端继续加载 `models/mobileclip2-s0/vision_model.onnx`，不读取分片清单；
- 模型和推理算法不变；
- ORT 1.20.1 JS/MJS/WASM 三项同源策略不变；
- 32张参考图、类别/颜色/命名规则不变；
- 天气、衣柜、评分、备份、拍照/相册和其它 UI 交互不变。
