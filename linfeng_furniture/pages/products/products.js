const remote = require('../../utils/remote.js')
const shop = require('../../utils/shop.js')

Page({
  data: {
    cats: ['全部', '客厅', '餐厅', '卧室', '儿童房'],
    cat: '全部', kw: '', sort: 'default',
    list: [], cmpIds: [], showCmp: false, cmpA: {}, cmpB: {}
  },
  onShow() {
    const q = shop.takeTabParams('/pages/products/products')
    if (q && q.cat) this.setData({ cat: q.cat })
    this.refresh()
  },
  refresh() {
    const kw = (this.data.kw || '').trim().toLowerCase()
    const cmpIds = this.data.cmpIds
    let arr = remote.getProducts().filter(p => {
      if (this.data.cat !== '全部' && p.cat !== this.data.cat) return false
      if (kw && (p.name + p.material + p.series).toLowerCase().indexOf(kw) < 0) return false
      return true
    }).map(p => Object.assign({}, p, {
      isOrder: p.stock.indexOf('可订') >= 0,
      isCmp: cmpIds.indexOf(p.id) >= 0
    }))
    if (this.data.sort === 'asc') arr.sort((a, b) => a.priceNum - b.priceNum)
    if (this.data.sort === 'stock') arr.sort((a, b) => (b.isOrder ? 0 : 1) - (a.isOrder ? 0 : 1))
    this.setData({ list: arr })
  },
  onSearch(e) { this.setData({ kw: e.detail.value }, () => this.refresh()) },
  setCat(e) { this.setData({ cat: e.currentTarget.dataset.c }, () => this.refresh()) },
  setSort(e) { this.setData({ sort: e.currentTarget.dataset.s }, () => this.refresh()) },
  goDetail(e) { wx.navigateTo({ url: '/pages/detail/detail?id=' + e.currentTarget.dataset.id }) },
  addCart(e) {
    remote.addToCart(e.currentTarget.dataset.id)
    wx.showToast({ title: '已加入全屋方案', icon: 'none' })
  },
  toggleCmp(e) {
    const id = e.currentTarget.dataset.id
    const arr = this.data.cmpIds.slice()
    const i = arr.indexOf(id)
    if (i >= 0) arr.splice(i, 1)
    else { if (arr.length >= 2) arr.shift(); arr.push(id) }
    this.setData({ cmpIds: arr }, () => this.refresh())
  },
  openCmp() {
    if (this.data.cmpIds.length < 2) { wx.showToast({ title: '请再选 1 款进行对照', icon: 'none' }); return }
    const a = remote.getProduct(this.data.cmpIds[0])
    const b = remote.getProduct(this.data.cmpIds[1])
    this.setData({ cmpA: a || {}, cmpB: b || {}, showCmp: true })
  },
  closeCmp() { this.setData({ showCmp: false }) },
  noop() {}
})
