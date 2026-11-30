const api = require('../../utils/api.js')
const localStore = require('../../data/store.js')
const contact = require('../../utils/contact.js')

Page({
  data: {
    store: localStore,
    availDogs: [],
    selectedDog: '',
    slots: ['今天 14:30–16:00', '今天 17:00–18:30', '明天 10:00–11:30', '明天 15:00–17:00'],
    slot: '今天 14:30–16:00',
    watches: [
      { t: '看干饭食欲', on: true },
      { t: '看跑跳精神', on: true },
      { t: '看狗爸妈', on: false },
      { t: '看疫苗本', on: true }
    ],
    form: { name: '', wechat: '' },
    ticketCode: '',
    watchSummary: ''
  },
  onLoad(q) {
    const saved = wx.getStorageSync('updog_vip_ticket')
    if (saved && saved.ticketCode) {
      this.setData({ ticketCode: saved.ticketCode, watchSummary: saved.watchSummary || '', slot: saved.slot || this.data.slot })
    }
    api.getStore().then(s => { if (s) this.setData({ store: s }) })
    api.getDogs().then(list => {
      const avail = list.filter(d => d.status === '在售')
      let def = avail.length ? avail[0].code : ''
      if (q && q.dogId) {
        const hit = avail.find(d => d.id === q.dogId)
        if (hit) def = hit.code
      }
      this.setData({ availDogs: avail, selectedDog: def })
    })
  },
  pickDog(e) { this.setData({ selectedDog: e.currentTarget.dataset.c }) },
  pickSlot(e) { this.setData({ slot: e.currentTarget.dataset.s }) },
  toggleWatch(e) {
    const i = Number(e.currentTarget.dataset.i)
    const upd = {}
    upd['watches[' + i + '].on'] = !this.data.watches[i].on
    this.setData(upd)
  },
  onName(e) { this.setData({ 'form.name': e.detail.value }) },
  onWx(e) { this.setData({ 'form.wechat': e.detail.value }) },
  submit() {
    const name = (this.data.form.name || '').trim()
    const wechat = (this.data.form.wechat || '').trim()
    if (!name) { wx.showToast({ title: '请写个称呼', icon: 'none' }); return }
    if (!wechat) { wx.showToast({ title: '请留微信号方便发视频', icon: 'none' }); return }
    const reqs = this.data.watches.filter(w => w.on).map(w => w.t).join(' / ') || '全景看狗'
    const code = 'UP-' + Math.floor(10000 + Math.random() * 90000)
    const txt = 'UP唐犬舍 VIP视频预约(' + code + ')\n宝宝：' + this.data.selectedDog + '\n时段：' + this.data.slot + '\n想看：' + reqs + '\n称呼：' + name + '\n微信：' + wechat
    this.setData({ ticketCode: code, watchSummary: reqs })
    wx.setStorageSync('updog_vip_ticket', { ticketCode: code, watchSummary: reqs, slot: this.data.slot, selectedDog: this.data.selectedDog })
    api.submitBooking({ type: '视频选狗', name: name, wechat: wechat, time: this.data.slot, note: this.data.selectedDog + ' | ' + reqs }).catch(() => {})
    wx.setClipboardData({
      data: txt,
      success: () => wx.showToast({ title: '预约券已复制，粘贴发犬舍微信即可', icon: 'none' })
    })
  },
  nav() { contact.nav(this.data.store) },
  copyWx() { contact.copyWx(this.data.store) },
  call() { contact.call(this.data.store) }
})
