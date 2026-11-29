const FABRICS = {
  cream:   { base: [238, 233, 223], hi: [252, 249, 243] },
  oat:     { base: [222, 209, 192], hi: [246, 239, 228] },
  mist:    { base: [196, 199, 196], hi: [228, 230, 228] },
  caramel: { base: [182, 130, 88],  hi: [226, 180, 138] },
  moss:    { base: [124, 136, 118], hi: [172, 186, 166] }
}

const SCENE_FORMS = {
  sofa: [
    { k: 'straight', n: '2.4m 三人位', dim: '2400 × 960 × 840 mm · ¥2,480 起' },
    { k: 'lshape',   n: '2.8m L型贵妃', dim: '2800 × 1750 × 880 mm · ¥3,280 起' },
    { k: 'island',   n: '3.4m 大岛台', dim: '3400 × 1850 × 860 mm · ¥4,580 起' }
  ],
  bed: [
    { k: 'b15', n: '1.5m 床+单柜', dim: '1600 × 2150 + 500mm 柜 · ¥3,680 起' },
    { k: 'b18', n: '1.8m 床+双床头柜', dim: '1900 × 2150 + 双柜 · ¥4,680 起' },
    { k: 'b20', n: '2.0m 全套床尾凳', dim: '2100 × 2200 全套 · ¥5,580 起' }
  ],
  wardrobe: [
    { k: 'w18', n: '1.8m 四门到顶', dim: '1800 × 600 × 2400 mm · ¥2,980 起' },
    { k: 'w24', n: '2.4m 六门到顶', dim: '2400 × 600 × 2400 mm · ¥3,980 起' },
    { k: 'w28', n: '2.8m 展示套组', dim: '2800 × 600 × 2400 mm · ¥4,880 起' }
  ],
  dining: [
    { k: 'd13', n: '1.35m 4人位', dim: '1350 × 800 × 750 mm · ¥2,380 套' },
    { k: 'd16', n: '1.6m 6人位',  dim: '1600 × 850 × 750 mm · ¥2,760 套' },
    { k: 'd18', n: '1.8m 宴客位', dim: '1800 × 850 × 750 mm · ¥2,960 套' }
  ],
  tv: [
    { k: 't18', n: '1.8m 紧凑客厅', dim: '1800 × 400 × 380 mm · ¥1,580 起' },
    { k: 't20', n: '2.0m 悬浮标准', dim: '2000 × 400 × 400 mm · ¥1,780 起' },
    { k: 't24', n: '2.4m 大横厅款', dim: '2400 × 420 × 400 mm · ¥2,180 起' }
  ],
  vanity: [
    { k: 'v10', n: '1.0m 小卧室翻盖', dim: '1000 × 400 × 780 mm · ¥880 起' },
    { k: 'v12', n: '1.2m 侧斗柜伸缩', dim: '1200 × 420 × 780 mm · ¥1,280 起' },
    { k: 'v14', n: '1.4m 旗舰六斗柜', dim: '1400 × 450 × 780 mm · ¥1,580 起' }
  ],
  bunk: [
    { k: 'k10', n: '1.0m 小儿童房', dim: '2000 × 1050 × 1780 mm · ¥2,380 含垫' },
    { k: 'k12', n: '1.2m 二胎标准', dim: '2000 × 1250 × 1800 mm · ¥2,680 含垫' },
    { k: 'k15', n: '1.5m 带下铺拖床', dim: '2000 × 1500 × 1800 mm · ¥3,280 全套' }
  ]
}

function spow(v, e) { return (v >= 0 ? 1 : -1) * Math.pow(Math.abs(v), e) }
function clamp255(v) { return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v)) }

