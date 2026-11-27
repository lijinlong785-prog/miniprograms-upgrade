这是一个微信小程序（原生，非 uni-app）的源码，项目名：UP唐犬舍（宠物犬舍门店）。

技术栈：微信原生小程序（WXML / WXSS / JS / JSON），无框架。
结构：
- app.json：页面注册、导航栏配色
- app.wxss：全局样式
- pages/：8 个页面，每个页面由 .js / .json / .wxml / .wxss 四个文件组成
- data/：本地假数据（犬只、商品、门店、FAQ）
- utils/api.js：数据层，优先走云服务，失败自动回落本地数据
- utils/cloud.js：云服务初始化，已做 try/catch 兜底
- images/：图片文件夹已从压缩包中剔除（二进制文件对改代码无意义），
  代码里形如 "/images/xxx.jpg" 的路径请原样保留，不要改路径、不要改成网络图。

修改要求：只改 WXML / WXSS / JS / JSON，保持原生小程序写法，
不要引入 React/Vue/Taro 等框架，不要改 appid 和 project.config.json。
