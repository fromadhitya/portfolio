const scriptFR = document.documentElement.lang === 'fr';
if(location.hash === "#marketing" && !document.querySelector("#marketing")) location.replace("marketing.html")
const menu = document.querySelector('nav')
const toggle = document.querySelector('#toggle')
function setMenu(open) {
  toggle.setAttribute('aria-expanded', open)
  toggle.textContent = open ? (scriptFR ? 'Fermer' : 'Close') : 'Menu'
  menu.classList.toggle('open', open)
}
document.addEventListener('click', event => {
  setMenu(event.target === toggle && !menu.classList.contains('open'))
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false)
    toggle.focus()
  }
})
const clock = new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit'})
function tick(){ document.querySelector('time').textContent = clock.format(new Date()) }
if(document.querySelector('time')){ tick(); setInterval(tick,10000) }

const strip = document.querySelector('.strip')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
document.querySelectorAll('.art').forEach(art => {
  const link = art.querySelector('a')
  if(link) art.onclick = event => { if(!event.target.closest('a')) link.click() }
})
document.querySelectorAll('img[loading]').forEach(img => {
  img.onerror = () => img.remove()
  if(img.complete && !img.naturalWidth) img.remove()
})
const observer = new IntersectionObserver(entries => {
  for(const entry of entries) if(entry.isIntersecting){
    if(!reduced.matches) entry.target.style.animation='rise .65s both'
    observer.unobserve(entry.target)
  }
})
document.querySelectorAll('main h2, #marketing article, .paper').forEach(el => observer.observe(el))

const cover = document.querySelector('.hero')
if (cover) {
  const lenses = [...document.querySelectorAll('#focal button')]
  const magnification = [1, 1.42, 2.38]
  lenses.forEach((button,index) => {
    button.onclick = () => {
      lenses.forEach(el => el.setAttribute('aria-pressed',el === button))
      cover.style.setProperty('--zoom',magnification[index])
    }
  })
}

const cursor = document.querySelector('.focus')
const finePointer = matchMedia('(hover:hover) and (pointer:fine)')
window.addEventListener('pointermove',event => {
  if(!finePointer.matches || reduced.matches) return
  cursor.style.opacity = 1
  cursor.style.transform = 'translate3d('+event.clientX+'px,'+event.clientY+'px,0)'
  cursor.classList.toggle('lock',!!event.target.closest('button,a,.art:has(a)'))
})
document.documentElement.onpointerleave = () => cursor.style.opacity = 0
window.addEventListener('pointerdown',()=>cursor.classList.add('snap'))
window.addEventListener('pointerup',()=>cursor.classList.remove('snap'))

if(strip){
const slate = document.querySelector('#slate')
if(slate){
  const playable = [...strip.querySelectorAll('.art a')].map(a=>a.closest('article'))
  slate.hidden = false
  slate.onclick = () => {
    const choices = playable.filter(f=>f!==films[current])
    const pick = choices[Math.floor(Math.random()*choices.length)]
    const index = films.indexOf(pick)
    if(!reduced.matches) slate.querySelector('g').animate(
      [{transform:'rotate(-13deg)'},{transform:'rotate(0)',offset:.32},{transform:'rotate(-4deg)',offset:.44},{transform:'rotate(0)',offset:.58},{transform:'rotate(-13deg)'}],
      {duration:550})
    document.querySelector('#take').textContent = pick.querySelector('h3').textContent
    moveToFilm(index)
    slate.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'})
  }
}
const track = document.querySelector('.timeline')
const films = [...strip.children]
let current = -1
const thumbnails = films.map((film,index) => {
  const button = document.createElement('button')
  button.setAttribute('aria-label',(scriptFR ? 'Choisir ' : 'Select ')+film.querySelector('h3').textContent)
  button.textContent = String(index+1).padStart(2,'0')
  const still = film.querySelector('img')?.cloneNode()
  if(still){
    still.alt = ''
    still.onerror = () => still.remove()
    button.append(still)
  }
  button.onclick = () => moveToFilm(index)
  track.append(button)
  return button
})
function moveToFilm(index){
  const target = films[(index+films.length)%films.length]
  strip.scrollTo({left:target.offsetLeft-films[0].offsetLeft,behavior:reduced.matches?'instant':'smooth'})
}
function updateFilm(){
  const stride = films[1].offsetLeft - films[0].offsetLeft
  const next = Math.max(0,Math.min(films.length-1,Math.round(strip.scrollLeft/stride)))
  if(current === next) return
  current = next
  thumbnails.forEach((button,i) => {
    button.setAttribute('aria-pressed',i===current)
    films[i].classList.toggle('selected',i===current)
  })
}
document.querySelectorAll('.controls button').forEach((el,i) => {
  el.onclick = () => moveToFilm(current+(i?1:-1))
})
strip.addEventListener('scroll',updateFilm,{passive:true})
window.addEventListener('resize',updateFilm)
updateFilm()
}

