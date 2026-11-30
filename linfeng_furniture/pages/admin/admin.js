const remote = require('../../utils/remote.js')

Page({
  data: { remoteUrl: '', store: {}, products: [] },
  onShow() {
    this.setData({
      remoteUrl: remote.getRemoteUrl(),
      store: remote.getStore(),
      products: remote.getProducts()
    })
  },
  onRemoteInput(e) { this.setData({ remoteUrl: e.detail.value }) },
  onStoreInput(e) {
    const f = e.currentTarget.dataset.f
    this.setData({ ['store.' + f]: e.detail.value })
  },
  onProdInput(e) {
    const i = e.currentTarget.dataset.i, f = e.currentTarget.dataset.f
    const upd = {}
    upd['products[' + i + '].' + f] = e.detail.value
    if (f === 'img') upd['products[' + i + '].big'] = e.detail.value
    this.setData(upd)
  },
  pickLocalPhoto(e) {
    const i = e.currentTarget.dataset.i
    wx.chooseMedia({
      count: 1, mediaType: ['image'], sourceType: ['album', 'camera'],
      success: (res) => {
        const p = res.tempFiles && res.tempFiles[0] && res.tempFiles[0].tempFilePath
        if (!p) return
        const upd = {}
        upd['products[' + i + '].img'] = p
        upd['products[' + i + '].big'] = p
        this.setData(upd)
        wx.showToast({ title: '已换图，记得点保存', icon: 'none' })
      }
    })
  },
  mapTo3d(e) {
    const p = this.data.products[e.currentTarget.dataset.i]
    if (!p) return
    const map = { p1: 'sofa', p2: 'sofa', p10: 'sofa', p3: 'tv', p4: 'dining', p5: 'dining', p12: 'dining', p6: 'wardrobe', p7: 'bed', p9: 'bunk', p11: 'bed', p8: 'vanity' }
    const sc = map[p.id] || 'sofa'
    wx.navigateTo({ url: '/pages/studio/studio?mode=3d&scene=' + sc + '&photo=' + encodeURIComponent(p.img) })
  },
  addNewProd() {
    const list = this.data.products.slice()
    const id = 'p' + (list.length + 1)
    list.unshift({
      id: id, name: '门店新到现货家具', cat: '客厅', series: '门店上新',
      material: '展厅严选环保主材', size: '标准尺寸（支持代订微调）',
      price: '1,980', stock: '现货 2 件', lead: '现货 · 今天下单明天送',
      desc: '门店最新摆场现货，欢迎到乐山展厅亲自体验实物做工。',
      honest: '支持展厅明码验货，乐山市中区满 ¥3,000 免费送装。',
      custom: '支持颜色与尺寸代订微调', img: '/images/v4/sofa_cream.jpg', big: '/images/v4/sofa_cream.jpg', photo: ''
    })
    this.setData({ products: list })
    wx.showToast({ title: '已新增单品，请修改并保存', icon: 'none' })
  },
  saveLocal() {
    remote.setRemoteUrl(this.data.remoteUrl)
    remote.saveOverride({ updatedAt: new Date().toISOString(), store: this.data.store, products: this.data.products })
    wx.showToast({ title: '已保存到本机并实时生效', icon: 'none' })
  },
  pullRemote() {
    remote.setRemoteUrl(this.data.remoteUrl)
    wx.showLoading({ title: '拉取远程 JSON...' })
    remote.syncRemote(this.data.remoteUrl).then(r => {
      wx.hideLoading()
      if (r.synced) {
        this.setData({ store: remote.getStore(), products: remote.getProducts() })
        wx.showToast({ title: '同步成功 (' + r.count + '款)', icon: 'none' })
      } else {
        wx.showToast({ title: '请先填写远程 data.json 地址', icon: 'none' })
      }
    }).catch(() => {
      wx.hideLoading()
      wx.showToast({ title: '拉取失败，请检查 HTTPS 域名配置', icon: 'none' })
    })
  },
  resetDefault() {
    remote.clearOverride()
    this.setData({ store: remote.getStore(), products: remote.getProducts() })
    wx.showToast({ title: '已恢复出厂本地数据', icon: 'none' })
  },
  copyExportJson() {
    this.saveLocal()
    const payload = JSON.stringify({ updatedAt: new Date().toISOString(), store: this.data.store, products: this.data.products }, null, 2)
    wx.setClipboardData({
      data: payload,
      success: () => wx.showToast({ title: 'data.json 已复制到剪贴板', icon: 'none' })
    })
  }
})
