// Local static preview with single byte ranges for scrubbing MP4 files.
import {createServer} from 'node:http'
import {createReadStream,statSync} from 'node:fs'
import {extname} from 'node:path'
const root=new URL('./site/',import.meta.url)
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.mp4':'video/mp4','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.ipynb':'application/octet-stream','.md':'text/markdown'}
createServer((req,res)=>{
  const path=req.url.split('?')[0]
  const file=new URL(path==='/'?'index.html':'.'+path,root)
  if(!file.href.startsWith(root.href)||!/^\/[\w./-]*$/.test(path)||!statSync(file,{throwIfNoEntry:false})?.isFile()){
    res.writeHead(404).end();return
  }
  const size=statSync(file).size
  const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range)
  const start=range?Number(range[1]):0
  const end=Math.min(range?.[2]?Number(range[2]):size-1,size-1)
  if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+size}).end();return}
  if(range)res.setHeader('Content-Range',`bytes ${start}-${end}/${size}`)
  res.writeHead(range?206:200,{'Content-Type':types[extname(path||'')]||'text/html; charset=utf-8','Accept-Ranges':'bytes','Content-Length':end-start+1})
  if(req.method==='HEAD'){res.end();return}
  const stream=createReadStream(file,{start,end})
  res.on('close',()=>stream.destroy())
  stream.pipe(res)
}).listen(3000,'0.0.0.0')