const progress = document.querySelector('.progress')
function onScroll(){
  progress.style.transform = 'scaleX('+scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+')'
  if(!cover) return
  if(!reduced.matches && scrollY <= innerHeight)
    cover.style.translate = '0 '+Math.max(scrollY,0)*.12+'px'
  else cover.style.translate = ''
}
window.addEventListener('scroll',onScroll,{passive:true})
onScroll()

const reveal = new IntersectionObserver(entries=>{
  for(const entry of entries) if(entry.isIntersecting){
    const el = entry.target
    if(!reduced.matches) el.style.animation='reveal .8s cubic-bezier(.2,.7,.2,1) both'
    reveal.unobserve(el)
  }
},{threshold:.15})
document.querySelectorAll('#monsoon,.stats,.timeline,#backstage img,.end').forEach(el=>reveal.observe(el))

// The links remain usable without JavaScript and with modifier keys.
const player = document.querySelector('#player')
if(player && typeof player.showModal === 'function'){
  const projection = player.querySelector('.projection')
  const title = player.querySelector('#movie')
  const direct = player.querySelector('.external')
  const lights = player.querySelector('#lights')
  const loading = player.querySelector('.loading')
  const list = player.querySelector('.reel-list')
  const films = []
  let opener, active = -1, timer

  function dim(on){
    player.classList.toggle('dim',on)
    lights.setAttribute('aria-pressed',String(on))
    lights.title = on ? (scriptFR ? 'Rallumer' : 'Restore the lights') : (scriptFR ? 'Tamiser la lumière' : 'Dim the lights')
  }

  function playReel(film){
    const video = document.createElement('video')
    video.playsInline = true
    video.controls = true
    video.setAttribute('aria-label',film.name)
    const bar = document.createElement('div')
    bar.className = 'movie-controls'
    bar.innerHTML = `
      <button type="button" class="transport" aria-label="${scriptFR ? 'Lire' : 'Play'}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4v16l14-8z"/><path d="M5 4h5v16H5zm9 0h5v16h-5z"/></svg>
      </button>
      <span class="elapsed">0:00</span>
      <input type="range" min="0" max="60" step="0.1" value="0" aria-label="${scriptFR ? 'Avancer dans la bande démo' : 'Seek through showreel'}">
      <span class="length">1:00</span>
      <button type="button" class="sound" aria-label="${scriptFR ? 'Couper le son' : 'Mute'}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="2,9 6,9 12,4 12,20 6,15 2,15"/><path d="M15 8q4 4 0 8m3-11q7 7 0 14"/><path d="m15 9 6 6m-6 0 6-6"/></svg>
      </button>
      <button type="button" class="expand" aria-label="${scriptFR ? 'Plein écran' : 'Enter fullscreen'}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9V4h6m6 0h6v5m0 6v5h-6m-6 0H3v-5"/><path d="M9 4v5H3m18 0h-6V4M3 15h6v5m6 0v-5h6"/></svg>
      </button>`
    const play = bar.querySelector('.transport')
    const sound = bar.querySelector('.sound')
    const expand = bar.querySelector('.expand')
    const seek = bar.querySelector('input')
    const elapsed = bar.querySelector('.elapsed')
    const length = bar.querySelector('.length')
    const stamp = t => Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
    const state = (button,on,label) => {
      button.classList.toggle('on',on)
      button.setAttribute('aria-label',label)
      button.title = label
    }
    function wake(){
      clearTimeout(timer)
      projection.classList.remove('quiet')
      if(!video.paused) timer = setTimeout(()=>projection.classList.add('quiet'),2200)
    }
    function togglePlay(){
      if(video.paused) video.play().catch(()=>{ if(video.isConnected) wake() })
      else video.pause()
    }
    function update(){
      const duration = Number.isFinite(video.duration) ? video.duration : 60
      seek.max = duration
      seek.value = video.currentTime
      seek.style.setProperty('--played',(video.currentTime/duration)*100+'%')
      elapsed.textContent = stamp(Math.floor(video.currentTime))
      length.textContent = stamp(Math.round(duration))
      seek.setAttribute('aria-valuetext',elapsed.textContent+(scriptFR ? ' sur ' : ' of ')+length.textContent)
    }
    const fullscreen = () => {
      const active = document.fullscreenElement === projection || projection.classList.contains('expanded')
      state(expand,active,active?(scriptFR ? 'Quitter le plein écran' : 'Exit fullscreen'):(scriptFR ? 'Plein écran' : 'Enter fullscreen'))
      wake()
    }
    function fillWindow(on){
      projection.classList.toggle('expanded',on)
      player.querySelector('.playerbar').inert = on
      fullscreen()
      if(on) expand.focus({preventScroll:true})
    }
    player.oncancel = e => {
      if(projection.classList.contains('expanded')){
        e.preventDefault()
        fillWindow(false)
      }
    }
    expand.onclick = async () => {
      try {
        if(projection.classList.contains('expanded')) fillWindow(false)
        else if(document.fullscreenElement === projection) await document.exitFullscreen()
        else if(document.fullscreenEnabled && projection.requestFullscreen) await projection.requestFullscreen()
        else if(video.webkitEnterFullscreen) video.webkitEnterFullscreen()
        else fillWindow(true)
      } catch { if(video.isConnected) fillWindow(true) }
    }
    projection.onfullscreenchange = fullscreen
    play.onclick = togglePlay
    video.onclick = () => {
      if(projection.classList.contains('quiet') && matchMedia('(pointer:coarse)').matches) wake()
      else togglePlay()
    }
    sound.onclick = () => { video.muted = !video.muted }
    video.onvolumechange = () => state(sound,video.muted,video.muted?(scriptFR ? 'Activer le son' : 'Unmute'):(scriptFR ? 'Couper le son' : 'Mute'))
    seek.oninput = () => { video.currentTime = Number(seek.value); update(); wake() }
    projection.onpointermove = projection.onfocusin = wake
    projection.onkeydown = e => {
      if(e.key===' ' && e.target===seek){ e.preventDefault(); togglePlay() }
      wake()
    }
    video.onplay = () => { state(play,true,'Pause'); wake() }
    video.onpause = () => { state(play,false,(scriptFR ? 'Lire' : 'Play')); wake() }
    video.onended = () => { state(play,false,'Replay'); wake() }
    video.ontimeupdate = video.onloadedmetadata = update
    video.onwaiting = () => projection.classList.add('waiting')
    video.onplaying = video.oncanplay = () => projection.classList.remove('waiting')
    video.onerror = () => {
      if(!video.isConnected) return
      stopReel()
      loading.hidden = false
      loading.textContent = (scriptFR ? 'Lecture impossible. Ouvrez le fichier MP4 ci-dessus.' : 'Playback failed. Open the MP4 above.')
    }
    loading.hidden = true
    projection.classList.add('waiting')
    projection.replaceChildren(video,bar)
    video.controls = false
    video.src = film.link.href
    togglePlay()
  }
  function stopReel(){
    const video = projection.querySelector('video')
    if(!video) return
    projection.onpointermove = projection.onfocusin = projection.onkeydown = projection.onfullscreenchange = null
    player.oncancel = null
    player.querySelector('.playerbar').inert = false
    projection.classList.remove('quiet','waiting','expanded')
    video.remove()
    video.onpause = video.onwaiting = video.oncanplay = video.onerror = null
    video.pause()
    video.removeAttribute('src')
    video.load()
    projection.replaceChildren()
    clearTimeout(timer)
  }

  function show(index){
    if(index === active) return
    active = index
    const film = films[index]
    player.classList.toggle('solo',film.solo)
    list.hidden = film.solo
    title.textContent = film.name
    player.querySelector('#film-type').textContent = film.info
    direct.href = film.link.href
    player.style.setProperty('--still', 'url("'+film.poster+'")')
    films.forEach((item,i)=>item.button?.setAttribute('aria-pressed',String(i===index)))
    direct.querySelector('span').textContent = film.solo ? (scriptFR ? 'Ouvrir le MP4' : 'Open MP4') : (scriptFR ? 'Ouvrir dans Drive' : 'Open in Drive')
    direct.title = film.solo ? (scriptFR ? 'Ouvrir le MP4 original' : 'Open original MP4') : (scriptFR ? 'Ouvrir dans Google Drive' : 'Open in Google Drive')
    direct.setAttribute('aria-label',direct.title+(scriptFR ? ' (nouvel onglet)' : ' in a new tab'))
    if(film.solo) return playReel(film)
    const frame = document.createElement('iframe')
    frame.title = film.name
    frame.allow = 'fullscreen; picture-in-picture; autoplay'
    frame.allowFullscreen = true
    frame.src = 'https://drive.google.com/file/d/'+film.id+'/preview'
    clearTimeout(timer)
    loading.hidden = false
    loading.textContent = (scriptFR ? 'Chargement du court métrage…' : 'Loading short film…')
    timer = setTimeout(()=>loading.textContent=(scriptFR ? 'Trop long ? Ouvrir dans Drive ↗' : 'Taking a while? Open in Drive ↗'),10000)
    frame.onload = () => {
      if(frame !== projection.firstChild) return
      clearTimeout(timer)
      loading.hidden = true
    }
    projection.replaceChildren(frame)
  }

  for(const link of document.querySelectorAll('.play, .art a, a[data-film]')){
    const url = new URL(link.href)
    const reel = link.classList.contains("reel-link") && url.pathname.endsWith(".mp4")
    const id = reel ? "showreel" : url.pathname.match(/^\/file\/d\/([\w-]+)/)?.[1]
    if(!reel && (url.hostname !== 'drive.google.com' || !id)) continue
    let index = films.findIndex(f=>f.id===id)
    if(index < 0){
      const card = link.closest('article')
      const name = link.dataset.film || card?.querySelector('h3')?.textContent || (scriptFR ? 'Bande démo' : 'Showreel')
      const info = card?.querySelector('small')?.textContent || (scriptFR ? 'Bande démo · 01:00' : 'Showreel · 01:00')
      const solo = link.classList.contains('reel-link')
      const poster = card?.querySelector('img')?.src || (scriptFR ? '../cover.webp?v=14' : 'cover.webp?v=14')
      const film = {link,id,name,info,poster,solo}
      index = films.push(film)-1
      if(!solo){
        const button = document.createElement('button')
        const label = document.createElement('span')
        const image = new Image()
        image.alt = ''
        image.loading = 'lazy'
        image.onerror = () => image.remove()
        image.src = poster
        label.textContent = name
        button.append(image,label)
        button.onclick = () => show(index)
        film.button = button
        list.append(button)
      }
    }
    link.setAttribute('aria-haspopup','dialog')
    link.addEventListener('click', event => {
      if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      opener = link
      cursor.style.opacity = 0
      player.showModal()
      show(index)
      updateWeather()
    })
  }
  lights.onclick = () => dim(!player.classList.contains('dim'))
  player.querySelector('#leave').onclick = () => player.close()
  player.addEventListener('click',event=>{
    if(event.target===player) player.close()
  })
  player.addEventListener('close', () => {
    clearTimeout(timer)
    stopReel()
    projection.replaceChildren()
    active = -1
    dim(false)
    updateWeather()
    opener?.focus({preventScroll:true})
  })
}

