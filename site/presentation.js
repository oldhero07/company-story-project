// The film and page share one clock. Only the active input writes to the other.
export function presentation(rows, growth) {
  const find = selector => document.querySelector(selector)
  const film = find('#film'), loop = find('#loop'), play = find('#play')
  const stage = find('.stage'), story = find('#story')
  const range = find('#scrub'), sound = find('#sound')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const chapters = [
    [0,'Overview'],
    [10,'2016 – 2019','The first','profit','Two directors started with ₹1 lakh in capital. A ₹3.1 lakh loss turned into a ₹4.1 lakh profit the following year. New shares raised ₹45 lakh in February 2019.'],
    [25,'2019 – 2021','A change on','the board','Tarangini lost ₹22.6 lakh in 2019–20. Filings dated 2 December 2020 record Arvind Rao leaving the board and Farah Khan joining. Accounts for 2020–21 are missing.'],
    [35,'2021 – 2023','Back in','profit','The revised filing lowered profit from ₹31.5 lakh to ₹29.8 lakh. A year later, profit reached ₹54 lakh on sales of ₹6.38 crore.'],
    [45,'2023 – 2025','A unit worth','checking','The filing says ₹8.91 lakh. The unit could be wrong, so we kept the reported amount and compared sales two years apart. '+(growth==null?'':'Revenue grew '+growth.toFixed(2)+'% over that period.')]
  ]
  for (const [,date,title,accent,body] of chapters.slice(1)) {
    const scene=document.createElement('div')
    scene.className='scene'
    scene.innerHTML=`<div class="copy"><div class="tag">${date}</div><h2>${title}<br><em>${accent}</em></h2><p>${body}</p></div>`
    find('#scenes').append(scene)
  }
  const scenes=[...document.querySelectorAll('.scene')]
  let lastScroll=window.scrollY
  let index=-1, started=false, target=0, pending=false, raf=0
  const duration=Number(range.max)
  const closingAt=60
  const span=()=>story.offsetHeight-stage.offsetHeight
  const yFor=t=>story.offsetTop+t/duration*span()
  function draw(t){
    range.value=t
    const seconds=Math.floor(t+.03)
    find('#time').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
    find('#screen').setAttribute('aria-label',t>=closingAt?'Explore financials':'Play or pause the film')
    find('#scroll').lastChild.textContent=t>=closingAt?'Explore financials':'Scroll through film'
    range.style.setProperty('--done',t/duration*100+'%')
    const next=chapters.findLastIndex(([at])=>t>=at)
    if(index===next)return
    index=next
    scenes.forEach((el,i)=>{
      el.inert=i!==index
      el.classList.toggle('active',i===index)
    })
    find('#counter').textContent='0'+(index+1)+' / 05'
    find('#prev').disabled=index===0
    find('#next').setAttribute('aria-label',index===4?'Explore financials':'Next chapter')
  }
  function reveal(){
    if(started)return
    started=true
    loop.pause()
    stage.classList.add('started')
  }
  function syncFrame(){
    if(!film.paused || !film.readyState || film.seeking)return
    if(Math.abs(film.currentTime-target)>.02)film.currentTime=target
  }
  function scrub(t,movePage){
    reveal()
    film.pause()
    target=Math.min(duration-.03,Math.max(0,t))
    draw(target)
    syncFrame()
    if(movePage)window.scrollTo(0,yFor(target))
  }
  function onScroll(){
    pending=false
    const t=Math.max(0,Math.min(duration-.03,(scrollY-story.offsetTop)/span()*duration))
    if(!started && t===0)return
    if(film.ended && t>=duration-.04)return
    if(!film.paused && Math.abs(scrollY-lastScroll)<2)return
    if(Math.abs(t-target)>.02 || !film.paused)scrub(t,false)
  }
  function tick(){
    if(film.paused)return
    if(Math.abs(scrollY-lastScroll)>2){onScroll();return}
    target=film.currentTime
    draw(target)
    window.scrollTo(0,yFor(target))
    lastScroll=scrollY
    raf=requestAnimationFrame(tick)
  }
  async function toggle(){
    if(!film.paused){film.pause();return}
    reveal()
    if(target>duration-.15){target=0;film.currentTime=0}
    try {
      await film.play()
    } catch(error) {
      if(error.name!=='AbortError')find('#fallback').hidden=false
    }
  }
  film.onplay=()=>{
    lastScroll=scrollY
    play.querySelector('span').textContent='Pause story'
    play.querySelector('path').setAttribute('d','M2 1h4v14H2zM10 1h4v14h-4z')
    cancelAnimationFrame(raf)
    tick()
  }
  film.onpause=()=>{
    cancelAnimationFrame(raf)
    play.querySelector('span').textContent=film.ended?'Replay story':'Play story'
    play.querySelector('path').setAttribute('d','M2 1L15 8 2 15Z')
  }
  film.onended=()=>{
    target=duration
    draw(duration)
    window.scrollTo(0,yFor(duration))
  }
  film.onloadeddata=syncFrame
  film.onseeked=()=>{
    if(film.controls){target=film.currentTime;draw(target);window.scrollTo(0,yFor(target))}
    else syncFrame()
  }
  film.onerror=()=>find('#fallback').hidden=false
  play.onclick=toggle
  find('#screen').onclick=()=>{
    if(target<closingAt)return toggle()
    film.pause()
    find('#financials').scrollIntoView({behavior:reduced.matches?'instant':'smooth'})
  }
  range.oninput=()=>scrub(Number(range.value),true)
  sound.onclick=()=>{
    film.muted=!film.muted
    sound.setAttribute('aria-label',film.muted?'Unmute narration':'Mute narration')
    sound.classList.toggle('muted',film.muted)
  }
  find('#expand').onclick=()=>{
    reveal()
    if(film.requestFullscreen)film.requestFullscreen().catch(()=>film.controls=true)
    else if(film.webkitEnterFullscreen)film.webkitEnterFullscreen()
    else film.controls=true
  }
  document.addEventListener('fullscreenchange',()=>{film.controls=!!document.fullscreenElement})
  find('#prev').onclick=()=>scrub(chapters[Math.max(0,index-1)][0]+.03,true)
  find('#next').onclick=()=>{
    if(index<4)scrub(chapters[index+1][0]+.03,true)
    else {film.pause();find('#financials').scrollIntoView()}
  }
  find('#scroll').onclick=()=>find('#next').click()
  for(const name of ['wheel','touchmove'])window.addEventListener(name,()=>film.pause(),{passive:true})
  window.addEventListener('scroll',()=>{
    if(!pending){pending=true;requestAnimationFrame(onScroll)}
  },{passive:true})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)film.pause()})
  document.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>film.pause()))
  story.classList.add('ready')
  find('.controls').hidden=false
  draw(0)
  onScroll()
  if(!started&&!reduced.matches)loop.play().catch(()=>{})
}
