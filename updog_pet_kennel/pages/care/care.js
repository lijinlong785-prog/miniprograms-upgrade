const QS = [
  { q: '1/3 你最看重哪一点？', opts: [{ t: '不掉毛、家里干净好打理', b: '泰迪' }, { t: '迷你轻巧、单手可抱高颜值', b: '博美' }, { t: '性格软糯黏人、治愈棉花糖', b: '比熊' }] },
  { q: '2/3 理想中的互动性格？', opts: [{ t: '极聪明，一教就会握手定点', b: '泰迪' }, { t: '活泼机灵、出门回头率爆表', b: '博美' }, { t: '温顺零脾气、喜欢贴贴撒娇', b: '比熊' }] },
  { q: '3/3 你最喜欢的毛色风格？', opts: [{ t: '温暖浅棕泰迪熊色', b: '泰迪' }, { t: '仙女纯白或奶油金炸毛', b: '博美' }, { t: '雪白大圆头自带眼线', b: '比熊' }] }
]

Page({
  data: {
    step: 0, curQ: QS[0], scores: { 泰迪: 0, 博美: 0, 比熊: 0 }, quizDone: false, quizResult: '', quizWhy: '',
    breed: '泰迪', age: '3', weight: '1.8', dailyG: 76, meals: 4, perMeal: 19, feedNote: '',
    costBreed: 'teddy', costGroom: 'shop', costInit: 420, costMonthly: 260, costSave: 294, costNote: '',
    guide: [
      { d: 'Day 1', t: '进门先围栏静养，千万别洗澡！', c: '刚换环境容易应激，准备清水和熟悉味道的小毯子。' },
      { d: 'Day 2', t: '少量多餐，温水泡软幼犬粮', c: '按犬舍同款粮每日 3–4 顿，温水泡 15 分钟至无硬芯。' },
      { d: 'Day 3', t: '观察便便，建立尿垫定点习惯', c: '睡醒和饭后 15 分钟抱上尿垫，尿对给冻干奖励。' },
      { d: 'Day 4-5', t: '杜绝喂人食与牛奶巧克力', c: '保持室内温暖不吹穿堂风，观察饮水与精神状态。' },
      { d: 'Day 6-7', t: '核对下一针疫苗，稳过观察期', c: '三针做完满 7 天后再出门遛弯和洗澡最安全。' }
    ]
  },
  onLoad() { this.calc(); this.calcCost() },
  pickQuiz(e) {
    const opt = this.data.curQ.opts[Number(e.currentTarget.dataset.i)]
    const sc = Object.assign({}, this.data.scores)
    sc[opt.b] = (sc[opt.b] || 0) + 1
    const next = this.data.step + 1
    if (next < QS.length) {
      this.setData({ step: next, curQ: QS[next], scores: sc })
    } else {
      let best = '泰迪'
      if (sc['博美'] > sc[best]) best = '博美'
      if (sc['比熊'] > sc[best]) best = '比熊'
      const whyMap = { 泰迪: '聪明不掉毛、零体味，最适合居家陪伴！', 博美: '迷你蓬松小甜心，单手可抱颜值在线！', 比熊: '雪白棉花糖性格超好，每天治愈贴贴！' }
      this.setData({ scores: sc, quizDone: true, quizResult: best, quizWhy: whyMap[best] })
    }
  },
  resetQuiz() { this.setData({ step: 0, curQ: QS[0], scores: { 泰迪: 0, 博美: 0, 比熊: 0 }, quizDone: false }) },
  goMatchBreed() { wx.navigateTo({ url: '/pages/dogs/dogs?breed=' + encodeURIComponent(this.data.quizResult) }) },
  setBreed(e) { this.setData({ breed: e.currentTarget.dataset.b }, () => this.calc()) },
  onAge(e) { this.setData({ age: e.detail.value }, () => this.calc()) },
  onWeight(e) { this.setData({ weight: e.detail.value }, () => this.calc()) },
  calc() {
    const age = Math.max(2, Number(this.data.age) || 3)
    const kg = Math.max(0.5, Number(this.data.weight) || 1.8)
    const ratio = age <= 3 ? 0.042 : (age <= 6 ? 0.035 : 0.025)
    const dailyG = Math.round(kg * 1000 * ratio)
    const meals = age <= 3 ? 4 : (age <= 6 ? 3 : 2)
    const perMeal = Math.round(dailyG / meals)
    const stage = age <= 3 ? '冠能幼犬离乳奶糕（温水泡软）' : (age <= 10 ? '皇家小型犬幼犬粮' : '渴望/爱肯拿成犬粮')
    this.setData({ dailyG: dailyG, meals: meals, perMeal: perMeal, feedNote: '建议每日饮水约 ' + Math.round(kg * 65) + 'ml，推荐主粮：' + stage })
  },
  setCostBreed(e) { this.setData({ costBreed: e.currentTarget.dataset.b }, () => this.calcCost()) },
  setCostGroom(e) { this.setData({ costGroom: e.currentTarget.dataset.g }, () => this.calcCost()) },
  calcCost() {
    const map = {
      teddy:  { init: 420, food: 105, deworm: 35, shop: 120, home: 45 },
      pom:    { init: 400, food: 95,  deworm: 35, shop: 90,  home: 35 },
      bichon: { init: 450, food: 110, deworm: 35, shop: 140, home: 55 }
    }
    const c = map[this.data.costBreed] || map.teddy
    const groom = this.data.costGroom === 'shop' ? c.shop : c.home
    const monthly = c.food + c.deworm + groom
    const save = Math.round((c.food + c.deworm) * 12 * 0.1 + 126)
    const note = '明细：进口幼犬粮约 ¥' + c.food + '/月 + 驱虫约 ¥' + c.deworm + '/月 + 洗护约 ¥' + groom + '/月。犬舍实话：首月仅需备围栏/食盆/尿垫和过渡粮，别买智商税！'
    this.setData({ costInit: c.init, costMonthly: monthly, costSave: save, costNote: note })
  },
  addStarterKit() {
    const bag = wx.getStorageSync('updog_bag') || {}
    bag.g1 = (bag.g1 || 0) + 1
    bag.g7 = (bag.g7 || 0) + 1
    bag.g4 = (bag.g4 || 0) + 1
    wx.setStorageSync('updog_bag', bag)
    wx.showToast({ title: '已加入新手必备3件到零食袋', icon: 'none' })
    setTimeout(() => wx.switchTab({ url: '/pages/shop/shop' }), 450)
  }
})
