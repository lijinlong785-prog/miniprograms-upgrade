const api = require('../../utils/api.js')
const localStore = require('../../data/store.js')
Page({
  data: { store: localStore },
  onShow() { api.getStore().then(s => { if (s) this.setData({ store: s }) }) },
  goCare() { wx.navigateTo({ url: '/pages/care/care' }) },
  goFaq() { wx.navigateTo({ url: '/pages/faq/faq' }) },
  goPrivacy() { wx.navigateTo({ url: '/pages/privacy/privacy' }) },
  goAdmin() { wx.navigateTo({ url: '/pages/admin/admin' }) }
})
