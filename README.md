# Yizhen 的每天穿搭 — v2.2.1（2026-12-07，不含模型文件）

本包包含 PWA 程序、32 张本地衣物参考图和既有 iPhone/ONNX Runtime 部署脚本。为保持仓库与升级包轻量，本包不包含 `vision_model.onnx`，也不包含由它生成的 BMP 模型分片。

## v2.2.1 改动

- 桌面端继续使用 `models/mobileclip2-s0/vision_model.onnx` 和 MobileCLIP2-S0 本地参考库。
- 桌面识别会先估计照片边缘背景颜色，找到中央衣物主体包络，裁切并把背景相似像素淡化为白色，再执行颜色、风格和类别识别。
- iPhone 保持 v2.1.2 r10 的既有低内存识别、BMP 分片和回退链，不改动模型加载方式。
- 桌面端和 iPhone 端的“主要颜色”均为下拉选择，无需手动输入。
- “衣物名称”为只读自动字段；选择类别或主要颜色后立即更新。
- 命名格式为 `类别（偏颜色）`。存在两种达到既有阈值的有效颜色时仍显示 `类别（偏颜色1/颜色2色）`。
- 天气、衣柜、评分、拍照/相册、导入导出、IndexedDB 名称及版本保持兼容。

## 使用前必须保留模型

把已有 `vision_model.onnx` 保持原名放在：

```text
models/mobileclip2-s0/vision_model.onnx
```

如果仓库已经有模型，请在覆盖程序文件时保留它。电脑端继续直接读取该文件。

## iPhone 分片

沿用现有分片即可。若模型文件变更或分片缺失，在仓库根目录执行：

```powershell
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File .\prepare-iphone-model-shards.ps1
```

脚本会保留原始模型，并生成：

```text
models/mobileclip2-s0/vision_model.parts.json
models/mobileclip2-s0/vision_model.parts/part-000.bmp ...
```

## 部署

1. 先在旧版“设置”中导出 JSON 备份。
2. 把本文件夹内的所有内容复制到 GitHub Desktop clone 的仓库根目录并覆盖同名文件；不要再套一层文件夹。
3. 保留已有 `models/mobileclip2-s0/vision_model.onnx`、有效分片和 `vendor/onnxruntime/` 运行库。
4. Commit 并 Push，等待 GitHub Pages 完成。
5. 打开 `你的Pages地址/version.json`，确认 `version` 为 `2.2.1`、`cacheRevision` 为 `2026-12-07-v2.2.1`。
6. 刷新网页一次并关闭重开；主屏幕 PWA 也关闭重开一次。
7. 在“设置”点“检查”，确认桌面模型、iPhone 分片和 ORT 资源均正常。

升级不会主动清除衣柜和记录；保持相同网站地址即可继续使用原数据。
