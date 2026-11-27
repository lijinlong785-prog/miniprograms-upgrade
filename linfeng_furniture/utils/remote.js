const localProducts = require('../data/products.js')
const localStore = require('../data/store.js')
const remoteCfg = require('../data/remote-config.js')

const KEY_OVERRIDE = 'lf_cms_override_v1'
const KEY_REMOTE_URL = 'lf_remote_json_url_v1'
const KEY_CART = 'lf_plan_cart_v1'
const KEY_COUPONS = 'lf_claimed_coupons_v1'

function parsePriceNum(p) {
  if (typeof p.priceNum === 'number' && p.priceNum > 0) return p.priceNum
  const m = String(p.price || '').replace(/,/g, '').match(/\d+/)
  return m ? Number(m[0]) : 0
}

function normalizeProduct(p) {
  return Object.assign({}, p, {
    priceNum: parsePriceNum(p),
    elevator: p.elevator || '常规住宅电梯可拆装/分段入户，下单前可免费核对电梯净高',
    review: p.review || '乐山本地买家：展厅实物与送货一致，师傅安装专业并带走包装纸箱。'
  })
}

function getOverride() {
  try { return wx.getStorageSync(KEY_OVERRIDE) || null } catch (e) { return null }
}

function saveOverride(data) {
  wx.setStorageSync(KEY_OVERRIDE, data)
}

function clearOverride() {
  wx.removeStorageSync(KEY_OVERRIDE)
}

function getRemoteUrl() {
  try {
    const u = wx.getStorageSync(KEY_REMOTE_URL)
    return u !== '' && u !== undefined ? u : (remoteCfg.remoteJsonUrl || '')
  } catch (e) {
    return remoteCfg.remoteJsonUrl || ''
  }
}

function setRemoteUrl(url) {
  wx.setStorageSync(KEY_REMOTE_URL, (url || '').trim())
}

function getStore() {
  const ov = getOverride()
  if (ov && ov.store) return Object.assign({}, localStore, ov.store)
  return Object.assign({}, localStore)
}

function getProducts() {
  const ov = getOverride()
  const list = (ov && Array.isArray(ov.products) && ov.products.length) ? ov.products : localProducts
  return list.map(normalizeProduct)
}

function getProduct(id) {
  return getProducts().find(p => p.id === id) || null
}

function syncRemote(customUrl) {
  const url = (customUrl || getRemoteUrl() || '').trim()
  if (!url) return Promise.resolve({ synced: false, reason: 'NO_URL' })
  return new Promise((resolve, reject) => {
    wx.request({
      url: url,
      method: 'GET',
      timeout: 8000,
      success(res) {
        if (res.statusCode === 200 && res.data && typeof res.data === 'object') {
          const cur = getOverride() || {}
          const merged = {
            updatedAt: res.data.updatedAt || new Date().toISOString(),
            store: res.data.store || cur.store || localStore,
            products: Array.isArray(res.data.products) ? res.data.products : (cur.products || localProducts)
          }
          saveOverride(merged)
          resolve({ synced: true, count: merged.products.length })
        } else {
          reject(new Error('HTTP_' + res.statusCode))
        }
      },
      fail(err) { reject(err) }
    })
  })
}

// Cart & Coupons persistence
function getCart() {
  try { return wx.getStorageSync(KEY_CART) || { p1: 1, p4: 1 } } catch (e) { return {} }
}
function saveCart(cart) { wx.setStorageSync(KEY_CART, cart) }
function addToCart(id) {
  const c = getCart()
  c[id] = (c[id] || 0) + 1
  saveCart(c)
  return c
}
function getCoupons() {
  try { return wx.getStorageSync(KEY_COUPONS) || [] } catch (e) { return [] }
}
function claimCoupon(id) {
  const list = getCoupons()
  if (list.indexOf(id) < 0) list.push(id)
  wx.setStorageSync(KEY_COUPONS, list)
  return list
}

const COUPON_DEFS = [
  { id: 'cp1', min: 5000, off: 300, title: '到店体验立减券', sub: '满 ¥5,000 自动抵扣' },
  { id: 'cp2', min: 10000, off: 800, title: '客餐厅套配礼券', sub: '满 ¥10,000 自动抵扣' },
  { id: 'cp3', min: 18000, off: 1500, title: '全屋置家旗舰券', sub: '满 ¥18,000 自动抵扣' }
]

module.exports = {
  getStore, getProducts, getProduct,
  getOverride, saveOverride, clearOverride,
  getRemoteUrl, setRemoteUrl, syncRemote,
  getCart, saveCart, addToCart,
  getCoupons, claimCoupon, COUPON_DEFS
}
