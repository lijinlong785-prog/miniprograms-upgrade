const remote = require('../../utils/remote.js')
const shop = require('../../utils/shop.js')

Page({
  data: {
    store: {},
    splitPct: 50,
    xrayPct: 52,
    activeLayer: 0,
    layers: [
      { num: 'LAYER 01', title: '表层 · 三防猫抓科技布', desc: '45,000转耐磨测试，防猫抓、湿布擦净。', honest: '实话：超细纤维非真皮，夏天贴皮略闷但省一半钱' },
      { num: 'LAYER 02', title: '填充 · 45D 高回弹海绵 + 羽绒', desc: '22cm厚坐包，30%白鸭绒包裹 + 高密海绵回弹。', honest: '实话：坐感偏舒适软弹，喜欢硬木板感的不推荐' },
      { num: 'LAYER 03', title: '承托 · 3.8mm 蛇形精钢弹簧', desc: '高锰碳钢S簧加密排布，承重不单点塌陷。', honest: '实话：到店可直接掀底布查验弹簧间距' },
      { num: 'LAYER 04', title: '骨架 · 烘干落叶松实木 + 多层板', desc: '主受力梁用烘干实木方，曲边多层板定型，质保3年。', honest: '实话：行业实木框架均为实木+多层板，绝不虚假宣传' }
    ],
    featured: [],
    coupons: [],
    showCoupon: false,
    showAdvisor: false,
    chats: [
      { id: 1, role: 'b', text: '您好，我是林峰家私展厅顾问。店在乐山市中区，沙发/餐桌/床/衣柜全部明码现货，点下方快捷问题或直接加老板微信。' }
    ]
  },

  onShow() {
    const store = remote.getStore()
    const list = remote.getProducts().slice(0, 4).map(p => Object.assign({}, p, { isOrder: p.stock.indexOf('可订') >= 0 }))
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
    else if (q.indexOf('岩板') >= 0) a = '12mm 高温压制岩板不怕烫、刀划不留印，正常使用不会裂，搬运保护边角即可。'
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
