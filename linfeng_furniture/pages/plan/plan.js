const remote = require('../../utils/remote.js')
const shop = require('../../utils/shop.js')

const PKG_DEFS = [
  { id: 'pkg1', tag: '89㎡ 两居轻享套', title: '奶油风两居 8 件现货套', items: ['p2','p4','p5','p5','p5','p5','p7','p10'], desc: '2.2m直排沙发 + 伸缩岩板餐桌 + 4餐椅 + 1.8m软包床含垫 + 圆茶几' },
  { id: 'pkg2', tag: '120㎡ 三居旗舰套', title: '全屋高定 13 件套（含双床头柜）', items: ['p1','p3','p4','p5','p5','p5','p5','p6','p7','p8','p11','p11'], desc: 'L型科技布沙发 + 2m电视柜茶几 + 伸缩餐桌4椅 + 到顶衣柜 + 软包床 + 双床头柜 + 斗柜' },
  { id: 'pkg3', tag: '140㎡ 四居臻选套', title: '二胎全屋 17 件套（含餐边柜+双床头柜）', items: ['p1','p3','p4','p5','p5','p5','p5','p5','p5','p6','p7','p7','p9','p8','p11','p11','p12'], desc: 'L型沙发 + 视听组 + 餐桌6椅 + 餐边柜 + 衣柜 + 双大床 + 双床头柜 + 儿童上下床 + 斗柜' }
]

const BUDGET_PLANS = {
  '8k':  { name: '¥8,000 轻享两居方案', items: ['p2','p10','p4','p5','p5','p5','p5','p7'], cp: 'c2' },
  '14k': { name: '¥14,000 舒适三居方案', items: ['p1','p3','p4','p5','p5','p5','p5','p6','p7','p11','p11'], cp: 'c3' },
  '22k': { name: '¥22,000 改善四居方案', items: ['p1','p3','p4','p5','p5','p5','p5','p5','p5','p6','p7','p7','p9','p11','p11','p12'], cp: 'c3' }
}

const PKG_DIMS = {
  p1: { maxLen: 192, minW: 78, note: '分段拆包最长 192cm' },
  p2: { maxLen: 222, minW: 82, note: '整装长 222cm 需核验轿厢高' },
  p3: { maxLen: 202, minW: 48, note: '2m 电视柜平进/立进' },
  p4: { maxLen: 138, minW: 82, note: '台面底架分体装' },
  p6: { maxLen: 240, minW: 62, note: '2.4m 散装板件立进电梯' },
  p7: { maxLen: 200, minW: 26, note: '床架拆装 + 1.8m床垫可微弯' },
  p9: { maxLen: 200, minW: 45, note: '全拆装松木框架' }
}

