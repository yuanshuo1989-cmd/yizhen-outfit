# Yizhen 的每天穿搭 v2.1.2 — 2026-12-04-r3 修复说明

本包是完整的 v2.1.2 程序文件，但不包含约 45.6 MB 的 `vision_model.onnx`。如果模型已经存在于 GitHub 仓库的 `models/mobileclip2-s0/vision_model.onnx`，上传本包时不要删除它，也不需要重新上传。

## 本次修复

### MobileCLIP2-S0 不再无限加载

- 删除会阻塞整个页面启动的外部 `<script>`。
- ONNX Runtime 改为识别时按需加载，并依次尝试 npmmirror、jsDelivr、unpkg。
- 模型响应头、持续下载、总下载、Session 初始化和首次推理都设置了明确超时。
- 识别进度分成：运行时加载、本站模型下载、模型初始化、本地推理。
- 可识别并明确报告：HTTP 错误、Git LFS 指针、HTML/404 页面、模型过小、运行时 CDN 全部失败、WASM 初始化超时、推理超时等。
- 失败面板显示错误码、失败阶段、模型 URL、运行时来源和设备信息，并可复制。
- 修正该模型的预处理参数为官方配置的 `mean=[0,0,0]`、`std=[1,1,1]`、`256×256`。
- Service Worker 会迁移原 v2.1.2 已缓存的模型，避免再次下载 45+ MB。

### 恢复天气

- 首页恢复“使用当前位置”天气。
- 恢复手动输入城市查询天气。
- 使用 Open-Meteo 地理编码和天气接口。
- 缓存最近一次位置和天气；超过两小时会自动尝试更新。
- 当前体感温度、降雨和风速会参与当天推荐，并在推荐卡显示原因。

## 保持不变

- IndexedDB 数据库名称、版本及 `clothes`、`history`、`meta` 存储结构未改变。
- 衣柜数据、历史记录、备份格式兼容。
- 拍照和从相册选择仍为两个入口。
- 衣物表单、评分/记录、导入导出和底部导航保持原流程。
- PWA 对外版本号仍为 `v2.1.2`；本次缓存修订号为 `2026-12-04-r3`。

## 上传到现有 GitHub Pages 仓库

1. 先在当前 App 的“设置”中导出 JSON 备份。
2. 解压本 ZIP。
3. 把解压文件夹内的所有程序文件复制到 GitHub Desktop Clone 的仓库根目录并覆盖同名文件。
4. **保留仓库中现有的** `models/mobileclip2-s0/vision_model.onnx`。
5. Commit message：`Fix model initialization and restore weather`。
6. Commit to main，然后 Push origin。
7. 等 Pages deployment 变绿。
8. 打开 `你的Pages地址/version.json`，确认 `cacheRevision` 为 `2026-12-04-r3`。
9. 首页刷新一次，再关闭后重新打开一次，让新 Service Worker 接管。

## 模型检查

模型期望：

- 路径：`models/mobileclip2-s0/vision_model.onnx`
- 大小：约 45.6 MB
- SHA-256：`13D20EBFA8A8F63890EB2727FE4DC63009FF970F43E0F7D9D2ED999659F70C8A`

如果仍失败，展开识别面板中的“查看具体诊断信息”，点击“复制诊断信息”。现在不会再永久停留在“正在识别衣物”。
