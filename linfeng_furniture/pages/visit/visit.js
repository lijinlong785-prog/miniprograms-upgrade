const remote = require('../../utils/remote.js')
const shop = require('../../utils/shop.js')

Page({
  data: {
    store: {},
    type: '到店看样',
    slots: ['今天 14:00–16:30', '明天 10:00–12:00', '明天 14:00–17:00', '周末预约'],
    slot: '明天 10:00–12:00',
    form: { name: '', tel: '', addr: '', want: '' },
    vipCode: ''
  },
  onShow() {
    const savedVip = wx.getStorageSync('lf_vip_last') || ''
    this.setData({ store: remote.getStore(), vipCode: this.data.vipCode || savedVip })
    const q = shop.takeTabParams('/pages/visit/visit')
    if (q && q.want) this.setData({ 'form.want': q.want })
  },
  setType(e) { this.setData({ type: e.currentTarget.dataset.t }) },
  setSlot(e) { this.setData({ slot: e.currentTarget.dataset.s }) },
  onName(e) { this.setData({ 'form.name': e.detail.value }) },
  onTel(e) { this.setData({ 'form.tel': e.detail.value }) },
  onAddr(e) { this.setData({ 'form.addr': e.detail.value }) },
  onWant(e) { this.setData({ 'form.want': e.detail.value }) },
  submit() {
    const f = this.data.form
    const name = (f.name || '').trim()
    const tel = (f.tel || '').trim()
    if (!name) { wx.showToast({ title: '请填写称呼', icon: 'none' }); return }
    if (tel && !/^1\d{10}$/.test(tel) && !/^\d{3,4}-?\d{7,8}$/.test(tel)) {
      wx.showToast({ title: '手机号格式有误，请检查', icon: 'none' }); return
    }
    if (this.data.type === '上门量尺寸' && !(f.addr || '').trim()) {
      wx.showToast({ title: '量尺寸请写一下小区名', icon: 'none' }); return
    }
    const code = 'LF-' + Math.floor(100000 + Math.random() * 900000)
    const txt = '林峰家私 VIP预约(' + code + ')\n服务：' + this.data.type + '\n时段：' + this.data.slot + '\n称呼：' + name + '\n电话：' + (tel || '未填') + '\n小区：' + (f.addr || '到店') + '\n意向：' + (f.want || '自由体验')
    this.setData({ vipCode: code })
    wx.setStorageSync('lf_vip_last', code)
    wx.setClipboardData({
      data: txt,
      success: () => wx.showToast({ title: 'VIP凭证已复制，粘贴发老板微信即可', icon: 'none' })
    })
  },
  nav() { shop.openNav() },
  copyWx() { shop.copyWx() },
  call() { shop.callStore() }
})
