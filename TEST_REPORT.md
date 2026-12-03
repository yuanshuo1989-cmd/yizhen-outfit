# v2.1.1 验证报告

## 变更边界

- `index.html` 与 v2.0.1 SHA-256 完全一致。
- `styles.css` 与 v2.0.1 SHA-256 完全一致。
- `app.js` 仅把内部版本号从 `2.0.1` 更新为 `2.1.0`；事件绑定、页面导航、表单、衣橱、推荐、评分、历史、备份和恢复逻辑未修改。
- 业务变更集中在 `vision.js`；`app.bundle.js` 由相同的 `vision.js + app.js` 重新生成。
- `sw.js` 只更新缓存版本、加入 `ai-prototypes/`，并避免 Service Worker 与 Transformers.js 重复缓存大模型。

## 自动检查

已通过：

- `vision.js`、`app.js`、`app.bundle.js`、`sw.js` JavaScript 语法检查。
- Windows/Edge 的 `file://` 直接打开模式：页面初始化无异常。
- 主页、收录、衣橱、记录、备份五个页面的按钮导航。
- 图片选择、压缩、预览、本地颜色分析与字段预填。
- 本地测试图的浅蓝色识别为“蓝色”。
- HTTP 静态托管模式加载。
- Service Worker 安装并接管页面。
- 32 张隐藏参考图均可由站点路径读取并加入应用缓存。
- 页面执行期间未出现未处理 JavaScript 异常。

## MobileCLIP2-S0 接口核对

实现按模型仓库给出的 Transformers.js 调用方式使用：

- `CLIPVisionModelWithProjection.from_pretrained`
- 模型：`plhery/mobileclip2-onnx`
- 文件：`onnx/s0/vision_model`
- 处理器：`onnx/s0/preprocessor_config.json`
- `device: wasm`
- `dtype: fp32`
- 输出 `image_embeds` 后进行 L2 归一化和余弦相似度匹配

受当前自动化环境的外部 CDN CORS 限制，45.6 MB 远程模型无法在该环境完成实际下载；代码已验证会在下载失败时安全回退到本地颜色/纹理识别，并显示“重新识别”。正式的完整模型下载与推理需要在实际 GitHub Pages HTTPS 地址或正常联网的 localhost 环境做一次首机验收。

## 建议首机验收

在 iPhone Safari / 主屏幕 PWA 中准备至少以下测试照片：

- T 恤、衬衫、针织衫、卫衣各一件
- 风衣与羽绒服各一件
- 连衣裙、牛仔裤、西裤各一件
- 运动鞋与包各一件
- 深色、浅色、鲜艳色、印花各一件

逐张确认：识别进度到 100%、没有显示模型错误、类别合理、颜色合理、手动修改字段不会被覆盖、保存和重新编辑正常。


## v2.1.1 回归检查

- 国内模型镜像优先，官方源自动回退。
- 模型源预检超时：8 秒/源。
- 运行库加载超时：20 秒。
- 模型下载无进度超时：30 秒；总准备超时：8 分钟。
- 超时后自动返回基础识别结果，不阻塞保存流程。
- index.html 与 styles.css 未修改；app.js 除版本元数据外未改交互逻辑。
