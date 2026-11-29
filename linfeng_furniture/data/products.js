// 产品数据：一件一条。
// img = 列表/宫格图；big = 详情页大图。换成实拍图时只改这两个字段即可。
//
// 【重要】stock / price / lead 现在都是示例，必须按店里实际改成对的样子：
//   stock 只写两种 —— '现货 N 件' 或 '可订'（去家具城代订）
//   不写"定制"，写"代订"，避免客户以为是自家开料做
//
// 【第五版改了什么】上一版全是白蜡木 / 橡木的实木工作室款，跟家具城的流行货不对路。
//   这版换成市面上卖得动的：科技布沙发、岩板餐桌、软包床、奶油风柜子。
//
// 【图片说明】images/v4/ 里是 AI 生成的示意图，不是店里实拍。
//   所以每条都带 photo 字段，详情页会写"示意图，非实拍"——不写就是在骗人。
//   实拍替换后，把 photo 改成 ''，那句自动不再显示。
module.exports = [
  {
    id: 'p1', name: '科技布转角沙发 L 型', cat: '客厅', series: '科技布系列',
    material: '科技布（猫抓布）+ 高回弹海绵 + 实木框架',
    size: '2800 × 1750 × 880 mm（贵妃位可左右换）',
    price: '3,280 起', stock: '现货 3 套', lead: '现货 · 今天下单明天送',
    desc: '坐深 600mm，坐垫 22cm 厚。店里这套就摆在大门右边，你坐下陷不陷、扶手硌不硌，自己试五分钟。',
    honest: '框架是实木 + 多层板，不是全实木，行业里都这么叫"实木框架"。科技布不是真皮，好处是猫抓不坏、脏了能擦。',
    custom: '可订 2.4m / 3.2m、改贵妃左右、换布色，约 15 天',
    img: '/images/v4/sofa_hero.jpg', big: '/images/v4/sofa_hero.jpg',
    photo: '示意图，非实拍 · 店里这套实物可看'
  },
  {
    id: 'p2', name: '奶油风直排三人沙发', cat: '客厅', series: '奶油风系列',
    material: '科技绒 + 羽绒混合填充',
    size: '2200 × 950 × 820 mm',
    price: '2,180 起', stock: '现货 2 套', lead: '现货 · 今天下单明天送',
    desc: '云朵造型，扶手是圆的，家里有小孩不容易磕。坐感偏软，喜欢硬一点的别选这款。',
    honest: '科技绒摸着像绒，不是真绒；浅色耐脏性一般，家里有宠物建议选深一号的色。',
    custom: '可订 1.9m 小户型款，约 15 天',
    img: '/images/v4/sofa_cream.jpg', big: '/images/v4/sofa_cream.jpg',
    photo: '示意图，非实拍 · 店里可看实物'
  },
  {
    id: 'p3', name: '岩板电视柜 2m + 圆茶几', cat: '客厅', series: '岩板系列',
    material: '12mm 亮光岩板台面 + 碳素钢脚',
    size: '电视柜 2000 × 400 × 420 mm；茶几 ⌀800',
    price: '1,980', stock: '现货 3 套', lead: '现货 · 今天下单明天送',
    desc: '岩板台面，热锅直接放不炸，刀划不留印。背板留了走线孔，机顶盒塞进去看不见线。',
    honest: '岩板是 12mm 的，不是 20mm 加厚那种；钢脚是空心管，不是实心。',
    custom: '电视柜可订 1.6m / 2.4m，约 12 天',
    img: '/images/v4/tv_console.jpg', big: '/images/v4/tv_console.jpg',
    photo: '示意图，非实拍'
  },
  {
    id: 'p4', name: '岩板伸缩餐桌 1.35→1.8m', cat: '餐厅', series: '岩板系列',
    material: '岩板台面 + 碳素钢伸缩架',
    size: '1350（伸 1800）× 800 × 750 mm',
    price: '1,680', stock: '现货 2 张', lead: '现货 · 今天下单明天送',
    desc: '平时 1.35m 坐 4 人，来客拉开到 1.8m 坐 6 人。中间是暗藏伸缩板，拉的时候不夹手。',
    honest: '伸缩缝里会藏灰，得用吸尘器吸；岩板边缘是直角，有小孩建议加防撞条。',
    custom: '可订 1.2m 小户型款、换哑光岩板，约 15 天',
    img: '/images/v4/table_stone.jpg', big: '/images/v4/table_stone.jpg',
    photo: '示意图，非实拍 · 店里这张可拉开试'
  },
  {
    id: 'p5', name: '软包餐椅（科技布）', cat: '餐厅', series: '岩板系列',
    material: '科技布 + 实木脚',
    size: '460 × 520 × 850 mm',
    price: '180 / 把', stock: '现货 12 把', lead: '现货 · 今天下单明天送',
    desc: '坐垫 6cm 厚，靠背是弧的，靠着吃饭不顶腰。买餐桌一套配 4 把最划算。',
    honest: '椅脚是橡胶木，不是白蜡木；坐垫不能拆洗，脏了用布擦。',
    custom: '可订米白 / 浅灰 / 咖色三色，约 10 天',
    img: '/images/v4/table_stone.jpg', big: '/images/v4/table_stone.jpg',
    photo: '示意图，非实拍'
  },
  {
    id: 'p6', name: '奶油风到顶衣柜', cat: '卧室', series: '奶油风系列',
    material: '实木颗粒板 + 肤感门板',
    size: '1800 × 600 × 2400 mm（可做到顶）',
    price: '2,980 起', stock: '现货 1 组', lead: '现货 · 3–7 天送到',
    desc: '门板是肤感的，不留指纹。里面挂衣杆、层板、裤架按你要的排，装之前跟你对一遍图。',
    honest: '柜体是实木颗粒板，不是实木；背板 9mm。这个价位别指望全实木，别家也一样。',
    custom: '可订任意宽度、到顶、推拉门改平开门，约 20 天',
    img: '/images/v4/wardrobe_cream.jpg', big: '/images/v4/wardrobe_cream.jpg',
    photo: '示意图，非实拍 · 店里有一组同款门板小样'
  },
  {
    id: 'p7', name: '软包床 1.8m + 袋装弹簧床垫', cat: '卧室', series: '软体系列',
    material: '科技布软包 + 松木排骨架 + 独立袋装弹簧床垫',
    size: '床 1900 × 2150 × 1100 mm；垫 1800 × 2000 × 220 mm',
    price: '3,980 套', stock: '现货 2 套', lead: '现货 · 3–7 天送到',
    desc: '床头靠包是软的，靠着看手机不硌背。床垫是独立袋装弹簧，两个人翻身不互相晃。',
    honest: '床垫是 22cm 的，不是酒店那种 30cm 厚的；软包不可拆洗，脏了只能局部擦。',
    custom: '可订 1.5m、换硬一点的床垫，约 18 天',
    img: '/images/v4/bed_soft.jpg', big: '/images/v4/bed_soft.jpg',
    photo: '示意图，非实拍 · 店里这套可以躺'
  },
  {
    id: 'p8', name: '斗柜 / 梳妆台（两用）', cat: '卧室', series: '奶油风系列',
    material: '实木颗粒板 + 肤感面板',
    size: '1000 × 400 × 800 mm',
    price: '880', stock: '现货 4 件', lead: '现货 · 今天下单明天送',
    desc: '翻起来是镜子，放下去是桌面。小卧室放得下，抽屉是静音的，拉到底不响。',
    honest: '镜子是贴片不是整块玻璃；抽屉滑轨是普通三节轨，不是阻尼的。',
    custom: '可订 1.2m 加宽款，约 15 天',
    img: '/images/v4/wardrobe_cream.jpg', big: '/images/v4/wardrobe_cream.jpg',
    photo: '示意图，非实拍'
  },
  {
    id: 'p9', name: '儿童上下床（含床垫）', cat: '儿童房', series: '儿童系列',
    material: '松木 + 水性漆',
    size: '2000 × 1200 × 1800 mm',
    price: '2,680', stock: '可订', lead: '代订 · 15–20 天',
    desc: '上铺带护栏，梯子可以换左右。下铺能拉出来变两张单人床，二胎家庭用得上。',
    honest: '松木是软木，磕了会留印子，但环保性好；水性漆不是零甲醛，只是低。',
    custom: '可订 1.35m 宽、加拖床，约 25 天',
    img: '/images/v4/bed_soft.jpg', big: '/images/v4/bed_soft.jpg',
    photo: '示意图，非实拍 · 这款店里没摆，可代订后到店验货再付尾款'
  },
  {
    id: 'p10', name: '岩板圆茶几 ⌀800', cat: '客厅', series: '岩板系列',
    material: '12mm 岩板 + 碳素钢底架',
    size: '⌀800 × 400 mm',
    price: '680', stock: '现货 5 个', lead: '现货 · 今天下单明天送',
    desc: '圆的，家里有小孩跑动不容易磕到角。上面放杯子不留水印。',
    honest: '单卖茶几不含电视柜；岩板是拼接底，翻过来能看见接缝。',
    custom: '可订 ⌀600 / ⌀1000，约 12 天',
    img: '/images/v4/tv_console.jpg', big: '/images/v4/tv_console.jpg',
    photo: '示意图，非实拍'
  },
  {
    id: 'p11', name: '奶油岩板圆角床头柜（双抽）', cat: '卧室', series: '奶油风系列',
    material: 'E0 实木颗粒板 + 12mm 岩板台面 + 静音滑轨',
    size: '500 × 400 × 480 mm（可订 40cm 窄款）',
    price: '420 / 个', stock: '现货 8 个', lead: '现货 · 今天下单明天送',
    desc: '大圆弧防磕碰倒角，顶部 12mm 岩板放热杯加湿器不留水印，配主卧大床买一对最协调。',
    honest: '柜体是实木颗粒板贴皮非纯实木；小主卧可选 40cm 窄款，给衣柜平开门留足空间。',
    custom: '可订 400mm / 500mm 宽、可选悬浮壁挂或落地款，约 10 天',
    img: '/images/v4/bed_soft.jpg', big: '/images/v4/bed_soft.jpg',
    photo: '示意图，非实拍 · 店里现货可拎走'
  },
  {
    id: 'p12', name: '奶油肤感岩板餐边柜 1.4m', cat: '餐厅', series: '奶油风系列',
    material: 'E0 肤感门板 + 12mm 岩板操作台',
    size: '1400 × 400 × 860 mm（背板留插座孔）',
    price: '1,480', stock: '现货 2 组', lead: '现货 · 今天下单明天送',
    desc: '咖啡机、电饭煲、直饮机全放岩板台上不怕烫不渗水，下柜三门双抽收纳零碎杂物。',
    honest: '不含上门改墙面电路，背板已留走线孔；柜体为实木颗粒板非全实木。',
    custom: '可订 1.2m / 1.6m / 通顶餐边柜，约 15 天',
    img: '/images/v4/wardrobe_cream.jpg', big: '/images/v4/wardrobe_cream.jpg',
    photo: '示意图，非实拍'
  }
]
