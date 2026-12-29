# Brief 77 v25.8.1

[技能专栏](https://77studio.art/skills.html#brief77) · [阅读与验收](https://77studio.art/read-offline-context-budget.html) · [下载 ZIP](site/kits/brief77-v25.8.1.zip) · [SHA-256](site/kits/brief77-v25.8.1.zip.sha256)

本次更新明确了本地脚本和助手分工的权限边界。助手可按授权协作，主助手合并后仍要核对完整需求、失败路径和边界。录屏与耗时来自 v25.8，未测协作收益。

[官网版本包](https://77studio.art/kits/brief77-v25.8.1.zip) 与本目录中的 ZIP 使用相同的 SHA-256。

`a53e33cf999c346b4c7156dd254b8f09f61106bc668e6c49dae644f2c2eef385`

## 安装技能

下载版本包并核对 SHA-256。先检查压缩包和脚本，再解压到空目录。使用 Python 3.13 和 Node 24，在解压后的 brief77/scripts 目录运行 `python -B -X utf8 -m unittest -v test_v258`，核对 10 项全部通过且无跳过。将 brief77 目录放进当前项目支持的技能目录，保留已有同名目录，安装后复测。

## 网站增量

这里按原相对路径保留本次修改的 10 个源码及资源文件。网站构建依赖已经发布的 v25.8 技能专栏基线，仓库 main 未包含该基线。仅在已有该基线的工作副本合并本目录下的 build.py、两个检查脚本以及 content 和 site 中的改动，再执行 `python build.py`。无需安装网站文件即可使用上面的技能包。
