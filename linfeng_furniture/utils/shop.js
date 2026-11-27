const remote = require('./remote.js')

function telIsPlaceholder(tel) {
  if (!tel) return true
  if (/X/i.test(tel)) return true
  return /^1[3-9]\d0{8}$/.test(tel)
}
function addrIsPlaceholder(addr) {
  return !addr || addr.indexOf('XX') >= 0
}
function isCancel(err) {
  const m = (err && (err.errMsg || err.message)) || ''
  return m.indexOf('cancel') >= 0
}

function callStore(tel) {
  const store = remote.getStore()
  const phone = tel || store.tel
  if (telIsPlaceholder(phone)) {
    wx.showModal({
      title: '电话还没填',
      content: '店主还没在后台填真实手机号，先加微信联系：' + store.wechat,
      confirmText: '复制微信',
      success: (r) => { if (r.confirm) wx.setClipboardData({ data: store.wechat }) }
    })
    return
  }
  wx.makePhoneCall({
    phoneNumber: phone,
    fail(err) {
      if (isCancel(err)) return
      wx.showToast({ title: '拨号未成功，可复制微信联系', icon: 'none' })
    }
  })
}

function openNav() {
  const store = remote.getStore()
  if (addrIsPlaceholder(store.addr) || !store.lat || !store.lng) {
    wx.showModal({
      title: '地址还没填完整',
      content: '店主还没在后台填真实门店地址，先加微信问位置：' + store.wechat,
      confirmText: '复制微信',
      success: (r) => { if (r.confirm) wx.setClipboardData({ data: store.wechat }) }
    })
    return
  }
  wx.openLocation({
    latitude: Number(store.lat),
    longitude: Number(store.lng),
    name: store.name,
    address: store.addr,
    scale: 16,
    fail(err) {
      if (isCancel(err)) return
      wx.showToast({ title: '地图打开失败，可复制微信问位置', icon: 'none' })
    }
  })
}

function copyWx(tip) {
  const store = remote.getStore()
  wx.setClipboardData({
    data: store.wechat,
    success: () => wx.showToast({ title: tip || '微信号已复制', icon: 'none' })
  })
}

const TAB_PATHS = [
  '/pages/index/index',
  '/pages/products/products',
  '/pages/visit/visit',
  '/pages/about/about'
]

function go(url) {
  const i = url.indexOf('?')
  const path = i < 0 ? url : url.slice(0, i)
  if (TAB_PATHS.indexOf(path) < 0) {
    wx.navigateTo({ url: url })
    return
  }
  if (i > 0) {
    const params = {}
    url.slice(i + 1).split('&').forEach(kv => {
      const j = kv.indexOf('=')
      if (j > 0) params[kv.slice(0, j)] = decodeURIComponent(kv.slice(j + 1))
    })
    wx.setStorageSync('tabParams', { path: path, params: params })
  }
  wx.switchTab({ url: path })
}

function takeTabParams(path) {
  const p = wx.getStorageSync('tabParams')
  if (!p || p.path !== path) return {}
  wx.removeStorageSync('tabParams')
  return p.params || {}
}

module.exports = { callStore, openNav, copyWx, go, takeTabParams, telIsPlaceholder, addrIsPlaceholder }
