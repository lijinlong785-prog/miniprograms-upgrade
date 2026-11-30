const remote = require('../../utils/remote.js')
const shop = require('../../utils/shop.js')

const XRAY_DATA = {
  sofa: {
    base: '/images/v4/sofa_cream.jpg', ct: '/images/v4/sofa_xray.jpg',
    layers: [
      { num: 'LAYER 01', title: '表层 · 三防猫抓科技布', desc: '45,000转耐磨测试，防猫抓、湿布擦净。', honest: '实话：超细纤维非真皮，夏天贴皮略闷但省一半钱' },
      { num: 'LAYER 02', title: '填充 · 45D 高回弹海绵 + 羽绒', desc: '22cm厚坐包，30%白鸭绒包裹 + 高密海绵回弹。', honest: '实话：坐感偏舒适软弹，喜欢硬木板感的不推荐' },
      { num: 'LAYER 03', title: '承托 · 3.8mm 蛇形精钢弹簧', desc: '高锰碳钢S簧加密排布，承重不单点塌陷。', honest: '实话：到店可直接掀底布查验弹簧间距' },
      { num: 'LAYER 04', title: '骨架 · 烘干落叶松实木 + 多层板', desc: '主受力梁用烘干实木方，曲边多层板定型，质保3年。', honest: '实话：行业实木框架均为实木+多层板，绝不虚假宣传' }
    ]
  },
  bed: {
    base: '/images/v4/bed_soft.jpg', ct: '/images/v4/bed_xray.jpg',
    layers: [
      { num: 'LAYER 01', title: '表层 · 抗菌亲肤针织 + 软包床头', desc: '380g透气防螨针织面层，软包靠背刷手机不硌腰。', honest: '实话：软包床头不可拆洗，浅色需局部泡沫清洁' },
      { num: 'LAYER 02', title: '舒适层 · 2cm 天然乳胶 + 波浪棉', desc: '贴合肩颈腰臀释压，22cm标准厚配常规床单。', honest: '实话：不是酒店30cm超厚款，但家用睡感刚刚好' },
      { num: 'LAYER 03', title: '核心 · 独立袋装静音精钢弹簧', desc: '680+枚独立袋装弹簧，两人翻身起夜互不干扰。', honest: '实话：展厅支持直接脱鞋试躺十分钟再决定' },
      { num: 'LAYER 04', title: '床架 · 加密松木排骨架 + 床头柜', desc: '排骨间距≤4cm防弹簧下陷，同系床头柜一套配齐。', honest: '实话：主框实木结合，不是动辄上万的黑胡桃全实木' }
    ]
  },
  wardrobe: {
    base: '/images/v4/wardrobe_cream.jpg', ct: '/images/v4/wardrobe_xray.jpg',
    layers: [
      { num: 'LAYER 01', title: '门板 · PET 抗指纹肤感门板', desc: '奶油哑光不留指纹，通长香槟金拉手一门到顶。', honest: '实话：超2.2m高门必须加装拉直器防门板微弯' },
      { num: 'LAYER 02', title: '格局 · 双挂衣区 + 三联静音抽屉', desc: '顶层冬被区+长短挂衣+叠衣格，上门复尺出图确认。', honest: '实话：装之前先发内部格局图给你签字，满意再生产' },
      { num: 'LAYER 03', title: '五金 · 缓冲阻尼铰链 + 拉直器', desc: '单扇高门配5枚液压缓冲铰链，关门静音不夹手。', honest: '实话：标配国产一线缓冲五金，升级百隆按实补差价' },
      { num: 'LAYER 04', title: '柜体 · 18mm E0 颗粒板 + 9mm 背板', desc: '18mm承重层板不易塌腰，9mm加厚防潮背板更稳固。', honest: '实话：这个价位都是E0颗粒板，谁说三千全实木是在骗人' }
    ]
  },
  stone: {
    base: '/images/v4/tv_console.jpg', ct: '/images/v4/stone_xray.jpg',
    layers: [
      { num: 'LAYER 01', title: '台面 · 12mm 莫氏6级食品级岩板', desc: '1280℃高温压制，热锅直放不炸、刀划不留印。', honest: '实话：12mm正经岩板非20mm加厚，边角怕尖物猛砸' },
      { num: 'LAYER 02', title: '防爆 · 底部高强玻纤防爆衬层', desc: '台面底贴整张防爆网分散受力，安全防裂系数翻倍。', honest: '实话：来展厅可直接翻看底面防爆衬板与承托架' },
      { num: 'LAYER 03', title: '支架 · 1.5mm 加厚碳素钢底座', desc: '高温烤漆防锈稳重，自带微调脚垫适应微斜地面。', honest: '实话：空心加厚碳素钢管非实心铁柱（实心搬不动）' },
      { num: 'LAYER 04', title: '倒角 · CNC 防撞大圆弧边角', desc: '圆几/子母几全周顺滑大圆弧，幼童跑动不怕磕碰。', honest: '实话：伸缩餐桌直角处有娃家庭建议加贴防撞条' }
    ]
  }
}