// Only run motion while the corresponding scene can be seen.
const weatherButton = document.querySelector('#weather')
const scenes = []
let weatherPaused = false
function updateWeather(){
  if(!weatherButton) return
  weatherButton.hidden = reduced.matches
  weatherButton.classList.toggle('paused',weatherPaused)
  weatherButton.setAttribute('aria-label',weatherPaused ? (scriptFR ? 'Relancer les animations' : 'Resume background motion') : (scriptFR ? 'Suspendre les animations' : 'Pause background motion'))
  weatherButton.title = (weatherPaused ? (scriptFR ? 'Relancer' : 'Resume') : 'Pause') + (scriptFR ? ' · vent, nuages, brume et pluie' : ' wind, clouds, fog and rain')
  for(const scene of scenes){
    scene.play(scene.visible && !player?.open && !weatherPaused && !document.hidden && !reduced.matches)
  }
}
if(weatherButton){
  weatherButton.onclick = () => { weatherPaused = !weatherPaused; updateWeather() }
  reduced.addEventListener('change',updateWeather)
  document.addEventListener('visibilitychange',updateWeather)
}
function motion(element,play){
  const scene = {visible:false,play}
  scenes.push(scene)
  new IntersectionObserver(([entry])=>{
    scene.visible = entry.isIntersecting
    updateWeather()
  }).observe(element)
}

