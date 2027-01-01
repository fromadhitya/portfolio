;(() => {
  const fr = document.documentElement.lang === 'fr'
  const here = new URL(location.href)
  const file = here.pathname.endsWith('marketing.html') ? 'marketing.html' : 'index.html'
  const href = (fr ? '../' : 'fr/') + file
  try {
    if (!fr && !here.searchParams.has('lang') && localStorage.getItem('portfolio-language') === 'fr') {
      location.replace(href + here.hash)
      return
    }
    localStorage.setItem('portfolio-language',fr?'fr':'en')
  } catch {}
  document.addEventListener('DOMContentLoaded', () => {
    const switches = document.querySelectorAll('.languages a')
    const sections = [...document.querySelectorAll('section[id],article[id],footer[id],.paths,figure.valley')]
    const steps = [...document.querySelectorAll('#process details')]
    const notes = [...document.querySelectorAll('.notes details')]
    const hash = () => {
      const current = sections.filter(e=>e.getBoundingClientRect().top<=innerHeight*.28).pop()
      return current?.id ? '#'+current.id : ''
    }
    switches.forEach(link=>link.addEventListener('click', e => {
      link.hash = hash()
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
      const section = sections.filter(el=>el.getBoundingClientRect().top<=innerHeight*.28).pop() || sections[0]
      const rect = section.getBoundingClientRect()
      const state = {to:link.pathname, section:sections.indexOf(section), ratio:-rect.top/rect.height,
        open:steps.concat(notes).map(d=>d.open), x:document.querySelector('.strip')?.scrollLeft || 0, time:Date.now()}
      try {sessionStorage.setItem('adhitya-position', JSON.stringify(state))} catch {}
    }))
    let state
    try {
      state = JSON.parse(sessionStorage.getItem('adhitya-position'))
      sessionStorage.removeItem('adhitya-position')
    } catch {}
    if (state?.to!==location.pathname || Date.now()-state.time>15000) return
    steps.concat(notes).forEach((d,i)=>d.open=state.open[i])
    document.querySelector('.strip')?.scrollTo({left:state.x,behavior:'instant'})
    const target = sections[state.section]
    if(!target) return
    const restore = () => {
      const rect = target.getBoundingClientRect()
      scrollBy({top:rect.top + state.ratio*rect.height,behavior:'instant'})
    }
    history.replaceState(null,'',here.pathname+here.search)
    restore()
    requestAnimationFrame(restore)
  })
})()
