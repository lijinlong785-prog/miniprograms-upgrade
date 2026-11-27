const remote = require('../../utils/remote.js')
const shop = require('../../utils/shop.js')

const PKG_DEFS = [
  { id: 'pkg1', tag: '89㎡ 两居轻享套', title: '奶油风两居 8 件现货套', items: ['p2','p4','p5','p5','p5','p5','p7','p10'], desc: '2.2m直排沙发 + 伸缩岩板餐桌 + 4餐椅 + 1.8m软包床含垫 + 圆茶几' },
  { id: 'pkg2', tag: '120㎡ 三居旗舰套', title: '全屋高定 10 件现货套', items: ['p1','p3','p4','p5','p5','p5','p5','p6','p7','p8'], desc: 'L型科技布沙发 + 2m电视柜茶几 + 伸缩餐桌4椅 + 到顶衣柜 + 软包床 + 斗柜' },
  { id: 'pkg3', tag: '140㎡ 四居臻选套', title: '二胎全屋 14 件套', items: ['p1','p3','p4','p5','p5','p5','p5','p5','p5','p6','p7','p7','p9','p8'], desc: 'L型沙发 + 视听组 + 餐桌6椅 + 衣柜 + 双大床 + 儿童上下床 + 斗柜' }
]

Page({
  data: { packages: [], lines: [], original: 0, discount: 0, finalPrice: 0, shipPct: 0, shipTip: '' },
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
    this.setData({ packages: pkgs, lines: lines, original: original, discount: discount, finalPrice: Math.max(0, original - discount), shipPct: shipPct, shipTip: shipTip })
  },

  loadPkg(e) {
    const pkg = PKG_DEFS.find(p => p.id === e.currentTarget.dataset.id)
    if (!pkg) return
    const cart = {}
    pkg.items.forEach(id => { cart[id] = (cart[id] || 0) + 1 })
    remote.saveCart(cart)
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
      ctx.fillStyle = '#181715'; ctx.font = 'bold 34px sans-serif'; ctx.fillText(store.name + ' · 全屋置家清单', 54, 130)
      let y = 210
      this.data.lines.forEach(ln => {
        ctx.fillStyle = '#181715'; ctx.font = 'bold 22px sans-serif'; ctx.fillText(ln.name + ' ×' + ln.qty, 54, y)
        ctx.fillStyle = '#B88A52'; ctx.textAlign = 'right'; ctx.fillText('¥' + (ln.priceNum * ln.qty), W - 54, y)
        ctx.textAlign = 'left'; y += 58
      })
      ctx.fillStyle = '#FAF6EF'; ctx.fillRect(48, y + 10, W - 96, 130)
      ctx.fillStyle = '#181715'; ctx.font = 'bold 26px sans-serif'; ctx.fillText('预估到手总价：¥' + this.data.finalPrice, 72, y + 68)
      ctx.fillStyle = '#7C7770'; ctx.font = '18px sans-serif'; ctx.fillText('已自动抵扣礼券 ¥' + this.data.discount + ' · 展厅微信：' + store.wechat, 72, y + 110)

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
