const FABRICS = {
  cream:   { base: [238, 233, 223], hi: [252, 249, 243] },
  oat:     { base: [222, 209, 192], hi: [246, 239, 228] },
  mist:    { base: [196, 199, 196], hi: [228, 230, 228] },
  caramel: { base: [182, 130, 88],  hi: [226, 180, 138] },
  moss:    { base: [124, 136, 118], hi: [172, 186, 166] }
}
const DIMS = {
  straight: '2400 × 960 × 840 mm · ¥2,480 起',
  lshape:   '2800 × 1750 × 880 mm · ¥3,280 起',
  island:   '3400 × 1850 × 860 mm · ¥4,580 起'
}

function spow(v, e) { return (v >= 0 ? 1 : -1) * Math.pow(Math.abs(v), e) }
function clamp255(v) { return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v)) }

Page({
  data: {
    mode: '3d', cam: 'angle', form: 'lshape', fabric: 'cream',
    wall: 'white', floor: 'oak', table: 'round',
    sunHour: 14, sunLabel: '14:00 日光', dimText: DIMS.lshape,
    d1: 480, d2: 760, vd: 3420, d1Warn: false, d2Warn: false
  },

  onLoad(q) {
    this.yaw = 0.36; this.pitch = 0.34
    this.roomW = 5200; this.roomH = 3800
    this.cadItems = [
      { id: 'sofa', label: 'L型沙发', x: 1150, y: 240, w: 2800, h: 1000, fill: '#EFEAE0' },
      { id: 'table', label: '圆茶几', x: 2150, y: 1720, w: 820, h: 820, fill: '#FFFFFF', round: true },
      { id: 'tv', label: '岩板电视柜', x: 1600, y: 3260, w: 2000, h: 420, fill: '#EAE7E0' }
    ]
    if (q && q.mode === 'cad') this.setData({ mode: 'cad' })
  },

  onReady() { this.initActiveCanvas() },

  setMode(e) {
    const m = e.currentTarget.dataset.m
    this.setData({ mode: m }, () => this.initActiveCanvas())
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
        this.ctx3d = ctx; this.w3d = res[0].width; this.h3d = res[0].height
        this.draw3d()
      } else {
        this.ctxCad = ctx; this.wCad = res[0].width; this.hCad = res[0].height
        this.drawCad()
      }
    })
  },

  setCam(e) {
    const c = e.currentTarget.dataset.c
    if (c === 'front') { this.yaw = 0.0; this.pitch = 0.28 }
    if (c === 'angle') { this.yaw = 0.48; this.pitch = 0.35 }
    if (c === 'chaise') { this.yaw = -0.62; this.pitch = 0.28 }
    if (c === 'top') { this.yaw = 0.02; this.pitch = 1.06 }
    this.setData({ cam: c })
    this.draw3d()
  },

  setOpt(e) {
    const k = e.currentTarget.dataset.k, v = e.currentTarget.dataset.v
    const upd = {}; upd[k] = v
    if (k === 'form') upd.dimText = DIMS[v]
    this.setData(upd, () => this.draw3d())
  },

  onSunChange(e) {
    const h = Number(e.detail.value)
    this.setData({ sunHour: h, sunLabel: h + ':00 ' + (h >= 18 ? '落地灯已亮' : '自然光') }, () => this.draw3d())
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
    this.pitch = Math.max(0.14, Math.min(1.15, this.pitch + (t.clientY - this.ly) * 0.009))
    this.lx = t.clientX; this.ly = t.clientY
    this.draw3d()
  },

  // Right-handed projection where +Z faces viewer (coffee table in front, backrest in rear)
  proj(x, y, z) {
    const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw)
    const x1 = x * cy - z * sy
    const z1 = x * sy + z * cy
    const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch)
    const y2 = y * cp - z1 * sp
    const zCam = 5.4 - (y * sp + z1 * cp)
    const fov = Math.min(this.w3d, this.h3d) * 1.15
    const sc = fov / Math.max(1.2, zCam)
    return { sx: this.w3d * 0.5 + x1 * sc, sy: this.h3d * 0.60 - y2 * sc, depth: zCam, sc: sc }
  },

  shadeFacet(wx, wy, wz, nx, ny, nz, base, hi, lightDir, viewDir, isNight, lampPos) {
    const nl = Math.hypot(nx, ny, nz) || 1
    nx /= nl; ny /= nl; nz /= nl
    const ndl = Math.max(0, nx * lightDir[0] + ny * lightDir[1] + nz * lightDir[2])
    const ndv = Math.max(0, nx * viewDir[0] + ny * viewDir[1] + nz * viewDir[2])
    const fresnel = Math.pow(1 - ndv, 2.3) * (isNight ? 0.14 : 0.26)
    const hemi = 0.44 + 0.14 * ny
    let r = base[0] * (hemi + ndl * (isNight ? 0.16 : 0.66))
    let g = base[1] * (hemi + ndl * (isNight ? 0.16 : 0.66))
    let b = base[2] * (hemi + ndl * (isNight ? 0.16 : 0.66))
    r += (hi[0] - r) * fresnel; g += (hi[1] - g) * fresnel; b += (hi[2] - b) * fresnel
    if (isNight) {
      const dx = lampPos[0] - wx, dy = lampPos[1] - wy, dz = lampPos[2] - wz
      const d = Math.hypot(dx, dy, dz) || 0.5
      const lp = Math.max(0, (nx * dx + ny * dy + nz * dz) / d) * 0.75 + 0.25
      const att = 2.0 / (1 + 0.34 * d * d)
      r += base[0] * lp * att * 0.88 + 26 * lp * att
      g += base[1] * lp * att * 0.64 + 12 * lp * att
      b += base[2] * lp * att * 0.30
    }
    return 'rgb(' + clamp255(r) + ',' + clamp255(g) + ',' + clamp255(b) + ')'
  },

  addCushion(faces, cx, cy, cz, rx, ry, rz, e1, e2, base, hi, lightDir, viewDir, isNight, lampPos, rotX) {
    const segU = 12, segV = 7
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

  draw3d() {
    const ctx = this.ctx3d
    if (!ctx) return
    const W = this.w3d, H = this.h3d
    const isNight = this.data.sunHour >= 18
    const sunAz = -1.0 + ((this.data.sunHour - 7) / 11) * 2.0
    const lightDir = [Math.sin(sunAz) * 0.75, 0.78, 0.55]
    const viewDir = [Math.sin(this.yaw) * Math.cos(this.pitch), Math.sin(this.pitch), Math.cos(this.yaw) * Math.cos(this.pitch)]
    const lampPos = [-1.15, 1.42, -0.15]
    ctx.clearRect(0, 0, W, H)

    // Wall
    ctx.fillStyle = isNight ? '#211C18' : (this.data.wall === 'cream' ? '#FAF4EA' : (this.data.wall === 'oak' ? '#F3EAE0' : '#FFFFFF'))
    ctx.fillRect(0, 0, W, H)
    if (this.data.wall === 'oak') {
      ctx.fillStyle = isNight ? 'rgba(184,138,82,0.12)' : 'rgba(170,132,90,0.18)'
      for (let i = 0; i < 30; i++) ctx.fillRect(i * (W / 30), 0, W / 60, H * 0.62)
    }

    // Floor + Designer Rug
    const fp = [this.proj(-4.2, 0, -2.4), this.proj(4.2, 0, -2.4), this.proj(4.2, 0, 3.6), this.proj(-4.2, 0, 3.6)]
    ctx.beginPath()
    fp.forEach((p, i) => i ? ctx.lineTo(p.sx, p.sy) : ctx.moveTo(p.sx, p.sy))
    ctx.closePath()
    ctx.fillStyle = isNight ? '#30251C' : (this.data.floor === 'tile' ? '#E6E5E1' : '#E7D8C2')
    ctx.fill()

    const rp = [this.proj(-2.35, 0.01, -1.05), this.proj(2.35, 0.01, -1.05), this.proj(2.35, 0.01, 1.95), this.proj(-2.35, 0.01, 1.95)]
    ctx.beginPath()
    rp.forEach((p, i) => i ? ctx.lineTo(p.sx, p.sy) : ctx.moveTo(p.sx, p.sy))
    ctx.closePath()
    ctx.fillStyle = isNight ? '#3E352C' : '#F6F3EC'
    ctx.fill()

    // Soft ground shadow
    const sh = this.proj(0, 0.015, 0.05)
    const sg = ctx.createRadialGradient(sh.sx, sh.sy, 10, sh.sx, sh.sy, sh.sc * 1.9)
    sg.addColorStop(0, isNight ? 'rgba(0,0,0,0.45)' : 'rgba(40,32,24,0.20)')
    sg.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = sg
    ctx.beginPath(); ctx.ellipse(sh.sx, sh.sy, sh.sc * 1.9, sh.sc * 0.85, 0, 0, Math.PI * 2); ctx.fill()

    // Sculpted Smooth Superellipsoid Cushions
    const fab = FABRICS[this.data.fabric] || FABRICS.cream
    const pil = [Math.min(255, Math.round(fab.base[0] * 0.72 + 72)), Math.min(255, Math.round(fab.base[1] * 0.72 + 70)), Math.min(255, Math.round(fab.base[2] * 0.72 + 65))]
    const faces = []
    const totalW = this.data.form === 'straight' ? 2.4 : (this.data.form === 'island' ? 3.2 : 2.8)
    const hw = totalW * 0.5, baseZ = -0.35

    this.addCushion(faces, 0, 0.21, baseZ, hw, 0.095, 0.46, 0.36, 0.36, fab.base, fab.hi, lightDir, viewDir, isNight, lampPos, 0)
    const cnt = this.data.form === 'island' ? 4 : 3
    const cW = (totalW - 0.46) / cnt
    for (let i = 0; i < cnt; i++) {
      const cx = -(totalW - 0.46) * 0.5 + cW * (i + 0.5)
      this.addCushion(faces, cx, 0.38, baseZ + 0.06, cW * 0.49, 0.135, 0.43, 0.45, 0.42, fab.base, fab.hi, lightDir, viewDir, isNight, lampPos, 0)
      this.addCushion(faces, cx, 0.71, baseZ - 0.31, cW * 0.48, 0.25, 0.16, 0.52, 0.44, fab.base, fab.hi, lightDir, viewDir, isNight, lampPos, -0.18)
      this.addCushion(faces, cx, 0.62, baseZ - 0.12, cW * 0.29, 0.16, 0.08, 0.68, 0.60, pil, [255, 253, 249], lightDir, viewDir, isNight, lampPos, -0.26)
    }
    this.addCushion(faces, -hw + 0.17, 0.45, baseZ + 0.02, 0.18, 0.27, 0.48, 0.55, 0.46, fab.base, fab.hi, lightDir, viewDir, isNight, lampPos, 0)
    this.addCushion(faces,  hw - 0.17, 0.45, baseZ + 0.02, 0.18, 0.27, 0.48, 0.55, 0.46, fab.base, fab.hi, lightDir, viewDir, isNight, lampPos, 0)
    if (this.data.form !== 'straight') {
      this.addCushion(faces, hw - 0.48, 0.34, baseZ + 0.84, 0.45, 0.16, 0.44, 0.44, 0.42, fab.base, fab.hi, lightDir, viewDir, isNight, lampPos, 0)
    }
    if (this.data.form === 'island') {
      this.addCushion(faces, -hw + 0.48, 0.32, baseZ + 0.84, 0.42, 0.17, 0.38, 0.50, 0.46, fab.base, fab.hi, lightDir, viewDir, isNight, lampPos, 0)
    }

    // Round / Organic Stone Coffee Table (in FRONT at +Z = +1.05!)
    const stone = this.data.table === 'round' ? [246, 244, 240] : [228, 218, 202]
    this.addCushion(faces, -0.20, 0.16, 1.05, 0.18, 0.16, 0.18, 0.7, 0.9, [48, 46, 44], [120, 114, 108], lightDir, viewDir, isNight, lampPos, 0)
    this.addCushion(faces, -0.20, 0.34, 1.05, this.data.table === 'round' ? 0.47 : 0.56, 0.045, this.data.table === 'round' ? 0.47 : 0.38, 0.26, 0.92, stone, [255, 255, 255], lightDir, viewDir, isNight, lampPos, 0)

    faces.sort((a, b) => b.depth - a.depth)
    faces.forEach(f => {
      ctx.beginPath()
      f.pts.forEach((p, i) => i ? ctx.lineTo(p.sx, p.sy) : ctx.moveTo(p.sx, p.sy))
      ctx.closePath()
      ctx.fillStyle = f.fill; ctx.fill()
      ctx.strokeStyle = f.fill; ctx.lineWidth = 0.6; ctx.stroke()
    })

    // Sculptural Arc Floor Lamp (auto ON >= 18:00)
    const lb = this.proj(-hw - 0.45, 0.02, -0.72), lh = this.proj(-hw + 0.34, 1.38, -0.15)
    ctx.strokeStyle = isNight ? '#D4A56A' : '#262422'; ctx.lineWidth = 2.4
    ctx.beginPath(); ctx.moveTo(lb.sx, lb.sy); ctx.quadraticCurveTo(lb.sx - 8, lh.sy - 24, lh.sx, lh.sy); ctx.stroke()
    if (isNight) {
      const g = ctx.createRadialGradient(lh.sx, lh.sy + 14, 4, lh.sx, lh.sy + 52, 96)
      g.addColorStop(0, 'rgba(255,228,165,0.68)')
      g.addColorStop(1, 'rgba(255,190,105,0)')
      ctx.fillStyle = g
      ctx.beginPath(); ctx.arc(lh.sx, lh.sy + 42, 96, 0, Math.PI * 2); ctx.fill()
    }
    ctx.fillStyle = isNight ? '#3A3229' : '#242220'
    ctx.beginPath(); ctx.ellipse(lh.sx, lh.sy + 3, 18, 6, 0, Math.PI, 0); ctx.fill()
    ctx.fillStyle = isNight ? '#FFF4D2' : '#E8E3DA'
    ctx.beginPath(); ctx.ellipse(lh.sx, lh.sy + 3, 16, 4, 0, 0, Math.PI * 2); ctx.fill()
  },

  // CAD Sandbox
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
      ctx.fillStyle = it.fill; ctx.strokeStyle = '#B88A52'; ctx.lineWidth = 1.5
      ctx.beginPath()
      if (it.round) ctx.arc(x + w / 2, y + h / 2, w / 2, 0, Math.PI * 2)
      else ctx.rect(x, y, w, h)
      ctx.fill(); ctx.stroke()
      ctx.fillStyle = '#181715'; ctx.font = '11px sans-serif'; ctx.textAlign = 'center'
      ctx.fillText(it.label, x + w / 2, y + h / 2 + 4)
    })

    const sofa = this.cadItems[0], tbl = this.cadItems[1], tv = this.cadItems[2]
    const d1 = Math.round(tbl.y - (sofa.y + sofa.h))
    const d2 = Math.round(tv.y - (tbl.y + tbl.h))
    const vd = Math.round((tv.y + tv.h / 2) - (sofa.y + sofa.h / 2))
    const lx = t.ox + (tbl.x + tbl.w / 2) * t.sc
    ctx.strokeStyle = '#B88A52'; ctx.setLineDash([4, 3])
    ctx.beginPath()
    ctx.moveTo(lx, t.oy + (sofa.y + sofa.h) * t.sc); ctx.lineTo(lx, t.oy + tbl.y * t.sc)
    ctx.moveTo(lx, t.oy + (tbl.y + tbl.h) * t.sc); ctx.lineTo(lx, t.oy + tv.y * t.sc)
    ctx.stroke(); ctx.setLineDash([])
    this.setData({ d1: d1, d2: d2, vd: vd, d1Warn: d1 < 350, d2Warn: d2 < 600 })
  },
  onCadStart(e) {
    const pt = e.touches && e.touches[0]
    if (!pt || !this.wCad) return
    const t = this.cadTrans()
    const x = (pt.x - t.ox) / t.sc, y = (pt.y - t.oy) / t.sc
    this.dragItem = this.cadItems.find(it => x >= it.x && x <= it.x + it.w && y >= it.y && y <= it.y + it.h) || null
    if (this.dragItem) { this.doffX = x - this.dragItem.x; this.doffY = y - this.dragItem.y }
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
  goldenLayout() {
    this.cadItems[0].x = 1200; this.cadItems[0].y = 200
    this.cadItems[1].x = 2190; this.cadItems[1].y = 1680
    this.cadItems[2].x = 1600; this.cadItems[2].y = 3260
    this.drawCad()
    wx.showToast({ title: '已按黄金过道自动排版', icon: 'none' })
  }
})
