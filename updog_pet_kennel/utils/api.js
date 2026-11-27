const cfg = require('../config.js')
const { cloud, initError } = require('./cloud.js')

const active = cfg.useCloud ? cloud : null

const localDogs = require('../data/dogs.js')
const localGoods = require('../data/goods.js')
const localFaq = require('../data/faq.js')
const localStore = require('../data/store.js')

const KEY_OVERRIDE = 'up_cms_override_v1'
const KEY_REMOTE_URL = 'up_remote_dogs_url_v1'

let lastError = null
let online = false

function fail(where, e) {
  lastError = { where: where, message: (e && (e.message || e.code)) || String(e) }
  console.warn('[云服务] ' + where + ' 失败，改用本地备份：' + lastError.message)
  return lastError
}

function rows(builder) {
  if (!active) return Promise.reject(new Error(initError || 'NO_CLOUD'))
  return Promise.resolve(builder).then(res => {
    if (res && res.error) throw res.error
    online = true
    return (res && res.data) || []
  })
}

function getOverride() {
  try { return wx.getStorageSync(KEY_OVERRIDE) || null } catch (e) { return null }
}
function saveOverride(data) { wx.setStorageSync(KEY_OVERRIDE, data) }
function clearOverride() { wx.removeStorageSync(KEY_OVERRIDE) }
function getRemoteUrl() {
  try { return wx.getStorageSync(KEY_REMOTE_URL) || '' } catch (e) { return '' }
}
function setRemoteUrl(u) { wx.setStorageSync(KEY_REMOTE_URL, (u || '').trim()) }

function mapDog(r) {
  if (!r) return r
  const doses = typeof r.doses === 'number' ? r.doses : Number(r.doses) || 0
  return {
    id: r.id,
    code: r.code,
    breed: r.breed,
    nickname: r.nickname || (r.breed + '宝宝'),
    sex: r.sex,
    born: r.born,
    age: r.age,
    weight: r.weight,
    color: r.color,
    vaccine: r.vaccine,
    doses: doses,
    doseText: doses >= 3 ? '三针做完' : '已打 ' + doses + ' 针',
    deworm: r.deworm,
    parents: r.parents,
    price: r.price,
    status: r.status,
    soldAt: r.sold_at || r.soldAt || '',
    why: r.why,
    cover: r.cover
  }
}

function mapStore(r) {
  if (!r) return null
  const num = v => (v === null || v === undefined || v === '') ? 0 : Number(v)
  return {
    name: r.name,
    slogan: r.slogan,
    breeds: Array.isArray(r.breeds) ? r.breeds : ['泰迪', '比熊', '博美'],
    addr: r.addr,
    tel: r.tel,
    lat: num(r.lat),
    lng: num(r.lng),
    hours: r.hours,
    wechat: r.wechat,
    note: r.note,
    routes: Array.isArray(r.routes) ? r.routes : localStore.routes,
    privacy: Array.isArray(r.privacy) ? r.privacy : localStore.privacy
  }
}

function syncRemoteDogs(customUrl) {
  const url = (customUrl || getRemoteUrl() || '').trim()
  if (!url) return Promise.resolve({ synced: false })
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
            dogs: Array.isArray(res.data.dogs) ? res.data.dogs : (cur.dogs || localDogs)
          }
          saveOverride(merged)
          resolve({ synced: true, count: merged.dogs.length })
        } else {
          reject(new Error('HTTP_' + res.statusCode))
        }
      },
      fail(err) { reject(err) }
    })
  })
}

function getDogs() {
  const ov = getOverride()
  if (ov && Array.isArray(ov.dogs) && ov.dogs.length) {
    return Promise.resolve(ov.dogs.map(mapDog))
  }
  const q = active && active.database.from('dogs').select('*').order('sort', { ascending: true })
  return rows(q)
    .then(list => list.map(mapDog))
    .catch(e => { fail('getDogs', e); return localDogs.map(mapDog) })
}

function getDog(id) {
  const ov = getOverride()
  if (ov && Array.isArray(ov.dogs) && ov.dogs.length) {
    const found = ov.dogs.find(d => d.id === id) || ov.dogs[0]
    return Promise.resolve(mapDog(found))
  }
  const q = active && active.database.from('dogs').select('*').eq('id', id).maybeSingle()
  return rows(q)
    .then(r => mapDog(r || localDogs.find(d => d.id === id)))
    .catch(e => { fail('getDog', e); return mapDog(localDogs.find(d => d.id === id)) })
}

function getGoods() {
  const q = active && active.database.from('goods').select('*').order('sort', { ascending: true })
  return rows(q).catch(e => { fail('getGoods', e); return localGoods })
}

function getFaq() {
  const q = active && active.database.from('faq').select('*').order('sort', { ascending: true })
  return rows(q).catch(e => { fail('getFaq', e); return localFaq })
}

function getStore() {
  const ov = getOverride()
  if (ov && ov.store) return Promise.resolve(mapStore(Object.assign({}, localStore, ov.store)))
  const q = active && active.database.from('store').select('*').limit(1).maybeSingle()
  return rows(q)
    .then(r => mapStore(r || localStore))
    .catch(e => { fail('getStore', e); return mapStore(localStore) })
}

function submitBooking(b) {
  if (!active) return Promise.reject(new Error('NO_CLOUD'))
  const row = {
    type: b.type || '视频看狗',
    name: b.name || '',
    wechat: b.wechat || '',
    want_time: b.time || '',
    note: b.note || ''
  }
  return rows(active.database.from('bookings').insert(row))
}

function boot() {
  syncRemoteDogs().catch(() => {})
  return !!active
}

module.exports = {
  boot, getDogs, getDog, getGoods, getFaq, getStore, submitBooking,
  getOverride, saveOverride, clearOverride, getRemoteUrl, setRemoteUrl, syncRemoteDogs,
  getStatus: () => ({ online: online, lastError: lastError })
}
