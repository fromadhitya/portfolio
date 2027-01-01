const marketingFR = document.documentElement.lang === 'fr';
// The moving print in the masthead is decorative, independent of the case study data.
function printWave(ctx, size, phase, tilt) {
  const tau = 2 * Math.PI
  ctx.setTransform(size/630, 0, 0, size/630, size/42, size/42)
  ctx.clearRect(-16,-16,632,632)
  ctx.lineWidth = 1.65
  for (let j = 0; j < 140; j++) {
    const t = j/140 * tau
    const a = t + 0.6
    const u = 3*t + phase
    const ring = 160 + 26*Math.sin(u)
    const x = 300 + ring*Math.cos(a)
    const y = 300 + ring*Math.sin(a)
    const r = 99 + 24*Math.sin(u+.9)
    const s = 69 + 31*Math.cos(u)
    const f = a + t/2 + tilt + 0.42*Math.cos(u)
    const light = (1 + Math.cos(u - .9))*.5
    ctx.beginPath()
    ctx.ellipse(x,y,r,s,f,0,tau)
    ctx.strokeStyle = 'rgb(255,'+Math.round(71+75*light)+','+Math.round(15+58*light)+')'
    ctx.stroke()
  }
}

// UI
const art = document.querySelector('.print')
const canvas = art.querySelector('canvas')
const ctx = canvas.getContext('2d')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
if (ctx) {
  let phase = -1.2, tilt = -.25, x = 0, y = 0, frame = 0, last = 0
  function move(now) {
    frame = 0
    if (reduced.matches) return
    if (now - last < 32) return requestDraw()
    last = now
    phase += (x - phase)*.057
    tilt += (y - tilt)*.057
    printWave(ctx, canvas.width, phase, tilt)
    art.querySelector('img').hidden = true
    if (Math.abs(x-phase)+Math.abs(y-tilt) > .001) requestDraw()
  }
  function requestDraw() {
    if (!frame && !reduced.matches) frame = requestAnimationFrame(move)
  }
  function resize() {
    canvas.width = canvas.height = Math.min(1600, Math.round(art.clientWidth * (window.devicePixelRatio || 1.5)))
    art.querySelector('img').hidden = false
    requestDraw()
  }
  art.addEventListener('pointermove', e => {
    const rect = art.getBoundingClientRect()
    x = 3.6*((e.clientX-rect.left)/rect.width-.5)
    y = 1.5*((e.clientY-rect.top)/rect.height-.5)
    requestDraw()
  })
  art.addEventListener('pointerleave', () => { x = y = 0; requestDraw() })
  window.addEventListener('resize',resize)
  reduced.addEventListener('change',resize)
  resize()
}
if ('IntersectionObserver' in window) {
  const appear = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue
      target.classList.add('entered')
      appear.unobserve(target)
    }
  }, {threshold:.28})
  document.querySelectorAll('.chart,.production').forEach(el => appear.observe(el))
}

// Without JS the complete tool collection stays visible.
const filters = document.querySelector('.filters')
const grid = document.querySelector('.tool-grid')
const count = document.querySelector('#tool-count')
if (filters && grid && count) {
  const options = [...filters.querySelectorAll('button')]
  const items = [...grid.querySelectorAll('[data-skill]')]
  for (const option of options) {
    option.addEventListener('click', () => {
      if (option.getAttribute('aria-pressed') === 'true') return
      for (const button of options) button.setAttribute('aria-pressed', String(button === option))
      const filter = option.dataset.filter
      let visible = 0
      for (const item of items) {
        item.hidden = filter !== 'all' && item.dataset.skill !== filter
        if (!item.hidden) visible++
      }
      count.textContent = option.textContent + ' · ' + visible + (marketingFR ? ' outils' : ' tools')
      grid.classList.add('filtered')
    })
  }
  filters.hidden = false
}