const monsoon=document.getElementById('monsoon')
if(monsoon){
  const svg = tag => document.createElementNS('http://www.w3.org/2000/svg',tag)
  const rain = svg('svg')
  rain.setAttribute('class','rain')
  rain.setAttribute('aria-hidden','true')
  rain.setAttribute('viewBox','0 0 1200 650')
  rain.setAttribute('preserveAspectRatio','none')
  // Two matching tiles per depth, offset by exactly one rainfall cycle.
  for(const [speed,length,count,alpha] of [[2.3,12,105,.29],[1.45,22,65,.48]]){
    const layer = svg('g')
    layer.style.setProperty('--speed',speed+'s')
    let d=''
    for(let i=0;i<count;i++){
      const x=Math.floor(Math.random()*1400)-100, y=Math.floor(Math.random()*650)
      for(const row of [-2,-1,0]) d+='M'+(x-row*78)+' '+(y+650*row)+'l'+(-length*.12)+' '+length
    }
    const drops=svg('path')
    drops.setAttribute('d',d)
    drops.setAttribute('stroke','#cde9d9')
    drops.setAttribute('opacity',alpha)
    layer.append(drops)
    rain.append(layer)
  }
  monsoon.prepend(rain)
  motion(monsoon,on=>{
    monsoon.classList.toggle('wet',on)
    rain.style.display = reduced.matches ? 'none' : ''
  })
}

