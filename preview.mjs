// Pack scripts, data, the short film and the research downloads into one review file.
import {readFileSync,writeFileSync} from 'node:fs'
const file = name=>readFileSync(new URL('site/'+name,import.meta.url))
const read = name=>file(name).toString()
const uri = (name,type)=>'data:'+type+';base64,'+file(name).toString('base64')
const sources=Object.fromEntries(['./story.json','./data/filings.json'].map(k=>[k,JSON.parse(read(k))]))
const app=read('app.js').replace(/^import .*$/gm,'').replace(/async function read\(path\) \{[^}]+\}/,
  ()=> 'async function read(path){return ('+JSON.stringify(sources).replaceAll('<','\\u003c')+')[path]}')
const styles=read('style.css').replace('grain.svg',uri('grain.svg','image/svg+xml'))
const files={
  'story.mp4':'video/mp4','conveyor.mp4':'video/mp4','data/filings.json':'application/json',
  'research/notebook.html':'text/html','research/analysis.html':'text/html',
  'research/company_data_analysis.ipynb':'application/octet-stream','research/data_analysis.md':'text/markdown'
}
const payload=Object.entries(files).map(([name,type])=>[name,type,file(name).toString('base64')])
const unpack=`
for (const [name,type,encoded] of ${JSON.stringify(payload)}) {
  const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))
  const url=URL.createObjectURL(new Blob([bytes],{type}))
  for(const el of document.querySelectorAll('[data-file="'+name+'"]')){
    if(el.tagName==='VIDEO')el.src=url
    else {
      el.href=url
      if(el.hasAttribute('download'))el.download=name.split('/').at(-1)
      else el.target='_blank'
    }
  }
}`
const html=read('index.html')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+styles+'</style>')
  .replace('poster="cover.webp"',()=> 'poster="'+uri('cover.webp','image/webp')+'"')
  .replace(/(?:src|href)="([^"]+)"/g,(original,name)=>files[name]?'data-file="'+name+'"':original)
  .replace('<script type="module" src="app.js"></script>',()=>
    '<script type="module">\n'+[unpack,read('model.mjs'),read('presentation.js'),app].join('\n')+'\n</script>')
writeFileSync('company-story.html',html)
