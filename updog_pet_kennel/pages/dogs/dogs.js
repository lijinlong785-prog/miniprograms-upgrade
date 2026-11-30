const api = require('../../utils/api.js')

Page({
  data: { breeds: ['全部', '泰迪', '博美', '比熊'], breed: '全部', kw: '', onlyAvail: false, all: [], list: [], cmpIds: [], showCmp: false, cmpList: [] },
  onLoad(q) {
    if (q && q.breed) this.setData({ breed: decodeURIComponent(q.breed) })
  },
  onShow() {
    api.getDogs().then(all => { this.setData({ all: all }, () => this.filter()) })
  },
  onSearch(e) { this.setData({ kw: e.detail.value }, () => this.filter()) },
  filter() {
    const cmpIds = this.data.cmpIds
    const kw = (this.data.kw || '').trim().toLowerCase()
    const list = this.data.all.filter(d => {
      if (this.data.breed !== '全部' && d.breed !== this.data.breed) return false
      if (this.data.onlyAvail && d.status !== '在售') return false
      if (kw && ((d.breed || '') + (d.nickname || '') + (d.code || '') + (d.color || '')).toLowerCase().indexOf(kw) < 0) return false
      return true
    }).map(d => Object.assign({}, d, { isCmp: cmpIds.indexOf(d.id) >= 0 }))
    this.setData({ list: list })
  },
  setBreed(e) { this.setData({ breed: e.currentTarget.dataset.b }, () => this.filter()) },
  toggleAvail() { this.setData({ onlyAvail: !this.data.onlyAvail }, () => this.filter()) },
  goDetail(e) { wx.navigateTo({ url: '/pages/detail/detail?id=' + e.currentTarget.dataset.id }) },
  toggleCmp(e) {
    const id = e.currentTarget.dataset.id
    const arr = this.data.cmpIds.slice()
    const i = arr.indexOf(id)
    if (i >= 0) arr.splice(i, 1)
    else { if (arr.length >= 3) arr.shift(); arr.push(id) }
    this.setData({ cmpIds: arr }, () => this.filter())
  },
  openCmp() {
    if (this.data.cmpIds.length < 2) { wx.showToast({ title: '请至少选 2 只对比', icon: 'none' }); return }
    const cmpList = this.data.cmpIds.map(id => this.data.all.find(d => d.id === id)).filter(Boolean)
    this.setData({ cmpList: cmpList, showCmp: true })
  },
  closeCmp() { this.setData({ showCmp: false }) },
  noop() {}
})
