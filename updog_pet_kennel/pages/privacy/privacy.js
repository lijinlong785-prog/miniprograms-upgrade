const api = require('../../utils/api.js')
const localStore = require('../../data/store.js')
const contact = require('../../utils/contact.js')

Page({
  data: { list: localStore.privacy || [], store: localStore },
  onLoad() {
    api.getStore().then(s => {
      if (s && s.privacy) this.setData({ store: s, list: s.privacy })
    })
  },
  copyWx() { contact.copyWx(this.data.store) }
})
