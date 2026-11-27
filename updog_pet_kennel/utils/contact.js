// 电话 / 导航 / 复制微信 的统一封装（犬舍）
//
// 为什么单独写一层：
//   1. 坐标以前写死在 4 个页面里，改一处漏三处
//   2. 页面里的 store 是异步拿的，早点点按钮就会拿到空对象，拨号变成 undefined
//   3. 电话地址还是占位时，不能真的拨出去 —— 那是个陌生人的号
//
// 用法：由页面把当前 store 传进来，不在这里二次请求。

// 13900000000 这类占位号：号段 2 位 + 一位 + 8 个 0，一共 11 位
function telIsPlaceholder(tel) {
  if (!tel) return true
  if (/x/i.test(tel)) return true
  return /^1[3-9]\d0{8}$/.test(tel)
}

function addrIsPlaceholder(addr) {
  return !addr || addr.indexOf('XX') >= 0
}

function isCancel(err) {
  const m = (err && (err.errMsg || err.message)) || ''
  return m.indexOf('cancel') >= 0
}

function call(store) {
  const s = store || {}
  if (telIsPlaceholder(s.tel)) {
    wx.showModal({
      title: '电话还没填',
      content: '店主还没在小程序里填真实电话。先用微信联系：' + (s.wechat || ''),
      confirmText: '复制微信号',
      success: (r) => { if (r.confirm) wx.setClipboardData({ data: s.wechat || '' }) }
    })
    return
  }
  wx.makePhoneCall({
    phoneNumber: s.tel,
    fail(err) {
      if (isCancel(err)) return
      wx.showToast({ title: '拨号没成功，可复制微信联系', icon: 'none' })
    }
  })
}

function nav(store) {
  const s = store || {}
  if (addrIsPlaceholder(s.addr) || !s.lat || !s.lng) {
    wx.showModal({
      title: '地址还没填完整',
      content: '店主还没填真实地址。先加微信问位置：' + (s.wechat || ''),
      confirmText: '复制微信号',
      success: (r) => { if (r.confirm) wx.setClipboardData({ data: s.wechat || '' }) }
    })
    return
  }
  wx.openLocation({
    latitude: s.lat,
    longitude: s.lng,
    name: s.name,
    address: s.addr,
    scale: 16,
    fail(err) {
      if (isCancel(err)) return
      wx.showToast({ title: '地图没打开，可复制微信问位置', icon: 'none' })
    }
  })
}

function copyWx(store, tip) {
  const wx0 = (store && store.wechat) || ''
  wx.setClipboardData({
    data: wx0,
    success: () => wx.showToast({ title: tip || '微信号已复制', icon: 'none' }),
    fail: () => wx.showToast({ title: '复制失败，手动记录：' + wx0, icon: 'none' })
  })
}

module.exports = { call, nav, copyWx, telIsPlaceholder, addrIsPlaceholder }
