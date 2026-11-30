const api = require('../../utils/api.js')

Page({
  data: { d: {}, store: {}, immuneSteps: [], unlockTip: '' },
  onLoad(q) {
    api.getStore().then(s => { if (s) this.setData({ store: s }) })
    api.getDog(q.id).then(d => {
      if (d) {
        const doses = Number(d.doses) || ((d.doseText || '').indexOf('3') >= 0 ? 3 : 2)
        const steps = [
          { t: '第1针二联', done: doses >= 1 },
          { t: '第2针四联', done: doses >= 2 },
          { t: '第3针六联', done: doses >= 3 },
          { t: '遛弯洗澡', done: doses >= 3 }
        ]
        const unlockTip = doses >= 3 ? '三针齐 · 满7天可遛弯' : ('差 ' + (3 - doses) + ' 针解锁户外')
        this.setData({ d: d, immuneSteps: steps, unlockTip: unlockTip })
        wx.setNavigationBarTitle({ title: d.breed + ' · ' + d.code })
      }
    })
  },
  bookVideo() {
    if (this.data.d.status === '已售') {
      wx.navigateTo({ url: '/pages/dogs/dogs?breed=' + encodeURIComponent(this.data.d.breed || '') })
      return
    }
    wx.navigateTo({ url: '/pages/visit/visit?dogId=' + this.data.d.id })
  },
  exportCert() {
    const d = this.data.d, st = this.data.store
    wx.showLoading({ title: '生成高清档案卡...' })
    wx.createSelectorQuery().select('#certCanvas').fields({ node: true }).exec(res => {
      if (!res || !res[0] || !res[0].node) { wx.hideLoading(); return }
      const canvas = res[0].node
      const W = 750, H = 960
      canvas.width = W; canvas.height = H
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = '#FFFDF7'; ctx.fillRect(0, 0, W, H)
      ctx.strokeStyle = '#F2CF93'; ctx.lineWidth = 6; ctx.strokeRect(24, 24, W - 48, H - 48)
      ctx.fillStyle = '#FF7E98'; ctx.font = 'bold 20px sans-serif'; ctx.fillText('UP TANG KENNEL · 电子疫苗驱虫溯源档案卡', 54, 86)
      ctx.fillStyle = '#5C4033'; ctx.font = 'bold 36px sans-serif'; ctx.fillText((d.breed || '') + ' · ' + (d.nickname || ''), 54, 138)
      ctx.fillStyle = '#9A7865'; ctx.font = '20px sans-serif'; ctx.fillText('编号 ' + (d.code || '') + '  |  ' + (d.status || ''), 54, 176)

      const finishDraw = () => {
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(54, 540, W - 108, 290)
        ctx.strokeStyle = '#F4DFC0'; ctx.lineWidth = 2; ctx.strokeRect(54, 540, W - 108, 290)
        ctx.fillStyle = '#5C4033'; ctx.font = 'bold 20px sans-serif'
        ctx.fillText('体态：' + d.born + ' · ' + d.age + ' · ' + d.sex + ' · ' + d.weight, 76, 592)
        ctx.fillText('疫苗：' + d.vaccine, 76, 646)
        ctx.fillText('驱虫：' + d.deworm, 76, 700)
        ctx.fillText('父母：' + d.parents, 76, 754)
        ctx.fillStyle = '#FF6B8A'; ctx.fillText('参考价：¥' + d.price + '（含 7 天观察期合同）', 76, 804)
        ctx.fillStyle = '#8D6C5A'; ctx.font = '18px sans-serif'
        ctx.fillText('犬舍：' + (st.name || 'UP唐犬舍') + ' · 微信：' + (st.wechat || ''), 54, 892)
        wx.canvasToTempFilePath({
          canvas: canvas,
          success: (r) => { wx.hideLoading(); wx.previewImage({ urls: [r.tempFilePath] }) },
          fail: () => { wx.hideLoading(); wx.showToast({ title: '生成失败', icon: 'none' }) }
        })
      }

      const img = canvas.createImage()
      img.onload = () => { ctx.drawImage(img, 54, 204, W - 108, 310); finishDraw() }
      img.onerror = finishDraw
      img.src = d.cover || '/images/hero.jpg'
    })
  },
  onShareAppMessage() {
    const d = this.data.d
    return { title: 'UP唐犬舍 · ' + d.breed + ' ' + d.code + '（' + d.doseText + '）', path: '/pages/detail/detail?id=' + d.id, imageUrl: d.cover || '/images/hero.jpg' }
  }
})
