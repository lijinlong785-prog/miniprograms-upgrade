const remote = require('../../utils/remote.js')
Page({
  data: { store: {} },
  onShow() { this.setData({ store: remote.getStore() }) },
  goPlan() { wx.navigateTo({ url: '/pages/plan/plan' }) },
  goStudio() { wx.navigateTo({ url: '/pages/studio/studio' }) },
  goCases() { wx.navigateTo({ url: '/pages/cases/cases' }) },
  goFaq() { wx.navigateTo({ url: '/pages/faq/faq' }) },
  goPrivacy() { wx.navigateTo({ url: '/pages/privacy/privacy' }) },
  goAdmin() { wx.navigateTo({ url: '/pages/admin/admin' }) }
})
