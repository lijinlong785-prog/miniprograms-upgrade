const api = require('../../utils/api.js')

Page({
  data: { store: {}, raw: [], bag: { g1: 1, g7: 1 }, isMember: true, items: [], sub: 0, saved: 0, total: 0, shipPct: 0, shipTip: '' },
  onShow() {
    const savedBag = wx.getStorageSync('updog_bag')
    const savedMem = wx.getStorageSync('updog_member')
    const patch = {}
    if (savedBag && typeof savedBag === 'object') patch.bag = savedBag
    if (typeof savedMem === 'boolean') patch.isMember = savedMem
    if (Object.keys(patch).length) this.setData(patch)
    api.getStore().then(s => { if (s) this.setData({ store: s }) })
    api.getGoods().then(raw => { this.setData({ raw: raw }, () => this.recalc()) })
  },
  toggleMember(e) {
    wx.setStorageSync('updog_member', e.detail.value)
    this.setData({ isMember: e.detail.value }, () => this.recalc())
  },
  chg(e) {
    const id = e.currentTarget.dataset.id, d = Number(e.currentTarget.dataset.d)
    const bag = Object.assign({}, this.data.bag)
    bag[id] = Math.max(0, (bag[id] || 0) + d)
    if (bag[id] === 0) delete bag[id]
    wx.setStorageSync('updog_bag', bag)
    this.setData({ bag: bag }, () => this.recalc())
  },
  recalc() {
    let sub = 0
    const items = this.data.raw.map(g => {
      const p = Number(g.price) || 0
      const q = this.data.bag[g.id] || 0
      sub += p * q
      return Object.assign({}, g, { numPrice: p, discPrice: Math.round(p * 0.9), qty: q })
    })
    const total = this.data.isMember ? Math.round(sub * 0.9) : sub
    const saved = sub - total
    const shipPct = Math.min(100, Math.round((total / 200) * 100))
    const shipTip = total >= 200 ? '已满 ¥200 · 享全国包邮发货！' : ('差 ¥' + (200 - total) + ' 享满 ¥200 全国包邮')
    this.setData({ items: items, sub: sub, saved: saved, total: total, shipPct: shipPct, shipTip: shipTip })
  },
  copyOrder() {
    const lines = this.data.items.filter(i => i.qty > 0).map(i => i.name + '(' + i.spec + ') ×' + i.qty)
    if (!lines.length) { wx.showToast({ title: '购物袋还是空的', icon: 'none' }); return }
    const txt = 'UP唐犬舍购物袋：\n' + lines.join('\n') + '\n家长9折：' + (this.data.isMember ? '已享' : '未选') + '\n合计：¥' + this.data.total
    wx.setClipboardData({
      data: txt,
      success: () => wx.showToast({ title: '已复制，发微信 ' + (this.data.store.wechat || ''), icon: 'none' })
    })
  }
})
