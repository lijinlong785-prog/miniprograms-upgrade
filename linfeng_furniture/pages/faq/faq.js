const faq = require('../../data/faq.js')
Page({
  data: { list: faq, openIdx: 0 },
  toggle(e) {
    const i = Number(e.currentTarget.dataset.i)
    this.setData({ openIdx: this.data.openIdx === i ? -1 : i })
  }
})