// Fine, backlit grass rooted along the ridge in the same coordinates as the zoom.
const wind=document.getElementById('wind')
if(wind){
  const ctx=wind.getContext('2d')
  ctx.scale(4,4)
  ctx.translate(-360,-288)
  const grasses=[]
  const random=Math.random
  for(const [cx,cy,height,width] of [[407,392,44,31],[475,378,35,39],[533,362,31,34],[573,355,43,21],[604,353,24,11],[696,354,24,13],[731,353,41,20],[773,351,26,22],[814,333,49,22],[861,328,32,14]]){
    for(let n=0;n<38;n++){
      const x=cx+(random()-.5)*width*2
      grasses.push({x,y:cy+random()*11-(x-cx)*.15,h:height*(.18+.82*random()),tilt:random()*.76-.28,phase:random()*6,seed:n<9,colour:random()<.18?'#f08c3d99':'#241009c9'})
    }
  }
  let raf, last=0, time=0
  function draw(){
    ctx.clearRect(360,288,540,162)
    for(const g of grasses){
      const {x,y,h,tilt,phase}=g
      const gust=Math.sin(time*1.9-x*.034)+.42*Math.sin(time*3.1-x*.061)
      const lean=tilt+.47+.24*gust+.07*Math.sin(time*4+phase)
      const dx=h*lean, dy=-h/Math.sqrt(1+lean*lean)
      ctx.fillStyle=g.colour
      ctx.beginPath()
      ctx.moveTo(x-.6,y)
      ctx.quadraticCurveTo(x+dx*.23-.4,y+dy*.82,x+dx,y+dy)
      ctx.quadraticCurveTo(x+dx*.23+.5,y+dy*.82,x+.6,y)
      ctx.fill()
      if(!g.seed) continue
      const a=Math.atan2(dy*.22,dx*.8)
      ctx.save()
      ctx.translate(x+dx,y+dy)
      ctx.rotate(a)
      for(let j=0;j<7;j++){
        ctx.beginPath()
        ctx.ellipse(-j*1.2,j%2?.54:-.54,1.7,.32,j%2?.35:-.35,0,Math.PI*2)
        ctx.fill()
      }
      ctx.restore()
    }
  }
  function tick(now){
    if(now-last>=33){
      time+=Math.min(.065,(now-last)/1000)
      draw()
      last=now
    }
    raf=requestAnimationFrame(tick)
  }
  motion(cover,on=>{
    cover.classList.toggle('breeze',on)
    cancelAnimationFrame(raf)
    wind.hidden=reduced.matches
    if(on) raf=requestAnimationFrame(tick)
  })
}
const river=document.querySelector('.valley blockquote')
if(river) observer.observe(river)