Page({
  data: {
    store: {},
    splitPct: 50,
    xrayPct: 52,
    xrayCat: 'sofa',
    xrayBaseImg: XRAY_DATA.sofa.base,
    xrayCtImg: XRAY_DATA.sofa.ct,
    activeLayer: 0,
    layers: XRAY_DATA.sofa.layers,
    featured: [],
    coupons: [],
    showCoupon: false,
    showAdvisor: false,
    chats: [
      { id: 1, role: 'b', text: '您好，我是林峰家私展厅顾问。店在乐山市中区，沙发/大床/床头柜/衣柜/餐桌全部明码现货，点下方快捷问题或直接加老板微信。' }
    ]
  },

  onShow() {
    const store = remote.getStore()
    const list = remote.getProducts().slice(0, 6).map(p => Object.assign({}, p, { isOrder: p.stock.indexOf('可订') >= 0 }))
    this.setData({ store: store, featured: list })
    this.refreshCoupons()
  },

  refreshCoupons() {
    const claimed = remote.getCoupons()
    const coupons = remote.COUPON_DEFS.map(c => Object.assign({}, c, { claimed: claimed.indexOf(c.id) >= 0 }))
    this.setData({ coupons: coupons })
  },

  onSplitTouch(e) {
    const touch = e.touches && e.touches[0]
    if (!touch) return
    const sys = wx.getSystemInfoSync()
    const pct = Math.max(8, Math.min(92, Math.round((touch.clientX / sys.windowWidth) * 100)))
    this.setData({ splitPct: pct })
  },
  snapSplit(e) { this.setData({ splitPct: Number(e.currentTarget.dataset.p) }) },
  onXrayTouch(e) {
    const t = e.touches && e.touches[0]
    if (!t) return
    const w = wx.getSystemInfoSync().windowWidth
    this.setData({ xrayPct: Math.max(8, Math.min(95, Math.round((t.clientX / w) * 100))) })
  },
  pickXrayCat(e) {
    const c = e.currentTarget.dataset.c
    const cfg = XRAY_DATA[c] || XRAY_DATA.sofa
    this.setData({ xrayCat: c, xrayBaseImg: cfg.base, xrayCtImg: cfg.ct, layers: cfg.layers, activeLayer: 0 })
  },
  pickLayer(e) { this.setData({ activeLayer: Number(e.currentTarget.dataset.i) }) },
  goStudio(e) { wx.navigateTo({ url: '/pages/studio/studio?mode=' + (e.currentTarget.dataset.mode || '3d') }) },
  goPlan() { this.closePopups(); wx.navigateTo({ url: '/pages/plan/plan' }) },
  goCases() { wx.navigateTo({ url: '/pages/cases/cases' }) },
  goFaq() { wx.navigateTo({ url: '/pages/faq/faq' }) },
  goProducts() { shop.go('/pages/products/products') },
  goDetail(e) { wx.navigateTo({ url: '/pages/detail/detail?id=' + e.currentTarget.dataset.id }) },

  addCart(e) {
    remote.addToCart(e.currentTarget.dataset.id)
    wx.showToast({ title: '已加入全屋方案', icon: 'none' })
  },

  openCoupon() { this.refreshCoupons(); this.setData({ showCoupon: true, showAdvisor: false }) },
  openAdvisor() { this.setData({ showAdvisor: true, showCoupon: false }) },
  closePopups() { this.setData({ showCoupon: false, showAdvisor: false }) },
  noop() {},

  claimCp(e) {
    remote.claimCoupon(e.currentTarget.dataset.id)
    this.refreshCoupons()
    wx.showToast({ title: '已领取，方案页自动抵扣', icon: 'none' })
  },

  quickAsk(e) {
    const q = e.currentTarget.dataset.q
    let a = '欢迎抽空到乐山展厅亲自试坐，或点下方复制老板微信发户型图免费测算。'
    if (q.indexOf('猫') >= 0) a = '科技布耐猫抓测试超 45,000 转、湿布好擦，比真皮便宜一半多；缺点是夏天贴皮略闷，欢迎来店里现场测试！'
    else if (q.indexOf('岩板') >= 0) a = '12mm 高温压制岩板不怕烫、刀划不留印，1.35→1.8m 伸缩餐桌 ¥1,680、1.4m 餐边柜 ¥1,880 均有现货。'
    else if (q.indexOf('床头柜') >= 0 || q.indexOf('床') >= 0) a = '1.8m 软包床含袋装弹簧床垫 ¥2,680，配套 50cm 奶油岩板圆角床头柜 ¥460/只（小卧室可定 40cm 窄款），儿童上下床含双垫 ¥3,680。'
    else if (q.indexOf('衣柜') >= 0) a = '到顶奶油衣柜用 18mm E0 颗粒板+阻尼铰链+拉直器，免费上门复尺出图确认。床尾到衣柜 ≥650mm 选平开门，500–650mm 选推拉门。'
    else if (q.indexOf('电梯') >= 0) a = 'L型沙发分段包装最长 192cm，餐桌/衣柜/儿童床全拆装入户。去「方案」页底部输入你家电梯门宽与轿厢高即可实时测算！'
    else if (q.indexOf('送') >= 0) a = '满 ¥3,000 乐山市中区免费送货入户安装！现货今天定明天送，有电梯免上楼费。'
    else if (q.indexOf('尺寸') >= 0) a = '沙发可改 2.2/2.8/3.2m 及左右贵妃，衣柜免费上门复尺做到顶；店里没有的款可去家具城代订。'
    const chats = this.data.chats.concat([{ id: Date.now(), role: 'u', text: q }, { id: Date.now() + 1, role: 'b', text: a }])
    this.setData({ chats: chats })
  },

  copyWx() { shop.copyWx('老板微信已复制') },
  callBoss() { shop.callStore() },
  onShareAppMessage() {
    return { title: '林峰家私 · 乐山实体家具展厅，现货摆着卖', path: '/pages/index/index', imageUrl: '/images/showroom.jpg' }
  },
  onShareTimeline() {
    return { title: '林峰家私 · 乐山纯白实体家具展厅 · 免费上门量尺' }
  }
})
