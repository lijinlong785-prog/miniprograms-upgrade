const remote = require('../../utils/remote.js')
const shop = require('../../utils/shop.js')

Page({
  data: { p: {}, lightCls: 'l-day' },
  onLoad(q) {
    const p = remote.getProduct(q.id) || remote.getProducts()[0]
    this.setData({ p: p })
    wx.setNavigationBarTitle({ title: p.name })
  },
  setLight(e) { this.setData({ lightCls: e.currentTarget.dataset.c }) },
  addPlan() {
    remote.addToCart(this.data.p.id)
    wx.showToast({ title: '已加入全屋方案清单', icon: 'none' })
  },
  go3dScene() {
    const map = { p1: 'sofa', p2: 'sofa', p10: 'sofa', p3: 'tv', p4: 'dining', p5: 'dining', p12: 'dining', p6: 'wardrobe', p7: 'bed', p9: 'bunk', p11: 'bed', p8: 'vanity' }
    const sc = map[this.data.p.id] || 'sofa'
    wx.navigateTo({ url: '/pages/studio/studio?mode=3d&scene=' + sc })
  },
  bookItem() {
    shop.go('/pages/visit/visit?want=' + encodeURIComponent(this.data.p.name))
  },
  onShareAppMessage() {
    return { title: this.data.p.name + ' · ¥' + this.data.p.price + '（林峰家私现货）', path: '/pages/detail/detail?id=' + this.data.p.id, imageUrl: this.data.p.img }
  }
})
