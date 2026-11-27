const store = require('../../data/store.js')

Page({
  data: { store: store, list: store.privacy },
  copyWx() {
    wx.setClipboardData({ data: store.wechat })
    wx.showToast({ title: '微信号已复制', icon: 'none' })
  }
})
