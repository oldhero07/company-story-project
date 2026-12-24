import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {change,financials,audit} from './site/model.mjs'
const source = JSON.parse(readFileSync(new URL('./site/data/filings.json',import.meta.url)))
const {accounts,filings} = audit(source)
const {events} = JSON.parse(readFileSync(new URL('./site/story.json',import.meta.url)))
const rows = financials(accounts)
test('coverage and distinct filing references in editorial copy',()=>{
  assert.equal(rows.length,9)
  assert.equal(rows.filter(r=>r.id).length,8)
  assert.equal(new Set(JSON.stringify(events).match(/S\d{4}/g)).size,18)
})
test('convert rupees and crores, preserve loss and reported unit',()=>{
  assert.equal(rows[0].revenue.toFixed(2),'18.40')
  assert.equal(rows[6].revenue,638)
  assert.equal(rows[3].margin.toFixed(2),'-11.40')
  assert.equal(rows[7].revenue,8.91)
  assert.equal(rows[7].profit,0.77)
})
test('gap and revised figures',()=>{
  assert.equal(rows[4].revenue,null)
  assert.equal(rows[5].growth,null)
  assert.equal(rows[5].id,'S1171')
  assert.equal(rows[5].profit,29.8)
  assert.equal(rows[5].revenue,412.9)
})
test('two-year comparison avoids uncertain base',()=>{
  assert.equal(change(rows[8].revenue,rows[6].revenue).toFixed(2),'76.27')
  assert.equal(rows[8].growth.toFixed(2),'12521.77')
})
test('invalid inputs, missing amounts and zero revenue',()=>{
  for (const bad of [null,[],{},[null],[[2017]]]) assert.throws(()=>financials(bad))
  assert.equal(change(0,100),-100)
  for (const pair of [[1,0],[null,1],[-1,1],[2,-1]]) assert.equal(change(...pair),null)
  assert.equal(financials([[2016,'a',1,2,'unknown']])[0].profit,null)
  assert.equal(financials([[2016,'a',0,2,'lakhs']])[0].margin,null)
})
test('repeated equivalent rows count once, conflicts stay unresolved',()=>{
  assert.equal(financials(Array(10000).fill(accounts[1]))[1].profit,4.1)
  assert.equal(financials([...accounts,[2017,'S1042',50,1,'lakhs']])[1].profit,null)
})
test('raw records reconcile to timeline and annual returns',()=>{
  assert.equal(source.filings.length,19)
  assert.equal(filings.length,18)
  assert.equal(accounts.length,9)
  assert.equal(filings.filter(f=>f.form==='Annual return').length,3)
  for(const f of filings) {
    const event = events.find(e=>e[0]===Number(f.filed.slice(0,4)))
    assert.ok(event.some(line=>String(line).includes(f.id)))
  }
  const date = id=>Date.parse(filings.find(f=>f.id===id).filed)
  assert.equal((date('S1102')-date('S1190'))/86400000,204)
  assert.equal(date('S1081'),Date.parse('2019-10-29'))
})
test('reject conflicting duplicate, impossible date or ambiguous revision',()=>{
  const copy = structuredClone(source)
  const row = copy.filings.find(f=>f.id==='S1081')
  row.profit=0
  assert.throws(()=>audit(copy),/Conflicting/)
  row.filed='31/02/2019'
  assert.throws(()=>audit(copy),/date/)
  const original = structuredClone(source)
  delete original.filings.find(f=>f.id==='S1171').note
  assert.equal(financials(audit(original).accounts)[5].revenue,null)
})

test('research downloads match the full analysis and notebook',()=>{
  const file = path=>readFileSync(new URL(path,import.meta.url))
  for (const path of ['data_analysis.md','notebooks/company_data_analysis.ipynb']) {
    assert.deepEqual(file(path),file('site/research/'+path.split('/').at(-1)))
  }
})

test('all local page links resolve and videos have a streaming header',()=>{
  const read = name=>readFileSync(new URL('site/'+name,import.meta.url))
  for (const [,path] of read('index.html').toString().matchAll(/(?:href|src|poster)="([^"]+)"/g)) {
    if (!path.startsWith('#') && !path.startsWith('https:')) assert.ok(read(path).length)
  }
  for (const path of ['story.mp4','conveyor.mp4']) {
    const video=read(path)
    assert.ok(video.indexOf('moov')>0 && video.indexOf('moov')<video.indexOf('mdat'))
  }
})
