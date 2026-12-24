export function change(current, previous) {
  if (!(previous > 0 && current != null && current >= 0)) return null
  const value = (current / previous - 1) * 100
  return Number.isFinite(value) ? value : null
}

export function financials(accounts) {
  if (!Array.isArray(accounts) || !accounts.length) throw Error('No accounts available.')
  const groups = new Map()
  for (const entry of accounts) {
    if (!Array.isArray(entry)) throw Error('Invalid account entry.')
    const [year,id,r,p,unit,status] = entry
    if (!Number.isInteger(year) || year < 1900 || year > 2100 || !id || typeof id !== 'string')
      throw Error('Check financial years and filing IDs.')
    const scale = new Map([['rupees',1/100000],['lakhs',1],['crores',100]]).get(unit)
    const amount = n => Number.isFinite(n) && Number.isFinite(n*scale) ? n*scale : null
    const list = groups.get(year) || []
    if (!list.some(item => item.key === JSON.stringify(entry)))
      list.push({id, revenue:amount(r),profit:amount(p),status,key:JSON.stringify(entry)})
    groups.set(year,list)
  }
  const rows = []
  for (let year = 2016; year <= 2024; year++) {
    const entries = groups.get(year) || []
    const selected = entries.length === 1 ? entries[0] :
      entries.length === 2 && entries.some(e => e.id === 'S1166') ?
        entries.find(e => e.id === 'S1171' && e.status === 'revised') : null
    const {id,revenue=null,profit=null,status} = selected || {}
    const margin = revenue > 0 && profit != null ? profit / revenue * 100 : null
    rows.push({year,id,revenue,profit,margin:Number.isFinite(margin)?margin:null,
      growth:change(revenue,rows.at(-1)?.revenue),
      note: !entries.length ? 'Accounts are missing for this year.' :
        !selected ? 'Conflicting accounts need review.' :
        revenue == null || profit == null || revenue < 0 ? 'Check the reported amounts and units.' :
        status === 'revised' ? 'Revised accounts replace S1166.' :
        year === 2023 ? 'Possible unit error. Figures shown as filed.' :
        year === 2024 ? 'The previous year’s unit is uncertain. Compare with FY 2022–23 instead.' :
        year === 2017 ? 'The first period may have been shorter than a year.' :
        year === 2018 ? 'Duplicate counted once.' : ''})
  }
  if (!rows.some(r=>r.id)) throw Error('No usable accounts for this period.')
  return rows
}

export function filingDate(text) {
  const iso = String(text).replace(/^(\d\d)\/(\d\d)\/(\d{4})$/, '$3-$2-$1')
  if (!/^\d{4}-\d\d-\d\d$/.test(iso) || !Number.isFinite(Date.parse(iso)) ||
      new Date(iso).toISOString().slice(0,10)!==iso) throw Error('Invalid filing date')
  return iso
}

export function audit(source) {
  if (!Array.isArray(source?.filings) || !source.filings.length) throw Error('Missing filings')
  const byId = new Map()
  for (const raw of source.filings) {
    if (!raw?.id || typeof raw.id !== 'string') throw Error('Invalid filing ID')
    const row = {...raw,filed:filingDate(raw.filed)}
    const previous = byId.get(row.id)
    if (previous && (Object.keys(previous).length !== Object.keys(row).length ||
        Object.keys(row).some(k=>JSON.stringify(row[k])!==JSON.stringify(previous[k]))))
      throw Error('Conflicting records for '+row.id)
    byId.set(row.id,row)
  }
  const filings = [...byId.values()].sort((a,b)=>a.filed.localeCompare(b.filed))
  const accounts = filings.filter(f=>f.form==='Accounts').map(f=>{
    const year = Number(f.financial_year?.slice(0,4))
    if (!Number.isInteger(year) || f.financial_year!==year+'-'+String(year+1).slice(-2))
      throw Error('Invalid financial year')
    const revised = f.note==='Revised' && f.filed > byId.get('S1166')?.filed
    return [year,f.id,f.revenue,f.profit,f.unit,revised?'revised':undefined]
  })
  return {filings,accounts}
}