const ticket = document.querySelector('#ticket')
if(ticket){
  const favourites = [...document.querySelectorAll('.notes ol li')].map(li=>li.textContent)
  let remaining = []
  const title = ticket.querySelector('strong')
  ticket.hidden = false
  ticket.onclick = () => {
    if(!remaining.length) remaining = [...favourites]
    const options = remaining.filter(name=>name!==title.textContent)
    const pick = options[Math.floor(Math.random()*options.length)]
    remaining.splice(remaining.indexOf(pick),1)
    title.textContent = pick
    ticket.setAttribute('aria-label',pick + (scriptFR ? '. Choisir un autre film' : '. Pick another film'))
    if(!reduced.matches) {
      title.animate([{opacity:0,transform:'translateY(-12px)'},{opacity:1,transform:'translateY(0)'}],{duration:380})
      ticket.querySelector('b').animate([{transform:'rotate(-180deg)'},{transform:'rotate(0deg)'}],{duration:450})
    }
  }
}

const shelf = document.querySelector('#books')
if(shelf){
  const pages = Array.from(shelf.querySelectorAll('article'))
  const controls = shelf.querySelector('.page-turn')
  const count = controls.querySelector('.micro')
  let current = 0
  function displayPage(){
    pages.forEach((page,i)=>page.hidden = i!==current)
    count.textContent = '0'+(current+1)+' / 0'+pages.length
  }
  displayPage()
  controls.hidden = false
  function turnBookmark(direction){
    current = (current+direction+pages.length)%pages.length
    displayPage()
    if(!reduced.matches) pages[current].animate(
      [{opacity:0,transform:'translateX('+(direction*10)+'px)'},{opacity:1,transform:'translateX(0)'}],{duration:320})
  }
  const [previous,next] = controls.querySelectorAll('button')
  previous.onclick = () => turnBookmark(-1)
  next.onclick = () => turnBookmark(1)
}

