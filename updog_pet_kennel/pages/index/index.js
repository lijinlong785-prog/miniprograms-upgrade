const api = require('../../utils/api.js')
const localStore = require('../../data/store.js')

const RULER_CFG = {
  teddy:  { img: '/images/dog_teddy.png', h2: 13, h12: 26, w2: 1.1, w12: 3.6 },
  pom:    { img: '/images/dog_pomeranian.png', h2: 11, h12: 21, w2: 0.8, w12: 2.5 },
  bichon: { img: '/images/dog_bichon.png', h2: 13, h12: 27, w2: 1.2, w12: 4.5 }
}

Page({
  data: {
    store: localStore,
    petCount: 0,
    stars: [
      { key: 'teddy', breed: '泰迪', name: '泰迪熊犬', badge: '智商第2·不掉毛', img: '/images/dog_teddy.png', traits: '圆脸泰迪妆 · 零体味 · 1周学会定点', bubbleText: '', bubbles: ['呜呜再摸一下下嘛~', '尾巴摇成小风扇啦！', '今天干饭超香的！'] },
      { key: 'pom', breed: '博美', name: '博美犬', badge: '蓬松云朵·超轻巧', img: '/images/dog_pomeranian.png', traits: '成年仅 2.5kg · 甜美笑脸 · 单手能抱', bubbleText: '', bubbles: ['汪呜~耳朵立起来啦！', '摸摸头毛毛更蓬松哦！', '我是小甜心不是蒲公英~'] },
      { key: 'bichon', breed: '比熊', name: '比熊犬', badge: '棉花糖圆头', img: '/images/dog_bichon.png', traits: '纯白卷毛 · 零攻击性 · 超级黏人贴贴', bubbleText: '', bubbles: ['贴贴！我要坐你腿上~', '像不像刚出炉的棉花糖？', '给你看我的黑豆豆眼！'] }
    ],
    rulerKey: 'teddy',
    rulerAge: 3,
    rulerImg: '/images/dog_teddy.png',
    rulerCm: 16,
    rulerKg: '1.7',
    rulerRpx: 128
  },

  onShow() {
    api.getStore().then(s => { if (s) this.setData({ store: s }) })
    this.calcRuler(this.data.rulerKey, this.data.rulerAge)
  },

  petHead(e) {
    const i = Number(e.currentTarget.dataset.i)
    const cnt = this.data.petCount + 1
    const s = this.data.stars[i]
    const msg = s.bubbles[cnt % s.bubbles.length]
    const upd = { petCount: cnt }
    upd['stars[' + i + '].bubbleText'] = msg
    this.setData(upd)
    wx.vibrateShort({ type: 'light' })
  },

  setRulerBreed(e) {
    const k = e.currentTarget.dataset.k
    this.calcRuler(k, this.data.rulerAge)
  },
  onRulerSlide(e) {
    this.calcRuler(this.data.rulerKey, Number(e.detail.value))
  },
  calcRuler(key, age) {
    const c = RULER_CFG[key] || RULER_CFG.teddy
    const t = Math.pow((age - 2) / 10, 0.72)
    const cm = Math.round(c.h2 + (c.h12 - c.h2) * t)
    const kg = (c.w2 + (c.w12 - c.w2) * t).toFixed(1)
    this.setData({ rulerKey: key, rulerAge: age, rulerImg: c.img, rulerCm: cm, rulerKg: kg, rulerRpx: cm * 8 })
  },

  goDogs() { wx.navigateTo({ url: '/pages/dogs/dogs' }) },
  goBreed(e) { wx.navigateTo({ url: '/pages/dogs/dogs?breed=' + encodeURIComponent(e.currentTarget.dataset.b) }) },
  goCare() { wx.navigateTo({ url: '/pages/care/care' }) },
  goShop() { wx.navigateTo({ url: '/pages/shop/shop' }) },
  goVisit() { wx.navigateTo({ url: '/pages/visit/visit' }) },
  goFaq() { wx.navigateTo({ url: '/pages/faq/faq' }) },
  goAbout() { wx.navigateTo({ url: '/pages/about/about' }) },
  onShareAppMessage() {
    return { title: 'UP唐犬舍 · 泰迪/博美/比熊奶油小宝宝，随时视频选狗', path: '/pages/index/index', imageUrl: '/images/hero.jpg' }
  }
})
