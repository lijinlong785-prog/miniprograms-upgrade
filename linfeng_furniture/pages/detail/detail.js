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
  bookItem() {
    shop.go('/pages/visit/visit?want=' + encodeURIComponent(this.data.p.name))
  },
  onShareAppMessage() {
    return { title: this.data.p.name + ' · ¥' + this.data.p.price + '（林峰家私现货）', path: '/pages/detail/detail?id=' + this.data.p.id, imageUrl: this.data.p.img }
  }
})
