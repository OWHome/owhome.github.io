import {chromium} from 'playwright'
import {readFileSync} from 'node:fs'
import {createServer} from 'node:http'
import {gzipSync} from 'node:zlib'
import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
const require=createRequire(import.meta.url)
const serveStatic=require('serve-static'),compression=require('compression')
const log=(...args)=>console.log('RESULT',JSON.stringify(args))
const wait=ms=>new Promise(r=>setTimeout(r,ms))
for(let port of [4311,4312]){
 const serve=serveStatic(port===4311?'original/.output/public':'.output/public')
 const compress=compression()
 createServer((req,res)=>compress(req,res,()=>serve(req,res,()=>{res.writeHead(404);res.end()}))).listen(port,'127.0.0.1')
}
const b=await chromium.launch({headless:false})
try{
for(let port of [4311,4312]){
const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:2})
p.setDefaultTimeout(7500)
await p.goto('http://127.0.0.1:'+port+'/')
await p.addScriptTag({path:process.env.RUNNER_TEMP+'/node_modules/web-vitals/dist/web-vitals.iife.js'})
await p.evaluate(()=>{window.vitals={};for(const k of ['LCP','INP','CLS'])webVitals['on'+k](m=>vitals[k]=m.value,{reportAllChanges:true})
 window.refs=[]
 const obs=new MutationObserver(records=>{for(const r of records)for(const n of r.removedNodes)if(n.nodeType===1)refs.push([n.tagName,new WeakRef(n)])})
 obs.observe(document.querySelector('#overview'),{childList:true,subtree:true})
})
await wait(2300)
const cd=await p.context().newCDPSession(p)
for(let i=1;i<=20;i++){
 await p.locator('#overview button[aria-haspopup="dialog"]').click()
 await p.locator('dialog[open] iframe:not([inert])').waitFor()
 await p.locator('dialog[open] button').click()
 await wait(240)
 if([1,10,20].includes(i)){
 await wait(500)
 await cd.send('HeapProfiler.collectGarbage')
 await cd.send('HeapProfiler.collectGarbage')
 log('interaction',port,i,await p.evaluate(()=>[window.vitals,refs.filter(t=>t[1].deref()).map(t=>t[0])]),await cd.send('Memory.getDOMCounters'),(await cd.send('Runtime.getHeapUsage')).usedSize)
 }
}
await p.close()
}
}finally{await b.close()}
log('server ready')
