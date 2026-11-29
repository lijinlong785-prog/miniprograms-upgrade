const api = require('../../utils/api.js')

Page({
  data: { remoteUrl: '', store: {}, dogs: [] },
  onShow() {
    this.setData({ remoteUrl: api.getRemoteUrl() })
    api.getStore().then(s => { if (s) this.setData({ store: s }) })
    api.getDogs().then(d => this.setData({ dogs: d }))
  },
  onRemote(e) { this.setData({ remoteUrl: e.detail.value }) },
  onDogInp(e) {
    const i = e.currentTarget.dataset.i, f = e.currentTarget.dataset.f
    const upd = {}
    upd['dogs[' + i + '].' + f] = e.detail.value
    this.setData(upd)
  },
  toggleSold(e) {
    const i = e.currentTarget.dataset.i
    const next = this.data.dogs[i].status === '在售' ? '已售' : '在售'
    const upd = {}
    upd['dogs[' + i + '].status'] = next
    if (next === '已售') upd['dogs[' + i + '].soldAt'] = '近期已售'
    this.setData(upd)
  },
  pickPhoto(e) {
    const i = e.currentTarget.dataset.i
    wx.chooseMedia({
      count: 1, mediaType: ['image'], sourceType: ['album', 'camera'],
      success: (res) => {
        const p = res.tempFiles && res.tempFiles[0] && res.tempFiles[0].tempFilePath
        if (!p) return
        const upd = {}
        upd['dogs[' + i + '].cover'] = p
        this.setData(upd)
        wx.showToast({ title: '已换真狗照片，记得点保存', icon: 'none' })
      }
    })
  },
  addNewDog() {
    const list = this.data.dogs.slice()
    const n = list.length + 1
    list.unshift({
      id: 'd' + Date.now(), code: 'UP-NEW-' + (n < 10 ? '0' + n : n),
      breed: '泰迪', nickname: '新窝奶油宝', sex: '妹妹', born: '2026-09-01',
      age: '2.5个月', weight: '1.1kg', color: '奶咖香槟', vaccine: '已打1针英特威四联',
      doses: 1, deworm: '体内外驱虫已完成', parents: '父母均在舍可视频看',
      price: '2,680', status: '在售', soldAt: '', why: '新窝断奶干饭香，毛量厚实。',
      cover: '/images/dog_teddy.png'
    })
    this.setData({ dogs: list })
    wx.showToast({ title: '已上新宝宝，请改资料并保存', icon: 'none' })
  },
  saveLocal() {
    api.setRemoteUrl(this.data.remoteUrl)
    api.saveOverride({ updatedAt: new Date().toISOString(), store: this.data.store, dogs: this.data.dogs })
    wx.showToast({ title: '已保存并生效', icon: 'none' })
  },
  pullRemote() {
    api.setRemoteUrl(this.data.remoteUrl)
    wx.showLoading({ title: '拉取 dogs.json...' })
    api.syncRemoteDogs(this.data.remoteUrl).then(r => {
      wx.hideLoading()
      if (r.synced) {
        api.getDogs().then(d => this.setData({ dogs: d }))
        wx.showToast({ title: '同步成功 (' + r.count + '只)', icon: 'none' })
      } else {
        wx.showToast({ title: '请先填写远程 dogs.json 地址', icon: 'none' })
      }
    }).catch(() => {
      wx.hideLoading()
      wx.showToast({ title: '拉取失败，请检查 HTTPS 地址', icon: 'none' })
    })
  },
  resetDef() {
    api.clearOverride()
    api.getDogs().then(d => this.setData({ dogs: d }))
    wx.showToast({ title: '已恢复本地默认数据', icon: 'none' })
  },
  copyJson() {
    this.saveLocal()
    const payload = JSON.stringify({ updatedAt: new Date().toISOString(), store: this.data.store, dogs: this.data.dogs }, null, 2)
    wx.setClipboardData({
      data: payload,
      success: () => wx.showToast({ title: 'dogs.json 已复制到剪贴板', icon: 'none' })
    })
  }
})
