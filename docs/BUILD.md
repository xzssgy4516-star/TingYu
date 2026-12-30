# 从源码构建听屿 2.1

从项目根目录运行命令。构建脚本面向 Windows，iPhone 工程需要在 Mac 上构建。Python 3.11 或更高版本可运行资源准备脚本。Windows 下建议选择 Python 3.13。

## 轻量资源

```powershell
python prepare.py
```

脚本从仓库内的压缩包还原 PDF 字符映射，并从 Hugging Face 下载量化 Kokoro 模型。模型通过 SHA-256 校验后拆分为 8 个文件。模型本身无须提交到 Git。

已有听屿安装目录时，可直接复用本地分片。

```powershell
python prepare.py --source "D:\听屿\Studio\www\model"
```

## Windows 轻量版

需要 .NET Framework 4.x 的 C# 编译器和 Edge。运行 `python build.py win`，打开 `release\TingYu-Lite.exe`。轻量版使用本机端口 18647。

## Windows 千问演播版

在 PowerShell 中执行下列命令。显卡驱动需要支持所选 PyTorch CUDA 版本。下例使用 CUDA 12.8 的 PyTorch 构建。

```powershell
python build.py studio
python prepare.py --studio
python -m venv release\Studio\runtime
$py = ".\release\Studio\runtime\Scripts\python.exe"
& $py -m pip install torch==2.9.1 torchaudio==2.9.1 --index-url https://download.pytorch.org/whl/cu128
& $py -m pip install -r release\Studio\requirements.txt
.\release\TingYu.exe
```

千问模型约 4.5 GB，资源清单在 `assets/qwen.json`。下载脚本核对每个文件的字节数与哈希。已下载该模型时也可将原来的模型目录复制到 `release\Studio\model` 再校验。首次生成需要加载模型。请把启动器和 Studio 放在一起，默认服务仅监听本机 18648 端口。导出音频存放在启动器旁的「导出音频」目录。请勿与另一份已运行的同端口听屿服务同时使用。

## Android

准备 JDK 17、Android SDK Platform 35 和 Build Tools 35.0.0。将 `JAVA_HOME` 和 `ANDROID_HOME` 设置到各自的安装根目录。

```powershell
python build.py android
```

输出为 `release\TingYu-Android.apk`，脚本在本机创建测试签名并验证 APK。原有安装包的私钥不在仓库中。不同签名的版本无法直接覆盖安装，请先备份书籍和进度。不要提交 `build` 目录中的签名文件。

## iPhone

1. 在 Mac 的项目根目录运行 `python3 prepare.py`，确认 `www/model` 包含 8 个分片。
2. 用 Xcode 打开 `TingYu.xcodeproj`。在 Signing & Capabilities 选择个人开发团队并设置唯一的 Bundle Identifier。
3. 选择兼容的 iPhone，编译并运行。签名与分发需要苹果开发者账户及相应权限。

应用设计为在手机本地加载随包资源。此工程尚未完成苹果签名、TestFlight 发布及真机测试。电脑端千问模型不随 iPhone 工程打包。