Page({
  data: {
    packages: [], lines: [], original: 0, discount: 0, finalPrice: 0, shipPct: 0, shipTip: '',
    budgetKey: '', elDoorW: '90', elDepth: '140', elHeight: '218', elChecks: []
  },
  onShow() { this.refresh() },

  refresh() {
    const prods = remote.getProducts()
    const pkgs = PKG_DEFS.map(p => {
      const sum = p.items.reduce((acc, id) => {
        const x = prods.find(i => i.id === id)
        return acc + (x ? x.priceNum : 0)
      }, 0)
      return Object.assign({}, p, { sum: sum })
    })
    const cart = remote.getCart()
    const lines = []
    let original = 0
    Object.keys(cart).forEach(id => {
      const p = prods.find(i => i.id === id)
      if (!p || cart[id] <= 0) return
      original += p.priceNum * cart[id]
      lines.push({ id: p.id, name: p.name, img: p.img, priceNum: p.priceNum, qty: cart[id], size: p.size })
    })
    const claimed = remote.getCoupons()
    let discount = 0
    remote.COUPON_DEFS.forEach(c => {
      if (claimed.indexOf(c.id) >= 0 && original >= c.min && c.off > discount) discount = c.off
    })
    const shipPct = Math.min(100, Math.round((original / 3000) * 100))
    const shipTip = original >= 3000 ? '已达标 · 乐山市中区免费送货安装' : ('差 ¥' + (3000 - original) + ' 免乐山市中区送装')
    const elChecks = this.computeElChecks(lines.length ? lines : prods.slice(0, 4))
    this.setData({ packages: pkgs, lines: lines, original: original, discount: discount, finalPrice: Math.max(0, original - discount), shipPct: shipPct, shipTip: shipTip, elChecks: elChecks })
  },

  computeElChecks(items) {
    const dw = parseInt(this.data.elDoorW, 10) || 90
    const dp = parseInt(this.data.elDepth, 10) || 140
    const ht = parseInt(this.data.elHeight, 10) || 218
    const diag = Math.round(Math.sqrt(dp * dp + ht * ht))
    return items.map(p => {
      const d = PKG_DIMS[p.id] || { maxLen: 145, minW: 55, note: '常规小件包装' }
      let bg = '#EFFAF3', bd = '#C8EAD3', fg = '#1D6F42', tag = '顺利直进'
      if (dw < d.minW) { bg = '#FFF2F0'; bd = '#F2C4BE'; fg = '#B83B2B'; tag = '门宽偏窄' }
      else if (d.maxLen > diag) { bg = '#FFF2F0'; bd = '#F2C4BE'; fg = '#B83B2B'; tag = '建议换分段款' }
      else if (d.maxLen > ht) { bg = '#FFF8EB'; bd = '#F0D9B0'; fg = '#8D5F1D'; tag = '斜角可进(' + diag + 'cm)' }
      return { id: p.id, name: p.name, note: d.note, bg: bg, bd: bd, fg: fg, tag: tag }
    })
  },

  onElInput(e) {
    const k = e.currentTarget.dataset.k
    this.setData({ [k]: e.detail.value }, () => this.refresh())
  },

  applyBudget(e) {
    const b = e.currentTarget.dataset.b
    const cfg = BUDGET_PLANS[b]
    if (!cfg) return
    const cart = {}
    cfg.items.forEach(id => { cart[id] = (cart[id] || 0) + 1 })
    remote.saveCart(cart)
    remote.claimCoupon(cfg.cp)
    this.setData({ budgetKey: b })
    this.refresh()
    wx.showToast({ title: '已配齐' + cfg.name, icon: 'none' })
  },

  loadPkg(e) {
    const pkg = PKG_DEFS.find(p => p.id === e.currentTarget.dataset.id)
    if (!pkg) return
    const cart = {}
    pkg.items.forEach(id => { cart[id] = (cart[id] || 0) + 1 })
    remote.saveCart(cart)
    this.setData({ budgetKey: '' })
    this.refresh()
    wx.showToast({ title: '已载入套餐', icon: 'none' })
  },

  chgQty(e) {
    const id = e.currentTarget.dataset.id, d = Number(e.currentTarget.dataset.d)
    const cart = remote.getCart()
    cart[id] = (cart[id] || 0) + d
    if (cart[id] <= 0) delete cart[id]
    remote.saveCart(cart)
    this.refresh()
  },

  goVisit() {
    const want = this.data.lines.map(l => l.name + '×' + l.qty).join('、')
    shop.go('/pages/visit/visit?want=' + encodeURIComponent(want))
  },

  exportPoster() {
    if (!this.data.lines.length) { wx.showToast({ title: '清单为空', icon: 'none' }); return }
    const store = remote.getStore()
    wx.showLoading({ title: '生成高清海报...' })
    wx.createSelectorQuery().select('#posterCanvas').fields({ node: true }).exec(res => {
      if (!res || !res[0] || !res[0].node) { wx.hideLoading(); return }
      const canvas = res[0].node
      const W = 750, H = Math.max(960, 480 + this.data.lines.length * 64)
      canvas.width = W; canvas.height = H
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H)
      ctx.strokeStyle = '#EAE6DF'; ctx.lineWidth = 2; ctx.strokeRect(24, 24, W - 48, H - 48)
      ctx.fillStyle = '#B88A52'; ctx.font = 'bold 18px sans-serif'; ctx.fillText('LINFENG GALLERY · 透明报价方案单', 54, 82)
      ctx.fillStyle = '#181715'; ctx.font = 'bold 34px sans-serif'; ctx.fillText(store.name + ' · 全屋置家清单', 54, 130, W - 108)
      let y = 210
      this.data.lines.forEach(ln => {
        ctx.fillStyle = '#181715'; ctx.font = 'bold 22px sans-serif'; ctx.fillText(ln.name + ' ×' + ln.qty, 54, y, 470)
        ctx.fillStyle = '#B88A52'; ctx.textAlign = 'right'; ctx.fillText('¥' + (ln.priceNum * ln.qty), W - 54, y, 160)
        ctx.textAlign = 'left'; y += 58
      })
      ctx.fillStyle = '#FAF6EF'; ctx.fillRect(48, y + 10, W - 96, 130)
      ctx.fillStyle = '#181715'; ctx.font = 'bold 26px sans-serif'; ctx.fillText('预估到手总价：¥' + this.data.finalPrice, 72, y + 68, W - 144)
      ctx.fillStyle = '#7C7770'; ctx.font = '18px sans-serif'; ctx.fillText('已自动抵扣礼券 ¥' + this.data.discount + ' · 展厅微信：' + store.wechat, 72, y + 110, W - 144)

      wx.canvasToTempFilePath({
        canvas: canvas,
        success: (r) => {
          wx.hideLoading()
          wx.previewImage({ urls: [r.tempFilePath] })
        },
        fail: () => { wx.hideLoading(); wx.showToast({ title: '生成失败', icon: 'none' }) }
      })
    })
  }
})
