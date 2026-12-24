import {presentation} from './presentation.js'
import {financials,change,audit} from './model.mjs'
const $ = selector => document.querySelector(selector)
const format = n => n.toLocaleString('en-IN',{maximumFractionDigits:2})
const fy = y => 'FY '+y+'–'+String(y+1).slice(-2)
function add(parent, tag, text='') {
  const el = document.createElement(tag)
  el.textContent = text
  parent.append(el)
  return el
}

function chart(rows) {
  let metric = 'revenue', selected = rows.at(-1)
  const bars = $('#bars')
  function select(row) {
    selected = row
    Array.from(bars.children).forEach((button,i)=>{
      button.classList.toggle('selected',rows[i]===row)
      button.setAttribute('aria-pressed',rows[i]===row)
    })
    const panel = $('aside')
    panel.replaceChildren()
    add(panel,'small',row.id ? 'Accounts · '+row.id : 'Data gap')
    add(panel,'h3',fy(row.year))
    const money = n => n == null ? 'Unavailable' : '₹'+format(n)+' L'
    const pct = n => n == null ? 'Unavailable' : n.toFixed(2)+'%'
    for (const [name,value] of [['Revenue',money(row.revenue)],['Profit',money(row.profit)],
      ['Profit margin',pct(row.margin)],['Revenue YoY',row.year>=2023 && row.growth!=null?'See notes':pct(row.growth)]]) {
      const line = add(panel,'div',name)
      if (value==='See notes') add(line,'a',value).href='#notes'
      else add(line,'strong',value)
    }
    if (row.note) add(panel,'p',row.note)
  }
  function draw() {
    bars.replaceChildren()
    $('#unit').textContent = metric+' · ₹ lakh · FY ending'
    $('#loss').hidden = !rows.some(r=>r[metric]<0)
    const values = rows.map(row=>row[metric]??0)
    const max = Math.max(0,...values), min = Math.min(0,...values)
    const scale = 74 / (max-min || 1)
    const zero = 14-min*scale
    for (const row of rows) {
      const value = row[metric], missing = value == null
      const height = missing ? 13 : Math.max(value===0?0:1,Math.abs(value)*scale)
      const button = add(bars,'button')
      button.className = missing?'missing':value<0?'negative':row.year===2023?'warning':''
      button.setAttribute('aria-label',fy(row.year)+' '+metric+' '+(missing?'unavailable':format(value)+' lakh')+' '+row.note)
      const bar = add(button,'i')
      bar.style.height = height+'%'
      bar.style.bottom = (value<0?zero-height:zero)+'%'
      add(button,'em',missing?'—':format(value)).style.bottom = (zero+(value<0?0:height)+2)+'%'
      add(button,'b','’'+String(row.year+1).slice(-2))
      button.onclick = ()=>select(row)
    }
    select(selected)
  }
  const switches = document.querySelectorAll('.switch button')
  switches.forEach(button=>button.onclick=()=>{
    metric = button.textContent.toLowerCase()
    switches.forEach(b=>b.setAttribute('aria-pressed',b===button))
    draw()
  })
  draw()
}

function render(data) {
  const rows = financials(data.accounts)
  const latest = rows.at(-1)
  const growth = change(latest.revenue,rows.at(-3).revenue)
  const years = $('#years')
  if (!Array.isArray(data.events) || !Array.isArray(data.notes)) throw Error('Invalid story data.')
  for (const [year,title,...lines] of [...data.events].reverse()) {
    const item = add(years,'article')
    add(item,'h3',year)
    const content = add(item,'div')
    add(content,'h4',title)
    lines.forEach(line=>add(content,'p',line))
  }
  $('#order').onclick = event=>{
    years.replaceChildren(...Array.from(years.children).reverse())
    event.target.textContent = event.target.textContent.startsWith('Newest')?'Oldest first ↑':'Newest first ↓'
  }
  for (const [title,text] of data.notes) {
    const item = add($('#issues'),'details')
    add(item,'summary',title)
    add(item,'p',text)
  }
  chart(rows)
  $('#summary').textContent = latest.revenue==null || latest.profit==null
    ? 'The latest accounts are incomplete. Explore the available years below.'
    : `From ₹1 lakh in starting capital to ₹${format(latest.revenue/100)} crore in annual revenue. Follow nine years of growth, losses and a few unanswered questions.`
  $('#compare').textContent = growth==null ? 'Explore the available financial years.' :
    `Revenue ${growth<0?'fell':'grew'} ${format(Math.abs(growth))}% from FY 2022–23 to FY 2024–25. The intervening year’s unit needs verification.`
  for(const [name,form] of [['Accounts','Accounts'],['Annual returns','Annual return']]) {
    const present = new Set(data.filings.filter(f=>f.form===form).map(f=>f.financial_year))
    const card = add($('#coverage'),'div')
    add(card,'h3',name)
    add(card,'strong',present.size+' of '+rows.length+' years')
    const track=add(card,'div')
    for (const {year} of rows) {
      const label = fy(year).slice(3)
      const has = present.has(label.replace('–','-'))
      const block = add(track,'span',label.slice(-2))
      block.classList.toggle('present',has)
      block.title = 'FY '+label+(has?' present':' missing')
      block.setAttribute('aria-label',block.title)
    }
  }
  presentation(rows,growth)
  $('#report').hidden = false
}

async function read(path) {
  const response = await fetch(path)
  if (!response.ok) throw Error()
  return response.json()
}
Promise.all([read('./story.json'),read('./data/filings.json')])
  .then(([story,source])=>render({...story,...audit(source)}))
  .catch(error=>{
  console.error(error)
  $('#summary').textContent = 'The company story is unavailable. Check the story data and reload the page.'
  add($('#summary'),'button','Retry').onclick = ()=>location.reload()
})
