const api = require('./utils/api.js')
const store = require('./data/store.js')

App({
  onLaunch() {
    this.globalData.cloud = api.boot()

    // 开发期提醒：还差哪些真实信息。带着占位符上线，客户点导航会跳到一个假地址。
    // 注意：这些字段现在有两份 —— 云库 store 表和本地 data/store.js。改的时候两边一起改，
    // 或者只改云库（线上以云库为准，本地那份是断网时的备份）。
    const miss = []
    if (!store.tel || /x/i.test(store.tel) || /^1[3-9]\d0{8}$/.test(store.tel)) miss.push('电话 tel')
    if (!store.addr || store.addr.indexOf('XX') >= 0) miss.push('地址 addr')
    if (!store.lat || !store.lng) miss.push('地图坐标 lat / lng')
    if (miss.length) {
      console.warn('[UP唐犬舍] 上线前还要填：' + miss.join('、') + '。云库 store 表 + data/store.js 两处一起改。')
    }
  },
  globalData: {
    cloud: false
  }
})
