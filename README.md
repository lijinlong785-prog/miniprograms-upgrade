# 林峰家私 & UP唐犬舍 · 原生微信小程序旗舰升级包

本仓库包含两个 100% 原生微信小程序（WXML / WXSS / JS / JSON）的完整升级源码、校验打包好的 zip 安装包，以及可直接打开把玩的高清交互 HTML 预览。

## 目录结构

- `linfeng_furniture/` — **林峰家私**（乐山实体家具展厅）原生微信小程序源码（`appid: wxff5c1bd119da18be`，`project.config.json` 原样未改）
- `updog_pet_kennel/` — **UP唐犬舍**（泰迪熊犬 / 博美犬 / 比熊犬）原生微信小程序源码（`appid: wx55a0ea84785f5191`，`project.config.json` 原样未改）
- `preview/linfeng_furniture_flagship.html` — 林峰家私旗舰交互 HTML 预览（内嵌真实高清展厅摄影，离线可直接点开）
- `preview/updog_pet_kennel_flagship.html` — UP唐犬舍奶油萌宠交互 HTML 预览（内嵌真实高清萌宠摄影，离线可直接点开）
- `dist/B_furniture_upgraded.zip` — 林峰家私可直接导入微信开发者工具的打包文件（855 KB）
- `dist/A_pet_kennel_upgraded.zip` — UP唐犬舍可直接导入微信开发者工具的打包文件（669 KB）

## 快速拉取

```bash
git clone https://github.com/lijinlong785-prog/miniprograms-upgrade.git
```

导入微信开发者工具时，分别选择仓库根目录下的 `linfeng_furniture` 或 `updog_pet_kennel` 文件夹即可直接编译运行。
