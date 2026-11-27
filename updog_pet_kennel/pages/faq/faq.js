const faq = require('../../data/faq.js')
const api = require('../../utils/api.js')
const localStore = require('../../data/store.js')
const contact = require('../../utils/contact.js')

Page({
  data: { list: faq, open: 0, store: localStore },
  onLoad() {
    api.getFaq().then(list => { if (list && list.length) this.setData({ list: list }) })
    api.getStore().then(s => { if (s) this.setData({ store: s }) })
  },
  toggle(e) {
    const i = e.currentTarget.dataset.i
    this.setData({ open: this.data.open === i ? -1 : i })
  },
  copyWx() { contact.copyWx(this.data.store) },
  call() { contact.call(this.data.store) },
  onShareAppMessage() {
    return { title: '在乐山买幼犬，这 10 个问题先问清楚', path: '/pages/faq/faq' }
  },
  onShareTimeline() {
    return { title: '疫苗怎么打、7 天观察期怎么算、狗市和犬舍差在哪' }
  }
})
