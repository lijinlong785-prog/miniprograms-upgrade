这是一个微信小程序（原生，非 uni-app）的源码，项目名：林峰家私（家具门店）。

技术栈：微信原生小程序（WXML / WXSS / JS / JSON），无框架。
结构：
- app.json：页面注册、tabBar 配置
- app.wxss：全局样式与设计变量
- pages/：8 个页面，每个页面由 .js / .json / .wxml / .wxss 四个文件组成
- data/：本地数据（产品、门店、FAQ）
- utils/：工具函数
- images/：图片文件夹已从压缩包中剔除（二进制文件对改代码无意义），
  代码里形如 "/images/xxx.jpg" 的路径请原样保留，不要改路径、不要改成网络图。

修改要求：只改 WXML / WXSS / JS / JSON，保持原生小程序写法，
不要引入 React/Vue/Taro 等框架，不要改 appid 和 project.config.json。
