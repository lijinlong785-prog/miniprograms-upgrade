const FABRICS = {
  cream:   { base: [238, 233, 223], hi: [252, 249, 243], sh: [186, 178, 166] },
  oat:     { base: [222, 209, 192], hi: [244, 236, 225], sh: [165, 150, 132] },
  mist:    { base: [196, 199, 196], hi: [225, 228, 225], sh: [138, 142, 139] },
  caramel: { base: [182, 130, 88],  hi: [218, 172, 130], sh: [122, 80, 48] },
  moss:    { base: [124, 136, 118], hi: [164, 178, 158], sh: [76, 88, 72] }
}
const DIMS = {
  straight: '2400 × 960 × 840 mm · ¥2,480 起',
  lshape:   '2800 × 1750 × 880 mm · ¥3,280 起',
  island:   '3400 × 1850 × 860 mm · ¥4,580 起'
}

Page({
  data: {
    mode: '3d', cam: 'angle', form: 'lshape', fabric: 'cream',
    wall: 'white', floor: 'oak', table: 'round',
    sunHour: 14, sunLabel: '14:00 日光', dimText: DIMS.lshape,
    d1: 480, d2: 760, vd: 3420, d1Warn: false, d2Warn: false
  },

  onLoad(q) {
    this.yaw = -0.45; this.pitch = 0.34; this.zoom = 1.0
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
    if (c === 'front') { this.yaw = 0; this.pitch = 0.28 }
    if (c === 'angle') { this.yaw = -0.52; this.pitch = 0.35 }
    if (c === 'chaise') { this.yaw = 0.68; this.pitch = 0.28 }
    if (c === 'top') { this.yaw = 0.02; this.pitch = 1.08 }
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
    this.yaw += (t.clientX - this.lx) * 0.012
    this.pitch = Math.max(0.14, Math.min(1.15, this.pitch + (t.clientY - this.ly) * 0.009))
    this.lx = t.clientX; this.ly = t.clientY
    this.draw3d()
  },

  proj(x, y, z) {
    const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw)
    const x1 = x * cy - z * sy, z1 = x * sy + z * cy
    const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch)
    const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp + 5.6
    const fov = Math.min(this.w3d, this.h3d) * 1.15
    const sc = fov / Math.max(1.2, z2)
    return { sx: this.w3d * 0.5 + x1 * sc, sy: this.h3d * 0.58 - y2 * sc, depth: z2 }
  },

  draw3d() {
    const ctx = this.ctx3d
    if (!ctx) return
    const W = this.w3d, H = this.h3d
    const isNight = this.data.sunHour >= 18
    ctx.clearRect(0, 0, W, H)

    // Wall
    ctx.fillStyle = isNight ? '#221E1A' : (this.data.wall === 'cream' ? '#FAF4EA' : (this.data.wall === 'oak' ? '#F3EAE0' : '#FFFFFF'))
    ctx.fillRect(0, 0, W, H)
    if (this.data.wall === 'oak') {
      ctx.fillStyle = isNight ? 'rgba(184,138,82,0.1)' : 'rgba(176,142,102,0.16)'
      for (let i = 0; i < 28; i++) ctx.fillRect(i * (W / 28), 0, W / 56, H * 0.62)
    }

    // Floor
    const fp = [this.proj(-4, 0, -2.6), this.proj(4, 0, -2.6), this.proj(4, 0, 3.4), this.proj(-4, 0, 3.4)]
    ctx.beginPath()
    fp.forEach((p, i) => i ? ctx.lineTo(p.sx, p.sy) : ctx.moveTo(p.sx, p.sy))
    ctx.closePath()
    ctx.fillStyle = isNight ? '#2E251D' : (this.data.floor === 'tile' ? '#E5E4E0' : '#E7D8C2')
    ctx.fill()

    // Sofa Boxes
    const fab = FABRICS[this.data.fabric] || FABRICS.cream
    const faces = []
    const addBox = (cx, cy, cz, w, h, d, col) => {
      const hw = w / 2, hh = h / 2, hd = d / 2
      const pts = [
        [cx-hw,cy-hh,cz-hd],[cx+hw,cy-hh,cz-hd],[cx+hw,cy+hh,cz-hd],[cx-hw,cy+hh,cz-hd],
        [cx-hw,cy-hh,cz+hd],[cx+hw,cy-hh,cz+hd],[cx+hw,cy+hh,cz+hd],[cx-hw,cy+hh,cz+hd]
      ].map(p => this.proj(p[0], p[1], p[2]))
      const qs = [[3,2,6,7,1],[4,5,6,7,0.86],[1,0,3,2,0.72],[0,4,7,3,0.78],[5,1,2,6,0.82]]
      qs.forEach(q => {
        const p0 = pts[q[0]], p1 = pts[q[1]], p2 = pts[q[2]], p3 = pts[q[3]]
        if ((p1.sx - p0.sx) * (p2.sy - p0.sy) - (p1.sy - p0.sy) * (p2.sx - p0.sx) > 0) return
        const k = q[4] * (isNight ? 0.72 : 1)
        const r = Math.min(255, Math.round(col.base[0] * k + (isNight ? 24 : 0)))
        const g = Math.min(255, Math.round(col.base[1] * k + (isNight ? 10 : 0)))
        const b = Math.min(255, Math.round(col.base[2] * k))
        faces.push({ pts: [p0, p1, p2, p3], depth: (p0.depth + p1.depth + p2.depth + p3.depth) / 4, fill: `rgb(${r},${g},${b})` })
      })
    }

    const totalW = this.data.form === 'straight' ? 2.4 : (this.data.form === 'island' ? 3.3 : 2.8)
    addBox(0, 0.22, -0.3, totalW, 0.18, 0.9, fab)
    addBox(0, 0.44, -0.26, totalW - 0.36, 0.24, 0.84, fab)
    addBox(0, 0.75, -0.62, totalW - 0.36, 0.44, 0.22, fab)
    addBox(-totalW / 2 + 0.12, 0.48, -0.3, 0.24, 0.5, 0.92, fab)
    addBox(totalW / 2 - 0.12, 0.48, -0.3, 0.24, 0.5, 0.92, fab)
    if (this.data.form !== 'straight') {
      addBox(totalW / 2 - 0.5, 0.32, 0.55, 0.92, 0.38, 0.82, fab)
    }
    if (this.data.form === 'island') {
      addBox(-totalW / 2 + 0.5, 0.32, 0.52, 0.88, 0.36, 0.72, fab)
    }
    const stone = { base: this.data.table === 'round' ? [246, 244, 240] : [226, 215, 198] }
    addBox(-0.2, 0.32, 0.96, this.data.table === 'round' ? 0.85 : 1.08, 0.08, 0.76, stone)

    faces.sort((a, b) => b.depth - a.depth)
    faces.forEach(f => {
      ctx.beginPath()
      f.pts.forEach((p, i) => i ? ctx.lineTo(p.sx, p.sy) : ctx.moveTo(p.sx, p.sy))
      ctx.closePath()
      ctx.fillStyle = f.fill; ctx.fill()
      ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1; ctx.stroke()
    })

    // Floor Lamp (auto ON >= 18:00)
    const lb = this.proj(-2.1, 0.02, -0.5), lh = this.proj(-1.5, 1.45, -0.25)
    ctx.strokeStyle = isNight ? '#D4A56A' : '#2C2A27'; ctx.lineWidth = 2.5
    ctx.beginPath(); ctx.moveTo(lb.sx, lb.sy); ctx.lineTo(lb.sx - 6, lh.sy - 6); ctx.lineTo(lh.sx, lh.sy); ctx.stroke()
    if (isNight) {
      const g = ctx.createRadialGradient(lh.sx, lh.sy + 18, 4, lh.sx, lh.sy + 50, 95)
      g.addColorStop(0, 'rgba(255,222,155,0.65)')
      g.addColorStop(1, 'rgba(255,190,105,0)')
      ctx.fillStyle = g
      ctx.beginPath(); ctx.arc(lh.sx, lh.sy + 40, 95, 0, Math.PI * 2); ctx.fill()
    }
    ctx.fillStyle = isNight ? '#FFE6B3' : '#22201E'
    ctx.beginPath(); ctx.arc(lh.sx, lh.sy + 4, 12, Math.PI, 0); ctx.fill()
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
