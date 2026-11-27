const remote = require('./utils/remote.js')

App({
  onLaunch() {
    const store = remote.getStore()
    const miss = []
    if (!store.tel || /X/i.test(store.tel) || /^1[3-9]\d0{8}$/.test(store.tel)) miss.push('电话 tel')
    if (!store.addr || store.addr.indexOf('XX') >= 0) miss.push('地址 addr')
    if (!store.lat || !store.lng) miss.push('地图坐标 lat / lng')
    if (miss.length) {
      console.warn('[林峰家私] 上线前还要填：' + miss.join('、') + '。可在 data/store.js 或店主后台修改。')
    }
    remote.syncRemote().catch(() => {})
  },
  globalData: {
    version: '6.0.0'
  }
})
