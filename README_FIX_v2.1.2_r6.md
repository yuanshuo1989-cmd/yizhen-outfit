# Yizhen 的每天穿搭 v2.1.2 — 2026-12-04-r6

本包不包含约 40 MB 的 `vision_model.onnx`。继续保留仓库中的 `models/mobileclip2-s0/vision_model.onnx`。

## iPhone 问题定位

设置页“检查视觉模型”使用 HEAD 请求，只能证明 URL 可访问及服务器报告的大小；它不代表 iPhone 已经完整读取模型、完成 ONNX 解析或成功建立 WASM Session。

r5 的实际识别路径会：

1. 让 Service Worker 获取模型响应并克隆一份到 Cache Storage；
2. 页面把网络流保存为多个 chunk；
3. 再拼出一个完整 ArrayBuffer；
4. ONNX Runtime 把模型装入 WASM 内存。

在 iPhone Safari/PWA 中，这会形成多份约 40 MB 数据及额外 WASM 内存峰值。r5 的“30 秒无下载进展”计时器还可能在 Safari 暂停流读取时提前中止。

## r6 修复

### iPhone 低内存模型路径

- 自动检测 iPhone/iPad Safari/PWA。
- 先用 HEAD 明确标注“只验证 URL”。
- 随后把同源模型 URL 直接交给 `ONNX Runtime InferenceSession.create(url)`。
- iPhone 页面不再自行读取模型流、保存 chunks 或拼接完整 ArrayBuffer。
- iPhone 路径不再使用 30 秒流停滞计时器；直接读取和初始化总超时为 240 秒。
- Session 成功后保存在 `sessionPromise` 中，后续识别直接复用，不重复读取模型。
- WASM 继续限定单线程，并关闭 proxy，降低 iOS 额外开销。

### Service Worker

- 对 `models/mobileclip2-s0/vision_model.onnx` 不调用 `respondWith()`，让请求直接走同源网络。
- 不再把模型写入 Cache Storage，不再执行 `response.clone()`。
- 新 Worker 激活后删除旧的 `yizhen-models-v1` 和 `yizhen-outfit-model-*` 缓存，释放 iOS 站点存储空间。
- App Shell、32 张小参考图和离线页面仍照常缓存。

### 诊断阶段

识别面板和复制诊断信息会区分：

- `ios-model-probe`：URL/大小预检查；
- `ios-direct-session`：模型实际读取、ONNX 解析及 WASM 初始化；
- `IOS_DIRECT_SESSION_TIMEOUT`：iPhone 直接初始化超过 240 秒；
- `IOS_WASM_OR_MEMORY_FAILED`：WASM 编译、内存分配或相关错误；
- `IOS_DIRECT_SESSION_FAILED`：其它直接读取或初始化错误。

诊断中同时包含加载模式、Service Worker 是否控制页面、运行时来源、模型 URL、PWA/浏览器状态及原始错误。

## 电脑端和其它功能

电脑端继续使用 r5 的分块进度路径，行为不变。以下功能保持不变：类别 Top 3、颜色候选与置信度、32 张参考图、背景抑制、r5 命名规则、天气、衣柜数据库、评分、备份、拍照和相册选择。

## 部署

1. 先导出 JSON 备份。
2. 解压 ZIP，把全部程序文件和 `ai-prototypes/` 覆盖到仓库根目录。
3. 保留 `models/mobileclip2-s0/vision_model.onnx`。
4. Commit message：`Fix iPhone low-memory ONNX loading`。
5. Push 后等待 Pages deployment 变绿。
6. 打开 `你的Pages地址/version.json`，确认 `cacheRevision` 为 `2026-12-04-r6`。
7. iPhone Safari 打开首页并刷新，关闭页面后重新打开一次；再完全关闭并重启主屏幕 PWA。此步骤用于确保 r6 Worker 激活并删除旧模型缓存。
8. 第一次识别时等待“iPhone 正在直接读取并初始化模型”；成功后后续识别会复用 Session。