Page({
  data: {
    mode: '3d', scene: 'sofa', cam: 'angle', form: 'lshape', fabric: 'cream',
    wall: 'white', floor: 'oak', table: 'round', doorMode: 'glass',
    customPhoto: '', customHex: '', roomBgPath: '',
    formOptions: SCENE_FORMS.sofa,
    sunHour: 14, sunLabel: '14:00 日光', dimText: SCENE_FORMS.sofa[1].dim,
    cadRoom: 'living',
    mLabel1: '沙发↔茶几', mLabel2: '茶几↔电视柜', mLabel3: '观影视距',
    d1: 480, d2: 760, mVal3: '3420 mm', d1Warn: false, d2Warn: false
  },

  onLoad(q) {
    this.yaw = 0.36; this.pitch = 0.34
    this.setupCadRoom('living', false)
    if (q && q.mode === 'cad') this.setData({ mode: 'cad' })
    if (q && q.scene && SCENE_FORMS[q.scene]) {
      const opts = SCENE_FORMS[q.scene]
      const def = opts[1] || opts[0]
      this.yaw = q.scene === 'wardrobe' || q.scene === 'tv' ? -0.26 : 0.34
      this.pitch = q.scene === 'wardrobe' ? 0.22 : 0.32
      this.setData({ scene: q.scene, formOptions: opts, form: def.k, dimText: def.dim })
    }
    if (q && q.photo) {
      this.pendingPhoto = decodeURIComponent(q.photo)
    }
  },

  onReady() {
    this.initActiveCanvas()
    if (this.pendingPhoto) {
      const p = this.pendingPhoto
      this.pendingPhoto = ''
      setTimeout(() => this.extractPhotoColor(p), 220)
    }
  },

  setMode(e) {
    const m = e.currentTarget.dataset.m
    this.setData({ mode: m }, () => this.initActiveCanvas())
  },

  setScene(e) {
    const s = e.currentTarget.dataset.s
    const opts = SCENE_FORMS[s] || SCENE_FORMS.sofa
    const def = opts[1] || opts[0]
    this.yaw = s === 'wardrobe' ? -0.26 : (s === 'bed' ? -0.34 : 0.36)
    this.pitch = s === 'wardrobe' ? 0.22 : 0.34
    this.setData({ scene: s, formOptions: opts, form: def.k, dimText: def.dim }, () => this.draw3d())
  },

  initActiveCanvas() {
    const id = this.data.mode === '3d' ? '#sofa3d' : '#cad2d'
    wx.createSelectorQuery().select(id).fields({ node: true, size: true }).exec(res => {
      if (!res || !res[0] || !res[0].node) return
      const canvas = res[0].node
      const dpr = wx.getSystemInfoSync().pixelRatio || 2
      canvas.width = res[0].width * dpr
      canvas.height = res[0].height * dpr
      const ctx = canvas.getContext('2d')
      ctx.scale(dpr, dpr)
      if (this.data.mode === '3d') {
        this.canvas3d = canvas
        this.ctx3d = ctx; this.w3d = res[0].width; this.h3d = res[0].height
        this.draw3d()
      } else {
        this.ctxCad = ctx; this.wCad = res[0].width; this.hCad = res[0].height
        this.drawCad()
      }
    })
  },

  uploadPhotoTo3d() {
    wx.chooseMedia({
      count: 1, mediaType: ['image'], sourceType: ['album', 'camera'],
      success: (res) => {
        const p = res.tempFiles && res.tempFiles[0] && res.tempFiles[0].tempFilePath
        if (p) this.extractPhotoColor(p)
      }
    })
  },

  extractPhotoColor(imgPath) {
    const applyRgb = (r, g, b) => {
      const hex = '#' + [r, g, b].map(v => clamp255(v).toString(16).padStart(2, '0')).join('').toUpperCase()
      FABRICS.custom = { base: [r, g, b], hi: [clamp255(r + 28), clamp255(g + 26), clamp255(b + 22)] }
      this.setData({ fabric: 'custom', customPhoto: imgPath, customHex: hex }, () => this.draw3d())
      wx.showToast({ title: '已提取实物色 ' + hex + ' 映射到 3D', icon: 'none' })
    }
    try {
      const off = wx.createOffscreenCanvas({ type: '2d', width: 64, height: 64 })
      const octx = off.getContext('2d')
      const img = off.createImage()
      img.onload = () => {
        const sw = Math.max(16, Math.round(img.width * 0.48))
        const sh = Math.max(16, Math.round(img.height * 0.48))
        octx.drawImage(img, Math.round((img.width - sw) * 0.5), Math.round((img.height - sh) * 0.52), sw, sh, 0, 0, 64, 64)
        const data = octx.getImageData(0, 0, 64, 64).data
        let sr = 0, sg = 0, sb = 0, ws = 0
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i], g = data[i + 1], b = data[i + 2]
          const lum = r * 0.299 + g * 0.587 + b * 0.114
          const w = (lum > 246 || lum < 18) ? 0.12 : 1.0
          sr += r * w; sg += g * w; sb += b * w; ws += w
        }
        applyRgb(Math.round(sr / Math.max(1, ws)), Math.round(sg / Math.max(1, ws)), Math.round(sb / Math.max(1, ws)))
      }
      img.onerror = () => applyRgb(210, 194, 174)
      img.src = imgPath
    } catch (e) {
      applyRgb(210, 194, 174)
    }
  },

  clearCustomPhoto() {
    this.setData({ fabric: 'cream', customPhoto: '', customHex: '' }, () => this.draw3d())
  },

  uploadRoomBg() {
    wx.chooseMedia({
      count: 1, mediaType: ['image'], sourceType: ['album', 'camera'],
      success: (res) => {
        const p = res.tempFiles && res.tempFiles[0] && res.tempFiles[0].tempFilePath
        if (!p || !this.canvas3d) return
        const img = this.canvas3d.createImage()
        img.onload = () => {
          this.roomBgImg = img
          this.setData({ roomBgPath: p }, () => this.draw3d())
          wx.showToast({ title: '已进入 AR 实景试摆，可拖转 3D 家具', icon: 'none' })
        }
        img.src = p
      }
    })
  },
  clearRoomBg() {
    this.roomBgImg = null
    this.setData({ roomBgPath: '' }, () => this.draw3d())
  },

  setCam(e) {
    const c = e.currentTarget.dataset.c
    if (c === 'front')  { this.yaw = 0.0; this.pitch = this.data.scene === 'wardrobe' ? 0.16 : 0.28 }
    if (c === 'angle')  { this.yaw = 0.46; this.pitch = 0.35 }
    if (c === 'chaise') { this.yaw = -0.58; this.pitch = 0.26 }
    if (c === 'top')    { this.yaw = 0.02; this.pitch = 1.06 }
    this.setData({ cam: c })
    this.draw3d()
  },

  setOpt(e) {
    const k = e.currentTarget.dataset.k, v = e.currentTarget.dataset.v
    const upd = {}; upd[k] = v
    if (k === 'fabric' && v !== 'custom') { upd.customPhoto = ''; upd.customHex = '' }
    if (k === 'form') {
      const f = (SCENE_FORMS[this.data.scene] || []).find(x => x.k === v)
      if (f) upd.dimText = f.dim
    }
    this.setData(upd, () => this.draw3d())
  },

  onSunChange(e) {
    const h = Number(e.detail.value)
    this.setData({ sunHour: h, sunLabel: h + ':00 ' + (h >= 18 ? '室内灯已亮' : '自然光') }, () => this.draw3d())
  },

  on3dStart(e) {
    const t = e.touches && e.touches[0]
    if (!t) return
    this.lx = t.clientX; this.ly = t.clientY
  },
  on3dMove(e) {
    const t = e.touches && e.touches[0]
    if (!t) return
    this.yaw -= (t.clientX - this.lx) * 0.012
    this.pitch = Math.max(0.12, Math.min(1.15, this.pitch + (t.clientY - this.ly) * 0.009))
    this.lx = t.clientX; this.ly = t.clientY
    this.draw3d()
  },

  proj(x, y, z) {
    const yOff = this.data.scene === 'wardrobe' ? -0.55 : (this.data.scene === 'bunk' ? -0.35 : 0)
    const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw)
    const x1 = x * cy - z * sy
    const z1 = x * sy + z * cy
    const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch)
    const yy = y + yOff
    const y2 = yy * cp - z1 * sp
    const zCam = 5.5 - (yy * sp + z1 * cp)
    const fov = Math.min(this.w3d, this.h3d) * 1.15
    const sc = fov / Math.max(1.2, zCam)
    return { sx: this.w3d * 0.5 + x1 * sc, sy: this.h3d * 0.62 - y2 * sc, depth: zCam, sc: sc }
  },

  shadeFacet(wx, wy, wz, nx, ny, nz, base, hi, lightDir, viewDir, isNight, lampPos) {
    const nl = Math.hypot(nx, ny, nz) || 1
    nx /= nl; ny /= nl; nz /= nl
    const ndl = Math.max(0, nx * lightDir[0] + ny * lightDir[1] + nz * lightDir[2])
    const ndv = Math.max(0, nx * viewDir[0] + ny * viewDir[1] + nz * viewDir[2])
    const fresnel = Math.pow(1 - ndv, 2.3) * (isNight ? 0.14 : 0.24)
    const hemi = 0.45 + 0.14 * ny
    let r = base[0] * (hemi + ndl * (isNight ? 0.18 : 0.65))
    let g = base[1] * (hemi + ndl * (isNight ? 0.18 : 0.65))
    let b = base[2] * (hemi + ndl * (isNight ? 0.18 : 0.65))
    r += (hi[0] - r) * fresnel; g += (hi[1] - g) * fresnel; b += (hi[2] - b) * fresnel
    if (isNight) {
      const dx = lampPos[0] - wx, dy = lampPos[1] - wy, dz = lampPos[2] - wz
      const d = Math.hypot(dx, dy, dz) || 0.5
      const lp = Math.max(0, (nx * dx + ny * dy + nz * dz) / d) * 0.75 + 0.25
      const att = 2.0 / (1 + 0.34 * d * d)
      r += base[0] * lp * att * 0.85 + 24 * lp * att
      g += base[1] * lp * att * 0.62 + 12 * lp * att
      b += base[2] * lp * att * 0.28
    }
    return 'rgb(' + clamp255(r) + ',' + clamp255(g) + ',' + clamp255(b) + ')'
  },

  addCushion(faces, cx, cy, cz, rx, ry, rz, e1, e2, base, hi, lightDir, viewDir, isNight, lampPos, rotX) {
    const segU = 10, segV = 6
    const cr = Math.cos(rotX || 0), sr = Math.sin(rotX || 0)
    const grid = []
    for (let iv = 0; iv <= segV; iv++) {
      const v = -Math.PI / 2 + (iv / segV) * Math.PI
      const cv = Math.cos(v), sv = Math.sin(v)
      const row = []
      for (let iu = 0; iu <= segU; iu++) {
        const u = (iu / segU) * Math.PI * 2
        const cu = Math.cos(u), su = Math.sin(u)
        const lx = rx * spow(cv, e1) * spow(cu, e2)
        const ly0 = ry * spow(sv, e1)
        const lz0 = rz * spow(cv, e1) * spow(su, e2)
        const ly = ly0 * cr - lz0 * sr, lz = ly0 * sr + lz0 * cr
        const nx = spow(cv, 2 - e1) * spow(cu, 2 - e2) / (rx + 0.001)
        const ny0 = spow(sv, 2 - e1) / (ry + 0.001)
        const nz0 = spow(cv, 2 - e1) * spow(su, 2 - e2) / (rz + 0.001)
        const ny = ny0 * cr - nz0 * sr, nz = ny0 * sr + nz0 * cr
        row.push({ wx: cx + lx, wy: cy + ly, wz: cz + lz, nx: nx, ny: ny, nz: nz, pr: this.proj(cx + lx, cy + ly, cz + lz) })
      }
      grid.push(row)
    }
    for (let iv = 0; iv < segV; iv++) {
      for (let iu = 0; iu < segU; iu++) {
        const a = grid[iv][iu], b = grid[iv][iu + 1], c = grid[iv + 1][iu + 1], d = grid[iv + 1][iu]
        const area = (b.pr.sx - a.pr.sx) * (c.pr.sy - a.pr.sy) - (b.pr.sy - a.pr.sy) * (c.pr.sx - a.pr.sx)
        if (area >= 0) continue
        const fill = this.shadeFacet(
          (a.wx + b.wx + c.wx + d.wx) * 0.25, (a.wy + b.wy + c.wy + d.wy) * 0.25, (a.wz + b.wz + c.wz + d.wz) * 0.25,
          a.nx + b.nx + c.nx + d.nx, a.ny + b.ny + c.ny + d.ny, a.nz + b.nz + c.nz + d.nz,
          base, hi, lightDir, viewDir, isNight, lampPos
        )
        faces.push({ pts: [a.pr, b.pr, c.pr, d.pr], depth: (a.pr.depth + b.pr.depth + c.pr.depth + d.pr.depth) * 0.25, fill: fill })
      }
    }
  },

  addBox(faces, cx, cy, cz, sx, sy, sz, base, hi, lightDir, viewDir, isNight, lampPos) {
    const hx = sx * 0.5, hy = sy * 0.5, hz = sz * 0.5
    const fdefs = [
      { pts: [[cx-hx,cy-hy,cz+hz],[cx+hx,cy-hy,cz+hz],[cx+hx,cy+hy,cz+hz],[cx-hx,cy+hy,cz+hz]], n: [0,0,1] },
      { pts: [[cx+hx,cy-hy,cz-hz],[cx-hx,cy-hy,cz-hz],[cx-hx,cy+hy,cz-hz],[cx+hx,cy+hy,cz-hz]], n: [0,0,-1] },
      { pts: [[cx-hx,cy+hy,cz+hz],[cx+hx,cy+hy,cz+hz],[cx+hx,cy+hy,cz-hz],[cx-hx,cy+hy,cz-hz]], n: [0,1,0] },
      { pts: [[cx+hx,cy-hy,cz+hz],[cx+hx,cy-hy,cz-hz],[cx+hx,cy+hy,cz-hz],[cx+hx,cy+hy,cz+hz]], n: [1,0,0] },
      { pts: [[cx-hx,cy-hy,cz-hz],[cx-hx,cy-hy,cz+hz],[cx-hx,cy+hy,cz+hz],[cx-hx,cy+hy,cz-hz]], n: [-1,0,0] }
    ]
    fdefs.forEach(fd => {
      const prs = fd.pts.map(p => this.proj(p[0], p[1], p[2]))
      const area = (prs[1].sx - prs[0].sx) * (prs[2].sy - prs[0].sy) - (prs[1].sy - prs[0].sy) * (prs[2].sx - prs[0].sx)
      if (area >= 0) return
      const fill = this.shadeFacet(cx, cy, cz, fd.n[0], fd.n[1], fd.n[2], base, hi, lightDir, viewDir, isNight, lampPos)
      faces.push({ pts: prs, depth: (prs[0].depth + prs[1].depth + prs[2].depth + prs[3].depth) * 0.25, fill: fill })
    })
  },

  draw3d() {
    const ctx = this.ctx3d
    if (!ctx) return
    const W = this.w3d, H = this.h3d
    const isNight = this.data.sunHour >= 18
    const sunAz = -1.0 + ((this.data.sunHour - 7) / 11) * 2.0
    const lightDir = [Math.sin(sunAz) * 0.75, 0.78, 0.55]
    const viewDir = [Math.sin(this.yaw) * Math.cos(this.pitch), Math.sin(this.pitch), Math.cos(this.yaw) * Math.cos(this.pitch)]
    const lampPos = this.data.scene === 'dining' ? [0, 1.65, 0] : [-1.1, 1.4, -0.15]
    ctx.clearRect(0, 0, W, H)

    if (this.roomBgImg) {
      ctx.drawImage(this.roomBgImg, 0, 0, W, H)
    } else {
      ctx.fillStyle = isNight ? '#211C18' : (this.data.wall === 'cream' ? '#FAF4EA' : (this.data.wall === 'oak' ? '#F3EAE0' : '#FFFFFF'))
      ctx.fillRect(0, 0, W, H)
      if (this.data.wall === 'oak') {
        ctx.fillStyle = isNight ? 'rgba(184,138,82,0.12)' : 'rgba(170,132,90,0.18)'
        for (let i = 0; i < 30; i++) ctx.fillRect(i * (W / 30), 0, W / 60, H * 0.65)
      }
      const fp = [this.proj(-4.2, 0, -2.4), this.proj(4.2, 0, -2.4), this.proj(4.2, 0, 3.6), this.proj(-4.2, 0, 3.6)]
      ctx.beginPath(); fp.forEach((p, i) => i ? ctx.lineTo(p.sx, p.sy) : ctx.moveTo(p.sx, p.sy)); ctx.closePath()
      ctx.fillStyle = isNight ? '#30251C' : (this.data.floor === 'tile' ? '#E6E5E1' : '#E7D8C2'); ctx.fill()

      const rp = [this.proj(-2.35, 0.01, -1.05), this.proj(2.35, 0.01, -1.05), this.proj(2.35, 0.01, 1.95), this.proj(-2.35, 0.01, 1.95)]
      ctx.beginPath(); rp.forEach((p, i) => i ? ctx.lineTo(p.sx, p.sy) : ctx.moveTo(p.sx, p.sy)); ctx.closePath()
      ctx.fillStyle = isNight ? '#3E352C' : '#F6F3EC'; ctx.fill()
    }

    const fab = FABRICS[this.data.fabric] || FABRICS.cream
    const pil = [Math.min(255, Math.round(fab.base[0] * 0.72 + 72)), Math.min(255, Math.round(fab.base[1] * 0.72 + 70)), Math.min(255, Math.round(fab.base[2] * 0.72 + 65))]
    const brass = [208, 168, 108]
    const faces = []

    if (this.data.scene === 'sofa') {
      const totalW = this.data.form === 'straight' ? 2.4 : (this.data.form === 'island' ? 3.2 : 2.8)
      const hw = totalW * 0.5, baseZ = -0.35
      this.addCushion(faces, 0, 0.21, baseZ, hw, 0.095, 0.46, 0.36, 0.36, fab.base, fab.hi, lightDir, viewDir, isNight, lampPos, 0)
      const cnt = this.data.form === 'island' ? 4 : 3, cW = (totalW - 0.46) / cnt
      for (let i = 0; i < cnt; i++) {
        const cx = -(totalW - 0.46) * 0.5 + cW * (i + 0.5)
        this.addCushion(faces, cx, 0.38, baseZ + 0.06, cW * 0.49, 0.135, 0.43, 0.45, 0.42, fab.base, fab.hi, lightDir, viewDir, isNight, lampPos, 0)
        this.addCushion(faces, cx, 0.71, baseZ - 0.31, cW * 0.48, 0.25, 0.16, 0.52, 0.44, fab.base, fab.hi, lightDir, viewDir, isNight, lampPos, -0.18)
        this.addCushion(faces, cx, 0.62, baseZ - 0.12, cW * 0.29, 0.16, 0.08, 0.68, 0.60, pil, [255, 253, 249], lightDir, viewDir, isNight, lampPos, -0.26)
      }
      this.addCushion(faces, -hw + 0.17, 0.45, baseZ + 0.02, 0.18, 0.27, 0.48, 0.55, 0.46, fab.base, fab.hi, lightDir, viewDir, isNight, lampPos, 0)
      this.addCushion(faces,  hw - 0.17, 0.45, baseZ + 0.02, 0.18, 0.27, 0.48, 0.55, 0.46, fab.base, fab.hi, lightDir, viewDir, isNight, lampPos, 0)
      if (this.data.form !== 'straight') this.addCushion(faces, hw - 0.48, 0.34, baseZ + 0.84, 0.45, 0.16, 0.44, 0.44, 0.42, fab.base, fab.hi, lightDir, viewDir, isNight, lampPos, 0)
      if (this.data.form === 'island') this.addCushion(faces, -hw + 0.48, 0.32, baseZ + 0.84, 0.42, 0.17, 0.38, 0.50, 0.46, fab.base, fab.hi, lightDir, viewDir, isNight, lampPos, 0)
      const stone = this.data.table === 'round' ? [246, 244, 240] : [228, 218, 202]
      this.addCushion(faces, -0.20, 0.16, 1.05, 0.18, 0.16, 0.18, 0.7, 0.9, [48, 46, 44], [120, 114, 108], lightDir, viewDir, isNight, lampPos, 0)
      this.addCushion(faces, -0.20, 0.34, 1.05, this.data.table === 'round' ? 0.47 : 0.56, 0.045, this.data.table === 'round' ? 0.47 : 0.38, 0.26, 0.92, stone, [255, 255, 255], lightDir, viewDir, isNight, lampPos, 0)
    } else if (this.data.scene === 'bed') {
      const bw = this.data.form === 'b15' ? 1.6 : (this.data.form === 'b20' ? 2.1 : 1.9), hw = bw * 0.5, hz = -0.9
      this.addCushion(faces, 0, 0.24, hz + 1.02, hw + 0.06, 0.15, 1.05, 0.34, 0.34, fab.base, fab.hi, lightDir, viewDir, isNight, lampPos, 0)
      this.addCushion(faces, -hw * 0.5, 0.74, hz, hw * 0.49, 0.38, 0.13, 0.48, 0.44, fab.base, fab.hi, lightDir, viewDir, isNight, lampPos, -0.08)
      this.addCushion(faces,  hw * 0.5, 0.74, hz, hw * 0.49, 0.38, 0.13, 0.48, 0.44, fab.base, fab.hi, lightDir, viewDir, isNight, lampPos, -0.08)
      this.addCushion(faces, 0, 0.45, hz + 1.04, hw - 0.02, 0.12, 0.96, 0.30, 0.30, [248, 246, 242], [255, 255, 255], lightDir, viewDir, isNight, lampPos, 0)
      this.addCushion(faces, 0, 0.53, hz + 1.56, hw + 0.01, 0.06, 0.28, 0.42, 0.34, [202, 174, 140], [236, 214, 184], lightDir, viewDir, isNight, lampPos, 0)
      this.addCushion(faces, -hw * 0.4, 0.63, hz + 0.28, hw * 0.34, 0.10, 0.16, 0.62, 0.58, [250, 248, 244], [255, 255, 255], lightDir, viewDir, isNight, lampPos, -0.25)
      this.addCushion(faces,  hw * 0.4, 0.63, hz + 0.28, hw * 0.34, 0.10, 0.16, 0.62, 0.58, [250, 248, 244], [255, 255, 255], lightDir, viewDir, isNight, lampPos, -0.25)
      const sides = this.data.form === 'b15' ? [-1] : [-1, 1]
      sides.forEach(s => {
        const nx = s * (hw + 0.38)
        this.addBox(faces, nx, 0.34, hz + 0.24, 0.48, 0.28, 0.40, [240, 235, 226], [252, 250, 245], lightDir, viewDir, isNight, lampPos)
        this.addCushion(faces, nx, 0.68, hz + 0.24, 0.13, 0.08, 0.13, 0.85, 0.85, isNight ? [255, 232, 175] : [248, 242, 228], [255, 250, 230], lightDir, viewDir, isNight, lampPos, 0)
      })
      if (this.data.form === 'b20') this.addCushion(faces, 0, 0.35, hz + 2.38, 0.72, 0.085, 0.20, 0.42, 0.38, fab.base, fab.hi, lightDir, viewDir, isNight, lampPos, 0)
    } else if (this.data.scene === 'wardrobe') {
      const wW = this.data.form === 'w18' ? 1.85 : (this.data.form === 'w28' ? 2.65 : 2.30), wH = 2.25, cz = -0.65
      this.addBox(faces, 0, wH * 0.5, cz, wW, wH, 0.56, [224, 214, 198], [242, 236, 226], lightDir, viewDir, isNight, lampPos)
      const doors = this.data.form === 'w18' ? 4 : 6, dW = (wW - 0.06) / doors
      if (this.data.doorMode === 'open') {
        this.addBox(faces, 0, 1.72, cz + 0.06, wW - 0.16, 0.04, 0.40, brass, [245, 220, 165], lightDir, viewDir, isNight, lampPos)
        this.addBox(faces, 0, 0.96, cz + 0.06, wW - 0.16, 0.04, 0.42, [215, 200, 180], [235, 225, 210], lightDir, viewDir, isNight, lampPos)
        for (let k = 0; k < 4; k++) this.addBox(faces, -wW * 0.32 + k * 0.22, 1.32, cz + 0.08, 0.09, 0.62, 0.32, k % 2 ? pil : fab.base, fab.hi, lightDir, viewDir, isNight, lampPos)
        for (let d = 0; d < 3; d++) this.addBox(faces, wW * 0.25, 0.22 + d * 0.22, cz + 0.10, wW * 0.36, 0.18, 0.38, [242, 236, 228], [255, 252, 248], lightDir, viewDir, isNight, lampPos)
      } else {
        for (let i = 0; i < doors; i++) {
          const dx = -wW * 0.5 + 0.03 + dW * (i + 0.5)
          const isGlass = this.data.doorMode === 'glass' && i >= doors - 2
          const col = isGlass ? [126, 106, 86] : fab.base
          this.addBox(faces, dx, wH * 0.5 + 0.02, cz + 0.295, dW - 0.015, wH - 0.08, 0.028, col, isGlass ? [185, 160, 130] : fab.hi, lightDir, viewDir, isNight, lampPos)
          if (!isGlass) this.addBox(faces, dx + (i % 2 === 0 ? dW * 0.36 : -dW * 0.36), 0.92, cz + 0.32, 0.024, 0.85, 0.024, brass, [248, 224, 175], lightDir, viewDir, isNight, lampPos)
        }
      }
    } else if (this.data.scene === 'dining') {
      const tw = this.data.form === 'd13' ? 1.48 : (this.data.form === 'd18' ? 2.0 : 1.74)
      this.addBox(faces, 0, 0.36, 0, 0.72, 0.68, 0.42, [46, 44, 42], [95, 90, 86], lightDir, viewDir, isNight, lampPos)
      this.addCushion(faces, 0, 0.75, 0, tw * 0.5, 0.032, 0.44, 0.22, 0.24, [246, 244, 240], [255, 255, 255], lightDir, viewDir, isNight, lampPos, 0)
      const nSide = this.data.form === 'd13' ? 2 : 3, span = tw * 0.70
      for (let i = 0; i < nSide; i++) {
        const px = -span * 0.5 + (i / (nSide - 1)) * span
        this.addCushion(faces, px, 0.46, -0.60, 0.21, 0.05, 0.21, 0.38, 0.38, fab.base, fab.hi, lightDir, viewDir, isNight, lampPos, 0)
        this.addCushion(faces, px, 0.68, -0.78, 0.22, 0.17, 0.055, 0.48, 0.44, fab.base, fab.hi, lightDir, viewDir, isNight, lampPos, 0.12)
        this.addCushion(faces, px, 0.46,  0.60, 0.21, 0.05, 0.21, 0.38, 0.38, fab.base, fab.hi, lightDir, viewDir, isNight, lampPos, 0)
        this.addCushion(faces, px, 0.68,  0.78, 0.22, 0.17, 0.055, 0.48, 0.44, fab.base, fab.hi, lightDir, viewDir, isNight, lampPos, -0.12)
      }
      this.addBox(faces, 0, 1.66, 0, tw * 0.72, 0.04, 0.06, isNight ? [255, 232, 178] : brass, [255, 245, 215], lightDir, viewDir, isNight, lampPos)
    } else if (this.data.scene === 'tv') {
      const tw = this.data.form === 't18' ? 1.85 : (this.data.form === 't24' ? 2.45 : 2.12), cz = -0.65
      this.addBox(faces, 0, 0.34, cz, tw, 0.32, 0.42, fab.base, fab.hi, lightDir, viewDir, isNight, lampPos)
      this.addBox(faces, 0, 0.52, cz, tw + 0.02, 0.03, 0.44, [246, 244, 240], [255, 255, 255], lightDir, viewDir, isNight, lampPos)
      if (isNight) this.addBox(faces, 0, 0.17, cz + 0.04, tw * 0.88, 0.02, 0.06, [255, 232, 176], [255, 246, 210], lightDir, viewDir, isNight, lampPos)
      const sw = Math.min(1.82, tw * 0.78), sh = sw * 0.56
      this.addBox(faces, 0, 1.24, -0.92, sw, sh, 0.04, [34, 36, 40], [76, 80, 88], lightDir, viewDir, isNight, lampPos)
    } else if (this.data.scene === 'vanity') {
      const vw = this.data.form === 'v10' ? 1.10 : (this.data.form === 'v14' ? 1.52 : 1.32), cz = -0.55
      this.addBox(faces, -0.15, 0.72, cz, vw * 0.76, 0.15, 0.42, fab.base, fab.hi, lightDir, viewDir, isNight, lampPos)
      this.addBox(faces, -0.15, 0.81, cz, vw * 0.78, 0.028, 0.44, [246, 244, 240], [255, 255, 255], lightDir, viewDir, isNight, lampPos)
      if (this.data.form !== 'v10') this.addBox(faces, vw * 0.34, 0.36, cz, 0.44, 0.64, 0.44, fab.base, fab.hi, lightDir, viewDir, isNight, lampPos)
      this.addCushion(faces, -0.15, 1.12, cz - 0.12, 0.27, 0.27, 0.025, 0.95, 0.95, isNight ? [255, 236, 186] : [224, 230, 236], [255, 252, 240], lightDir, viewDir, isNight, lampPos, 0)
      this.addCushion(faces, -0.15, 0.44, 0.12, 0.22, 0.08, 0.22, 0.55, 0.55, pil, [255, 253, 249], lightDir, viewDir, isNight, lampPos, 0)
    } else {
      const pine = [226, 198, 158], pineHi = [245, 224, 190], cz = -0.15, hd = this.data.form === 'k15' ? 0.68 : 0.56
      for (const px of [-0.96, 0.96]) for (const pz of [cz - hd, cz + hd]) this.addBox(faces, px, 0.88, pz, 0.07, 1.76, 0.07, pine, pineHi, lightDir, viewDir, isNight, lampPos)
      for (const ry of [0.34, 1.24]) {
        this.addBox(faces, 0, ry, cz - hd, 2.0, 0.12, 0.05, pine, pineHi, lightDir, viewDir, isNight, lampPos)
        this.addBox(faces, 0, ry, cz + hd, 2.0, 0.12, 0.05, pine, pineHi, lightDir, viewDir, isNight, lampPos)
        this.addCushion(faces, 0, ry + 0.12, cz, 0.92, 0.08, hd - 0.06, 0.34, 0.34, fab.base, fab.hi, lightDir, viewDir, isNight, lampPos, 0)
      }
      this.addBox(faces, -0.16, 1.54, cz + hd, 1.44, 0.06, 0.04, pine, pineHi, lightDir, viewDir, isNight, lampPos)
      this.addBox(faces, 0.72, 0.78, cz + hd + 0.05, 0.32, 1.52, 0.05, pine, pineHi, lightDir, viewDir, isNight, lampPos)
    }

    faces.sort((a, b) => b.depth - a.depth)
    faces.forEach(f => {
      ctx.beginPath()
      f.pts.forEach((p, i) => i ? ctx.lineTo(p.sx, p.sy) : ctx.moveTo(p.sx, p.sy))
      ctx.closePath()
      ctx.fillStyle = f.fill; ctx.fill()
      ctx.strokeStyle = f.fill; ctx.lineWidth = 0.6; ctx.stroke()
    })

    if (isNight) {
      const lp = this.proj(lampPos[0], lampPos[1], lampPos[2])
      const g = ctx.createRadialGradient(lp.sx, lp.sy + 14, 4, lp.sx, lp.sy + 42, 92)
      g.addColorStop(0, 'rgba(255,228,165,0.52)'); g.addColorStop(1, 'rgba(255,190,105,0)')
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lp.sx, lp.sy + 32, 92, 0, Math.PI * 2); ctx.fill()
    }
  },

  // Whole-House 3-Room CAD Sandbox
  setupCadRoom(room, redraw) {
    this.selItem = null
    if (room === 'bedroom') {
      this.roomW = 3900; this.roomH = 4000
      this.cadItems = [
        { id: 'bed',  label: '1.8m软包床', x: 1000, y: 120, w: 1900, h: 2150, fill: '#F5F1E9' },
        { id: 'nsL',  label: '左床头柜',   x: 420,  y: 140, w: 500,  h: 420,  fill: '#FFFFFF' },
        { id: 'nsR',  label: '右床头柜',   x: 2980, y: 140, w: 500,  h: 420,  fill: '#FFFFFF' },
        { id: 'ward', label: '到顶衣柜',   x: 750,  y: 3340, w: 2400, h: 600, fill: '#EAE6DD' },
        { id: 'van',  label: '梳妆斗柜',   x: 3420, y: 1900, w: 400,  h: 1000, fill: '#FAF5EC' }
      ]
      this.setData({ cadRoom: 'bedroom', mLabel1: '床尾↔衣柜', mLabel2: '床侧↔墙面', mLabel3: '开门建议' }, () => { if (redraw) this.drawCad() })
    } else if (room === 'dining') {
      this.roomW = 3500; this.roomH = 3600
      this.cadItems = [
        { id: 'dt', label: '1.8m岩板餐桌', x: 850, y: 1220, w: 1800, h: 850, fill: '#FFFFFF' },
        { id: 'sb', label: '岩板餐边柜',   x: 950, y: 3120, w: 1600, h: 400, fill: '#EFEAE0' }
      ]
      this.setData({ cadRoom: 'dining', mLabel1: '餐桌↔餐边柜', mLabel2: '餐桌↔侧墙', mLabel3: '动线评估' }, () => { if (redraw) this.drawCad() })
    } else {
      this.roomW = 5200; this.roomH = 3800
      this.cadItems = [
        { id: 'sofa',  label: 'L型沙发',    x: 1150, y: 240,  w: 2800, h: 1000, fill: '#EFEAE0' },
        { id: 'table', label: '圆茶几',     x: 2150, y: 1720, w: 820,  h: 820,  fill: '#FFFFFF', round: true },
        { id: 'tv',    label: '岩板电视柜', x: 1600, y: 3260, w: 2000, h: 420,  fill: '#EAE7E0' }
      ]
      this.setData({ cadRoom: 'living', mLabel1: '沙发↔茶几', mLabel2: '茶几↔电视柜', mLabel3: '观影视距' }, () => { if (redraw) this.drawCad() })
    }
  },
  setCadRoom(e) { this.setupCadRoom(e.currentTarget.dataset.r, true) },
  cadTrans() {
    const pad = 22
    const sc = Math.min((this.wCad - pad * 2) / this.roomW, (this.hCad - pad * 2) / this.roomH)
    return { sc: sc, ox: (this.wCad - this.roomW * sc) / 2, oy: (this.hCad - this.roomH * sc) / 2 }
  },
  drawCad() {
    const ctx = this.ctxCad
    if (!ctx) return
    const t = this.cadTrans()
    ctx.clearRect(0, 0, this.wCad, this.hCad)
    ctx.fillStyle = '#FCFCFA'; ctx.fillRect(0, 0, this.wCad, this.hCad)
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(t.ox, t.oy, this.roomW * t.sc, this.roomH * t.sc)
    ctx.strokeStyle = '#181715'; ctx.lineWidth = 2
    ctx.strokeRect(t.ox, t.oy, this.roomW * t.sc, this.roomH * t.sc)

    this.cadItems.forEach(it => {
      const x = t.ox + it.x * t.sc, y = t.oy + it.y * t.sc, w = it.w * t.sc, h = it.h * t.sc
      ctx.fillStyle = it.fill; ctx.strokeStyle = (this.selItem === it) ? '#181715' : '#B88A52'; ctx.lineWidth = (this.selItem === it) ? 2.4 : 1.5
      ctx.beginPath()
      if (it.round) ctx.arc(x + w / 2, y + h / 2, w / 2, 0, Math.PI * 2)
      else ctx.rect(x, y, w, h)
      ctx.fill(); ctx.stroke()
      ctx.fillStyle = '#181715'; ctx.font = '10px sans-serif'; ctx.textAlign = 'center'
      ctx.fillText(it.label, x + w / 2, y + h / 2 + 4)
    })

    ctx.strokeStyle = '#B88A52'; ctx.setLineDash([4, 3])
    if (this.data.cadRoom === 'bedroom') {
      const bed = this.cadItems[0], ward = this.cadItems[3]
      const d1 = Math.round(ward.y - (bed.y + bed.h))
      const d2 = Math.round(Math.min(bed.x, this.roomW - (bed.x + bed.w)))
      const lx = t.ox + (bed.x + bed.w / 2) * t.sc
      ctx.beginPath(); ctx.moveTo(lx, t.oy + (bed.y + bed.h) * t.sc); ctx.lineTo(lx, t.oy + ward.y * t.sc); ctx.stroke()
      ctx.setLineDash([])
      this.setData({ d1: d1, d2: d2, mVal3: d1 >= 650 ? '平开门无压' : (d1 >= 500 ? '建议推拉门' : '偏紧预警'), d1Warn: d1 < 500, d2Warn: d2 < 480 })
    } else if (this.data.cadRoom === 'dining') {
      const dt = this.cadItems[0], sb = this.cadItems[1]
      const d1 = Math.round(sb.y - (dt.y + dt.h))
      const d2 = Math.round(Math.min(dt.x, this.roomW - (dt.x + dt.w)))
      const lx = t.ox + (dt.x + dt.w / 2) * t.sc
      ctx.beginPath(); ctx.moveTo(lx, t.oy + (dt.y + dt.h) * t.sc); ctx.lineTo(lx, t.oy + sb.y * t.sc); ctx.stroke()
      ctx.setLineDash([])
      this.setData({ d1: d1, d2: d2, mVal3: d1 >= 800 ? '黄金动线' : '拉椅偏紧', d1Warn: d1 < 750, d2Warn: d2 < 650 })
    } else {
      const sofa = this.cadItems[0], tbl = this.cadItems[1], tv = this.cadItems[2]
      const d1 = Math.round(tbl.y - (sofa.y + sofa.h))
      const d2 = Math.round(tv.y - (tbl.y + tbl.h))
      const vd = Math.round((tv.y + tv.h / 2) - (sofa.y + sofa.h / 2))
      const lx = t.ox + (tbl.x + tbl.w / 2) * t.sc
      ctx.beginPath()
      ctx.moveTo(lx, t.oy + (sofa.y + sofa.h) * t.sc); ctx.lineTo(lx, t.oy + tbl.y * t.sc)
      ctx.moveTo(lx, t.oy + (tbl.y + tbl.h) * t.sc); ctx.lineTo(lx, t.oy + tv.y * t.sc)
      ctx.stroke(); ctx.setLineDash([])
      this.setData({ d1: d1, d2: d2, mVal3: vd + ' mm', d1Warn: d1 < 350, d2Warn: d2 < 600 })
    }
  },
  onCadStart(e) {
    const pt = e.touches && e.touches[0]
    if (!pt || !this.wCad) return
    const t = this.cadTrans()
    const x = (pt.x - t.ox) / t.sc, y = (pt.y - t.oy) / t.sc
    this.dragItem = this.cadItems.find(it => x >= it.x && x <= it.x + it.w && y >= it.y && y <= it.y + it.h) || null
    if (this.dragItem) { this.selItem = this.dragItem; this.doffX = x - this.dragItem.x; this.doffY = y - this.dragItem.y; this.drawCad() }
  },
  onCadMove(e) {
    if (!this.dragItem) return
    const pt = e.touches && e.touches[0]
    if (!pt) return
    const t = this.cadTrans()
    const x = (pt.x - t.ox) / t.sc - this.doffX, y = (pt.y - t.oy) / t.sc - this.doffY
    this.dragItem.x = Math.max(50, Math.min(this.roomW - this.dragItem.w - 50, x))
    this.dragItem.y = Math.max(50, Math.min(this.roomH - this.dragItem.h - 50, y))
    this.drawCad()
  },
  onCadEnd() { this.dragItem = null },
  rotateCad() {
    const it = this.selItem || this.cadItems[0]
    if (!it) return
    const cx = it.x + it.w / 2, cy = it.y + it.h / 2
    const nw = it.h, nh = it.w
    it.w = nw; it.h = nh
    it.x = Math.max(50, Math.min(this.roomW - it.w - 50, cx - nw / 2))
    it.y = Math.max(50, Math.min(this.roomH - it.h - 50, cy - nh / 2))
    this.drawCad()
    wx.showToast({ title: '已旋转 90°', icon: 'none' })
  },
  goldenLayout() {
    this.setupCadRoom(this.data.cadRoom, true)
    wx.showToast({ title: '已按黄金过道自动排版', icon: 'none' })
  }
})
