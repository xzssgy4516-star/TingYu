# 听屿 TingYu 2.1

把中文小说、电子书和文章变成可收听、可导出的多人有声书。旁白、男角色和女角色可以分别选声。自动分角遇到没有标明说话人的对白时会做推测，听错时可以直接在播放器中改这一句。

[听电脑演播样音](examples/dialogue.mp3) · [听轻量声库样音](examples/mobile.mp3) · [构建说明](docs/BUILD.md) · [第三方声明](www/licenses.txt)

<p>
  <img src="docs/player.png" width="275" alt="播放器显示角色、本句音色和进度">
  <img src="docs/director.png" width="275" alt="为男女角色分配声音">
</p>

## 快速试用

在项目根目录使用 Python 3.11 或更高版本执行以下命令。

```sh
python prepare.py
python -m http.server 8080 --bind 127.0.0.1 --directory www
```

打开 [本机听屿](http://127.0.0.1:8080/)，点「导入文件」，选择 [测试 TXT](tests/红楼梦.txt)。首次运行会下载并校验约 127 MB 的轻量模型。已下载的语音包可以用 `python prepare.py --source <模型文件或八个分片所在目录>` 离线复用。

## 使用方法

1. 导入 TXT、EPUB、DOCX、可提取文字的 PDF、HTML、Markdown 或字幕。扫描件须先做文字识别。
2. 在「声音」选旁白，进入「角色与情绪」打开多人分角色演播。多人故事选「自动识别多人」，未标注的两人对白可选「男先说」或「女先说」。
3. 在全书配音表里锁定角色，或用「这句改男声」「这句改女声」修正局部。电脑千问模式支持「换个读法」和逐句表演提示。
4. 使用「导出」制作 MP3。建议长篇按章导出。

## 各平台

| 平台 | 实现和状态 |
| --- | --- |
| Windows 演播版 | C# 启动器与本机 Python 服务。千问情绪演播需要兼容 CUDA 的 NVIDIA 显卡和另行下载的模型。 |
| Windows 轻量版 | 可编译出内置轻量模型的独立 EXE。 |
| Android | Java 和 WebView，构建时嵌入模型与音色，最低 Android 8。 |
| iPhone | Swift、UIKit 和 WKWebView 工程，目标 iOS 17 起。需要在 Xcode 里配置个人签名，未做真机验证。 |
| 网页 | 共用阅读和播放器代码。浏览器本地合成，支持离线资源缓存。 |

轻量引擎提供 12 组音色，通过语速、音高等参数模拟情绪。电脑演播版部分角色共用底声。人名、省略主语和复杂转述会影响自动归属，无法保证每一句都正确。

## 测试

以下检查使用 Node.js 20 或更高版本，无需下载模型或安装 npm 依赖。

```sh
node tests/unit.cjs
node tests/test.cjs
node tests/migration.cjs
```

覆盖 36 组对白分配、GBK 和 UTF-16 文本读取、旧版进度、书签与逐句情绪迁移。语音样本使用[《红楼梦》第二十三回](https://zh.wikisource.org/zh-hans/紅樓夢/第023回)片段，均为合成音。

## 数据与依赖

- 默认本地保存书架和进度，各设备独立。使用可选的 Azure 语音时，所选文字会发送到相应服务。电脑联动使用局域网明文传输，仅建议在可信的私人网络开启。
- 仓库保留源代码、音色和示例。模型权重、个人书籍、缓存、签名材料、私人配置和安装包均不纳入版本管理。
- 模型与组件包括 [Kokoro](https://huggingface.co/onnx-community/Kokoro-82M-v1.1-zh-ONNX)、[Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS)、[faster-qwen3-tts](https://github.com/andimarafioti/faster-qwen3-tts)、PDF.js、ONNX Runtime Web 和 LAME。各自的许可条款与适用范围独立。项目自有代码尚未指定开源许可证。
