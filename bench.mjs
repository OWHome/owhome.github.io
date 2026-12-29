import {chromium,firefox,webkit} from 'playwright'
import {execFileSync} from 'node:child_process'
const url='http://127.0.0.1:4312/'
const report=(...args)=>console.log('RESULT',JSON.stringify(args))
const wait=ms=>new Promise(r=>setTimeout(r,ms))
for (const engine of process.platform==='darwin'?[firefox]:[chromium,firefox,webkit]){
 let b
 try {
 b=await engine.launch({headless:false,ignoreDefaultArgs:['--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding','--disable-background-timer-throttling']})
 report(engine.name(),b.version())
 const ctx=await b.newContext({viewport:{width:1440,height:900},deviceScaleFactor:2})
 await ctx.addInitScript(()=>{
 window.stats={cls:0,lcp:0,event:0}
 for(const type of ['layout-shift','largest-contentful-paint','event']) if(PerformanceObserver.supportedEntryTypes.includes(type))
 new PerformanceObserver(l=>{for(let e of l.getEntries()){
 if(type==='event'&&e.interactionId)stats.event=Math.max(stats.event,e.duration)
 if(type==='largest-contentful-paint')stats.lcp=e.startTime
 if(type==='layout-shift'&&!e.hadRecentInput)stats.cls+=e.value
 }}).observe({type,buffered:true,durationThreshold:16})
 })
 const p=await ctx.newPage()
 p.setDefaultTimeout(5000)
 p.on('pageerror',e=>report('error',e.message))
 const req=[]
 p.on('request',r=>req.push(r.url().slice(url.length)))
 await p.goto(url)
 await wait(3000)
 const snapshot=async()=>p.evaluate(()=>[document.visibilityState,window.stats,document.querySelectorAll('iframe').length,document.getAnimations().filter(a=>a.playState==='running').length,document.querySelector('.waves').getBoundingClientRect().width,document.querySelector('#overview').getBoundingClientRect().height,performance.getEntriesByType('resource').reduce((n,r)=>n+r.decodedBodySize,0)])
 report('initial',await snapshot(),req.filter(s=>s.startsWith('preview/')||s.includes('webp')),req.length)
 if(process.platform==='darwin'){
 report('mac',process.arch,execFileSync('sysctl',['-n','machdep.cpu.brand_string']).toString())
 async function mac(k,n){
 const values=[]
 for(let i=0;i<n;i++){await wait(1000);let rows=execFileSync('ps',['-axo','pcpu,comm']).toString().split('\n').filter(l=>/firefox|plugin-container/i.test(l));values.push(rows.reduce((a,l)=>a+parseFloat(l),0))}
 report(k,values,await snapshot())
 }
 await mac('idle',60)
 const t=await ctx.newPage(),u=await ctx.newPage()
 await t.goto(url);await u.goto(url);await wait(4000)
 report('tabs',await Promise.all([p,t,u].map(t=>t.evaluate(()=>document.visibilityState))))
 await mac('three',12)
 await u.close();await t.close();await p.bringToFront()
 await p.evaluate(()=>document.querySelector('.waves').style.display='none')
 await mac('no waves',12)
 }
 if(engine===chromium){
 const cd=await ctx.newCDPSession(p),browser=await b.newBrowserCDPSession()
 await cd.send('Performance.enable')
 const metrics=async()=>Object.fromEntries((await cd.send('Performance.getMetrics')).metrics.map(x=>[x.name,x.value]))
 const cpu=async()=> (await browser.send('SystemInfo.getProcessInfo')).processInfo.reduce((a,x)=>(a[x.type]=(a[x.type]||0)+x.cpuTime,a),{})
 async function sample(k,n){
 const a=await metrics(),c=await cpu()
 await wait(n)
 const z=await metrics(),d=await cpu()
 const dt=z.Timestamp-a.Timestamp
 report(k,dt,...['TaskDuration','ScriptDuration','RecalcStyleCount','LayoutCount'].map(s=>+(z[s]-a[s]).toFixed(4)),z.JSHeapUsedSize,z.Nodes,z.Frames,z.JSEventListeners,Object.fromEntries(Object.keys(d).map(s=>[s,+((d[s]-c[s])*100/dt).toFixed(2)])),await snapshot())
 }
 async function trace(label){
 const counts={}
 const ondata=({value})=>{for(let x of value)if(['Paint','RasterTask','FireAnimationFrame','Layout','UpdateLayoutTree','DrawFrame'].includes(x.name))counts[x.name]=(counts[x.name]||0)+1}
 cd.on('Tracing.dataCollected',ondata)
 await cd.send('Tracing.start',{categories:'devtools.timeline,disabled-by-default-devtools.timeline,cc,blink'})
 await wait(3000)
 const done=new Promise(r=>cd.once('Tracing.tracingComplete',r))
 await cd.send('Tracing.end');await done;cd.off('Tracing.dataCollected',ondata); report(label,counts)
 }
 await sample('idle',60000);await trace('hero');await wait(4500);await p.keyboard.press('Shift');await trace('active hero')
 const tabs=[await ctx.newPage(),await ctx.newPage()]
 for(const t of tabs)await t.goto(url)
 await wait(2800)
 report('tabs',await Promise.all([p,...tabs].map(t=>t.evaluate(()=>document.visibilityState))))
 await sample('three',6000)
 for(const t of tabs)await t.close()
 await p.bringToFront()
 await p.locator('#features').evaluate(e=>e.scrollIntoView({behavior:'instant'}));await wait(2500);await sample('below',4000);report('offscreen',await snapshot())
 await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await wait(800)
 await cd.send('HeapProfiler.collectGarbage');await sample('pre-open',1000)
 for(let i=0;i<10;i++){
 await p.locator('#overview > div button').click()
 await p.waitForSelector('dialog[open] iframe:not([inert])')
 if(i===0)await sample('modal',4000)
 if(i%3===0)await p.locator('dialog button').click()
 if(i%3===1){await p.locator('iframe').focus();await p.keyboard.press('Escape')}
 if(i%3===2)await p.mouse.click(2,2)
 await p.waitForSelector('dialog[open]',{state:'detached'})
 }
 await wait(500);await cd.send('HeapProfiler.collectGarbage');await sample('closed10',3000)
 report('after',p.frames().length,req.filter(x=>x.endsWith('showcase.html')).length)
 for(let n=0;n<5;n++)for(const target of ['#how','#features','.intro']){
 await p.locator(target).evaluate(e=>e.scrollIntoView({behavior:'instant'}));await wait(250)
 }
 await wait(1800);report('cycles',await snapshot())
 await p.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))})
 await wait(500);await trace('simulated-hidden');await sample('simulated-hidden',3000)
 await p.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))})
 await wait(700);report('resumed',await snapshot())
 await p.evaluate(()=>document.querySelector('.waves').style.display='none')
 await wait(600);await trace('no waves');await sample('no waves',4000)
 }
 for(let width of [390,1440])for(let colorScheme of ['light','dark']){
 await p.setViewportSize({width,height:width===390?844:900})
 await p.emulateMedia({colorScheme,reducedMotion:'reduce'})
 await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));req.length=0;await p.reload();await wait(1200);report('assets',req.filter(x=>x.startsWith('preview/')||x.includes('webp')))
 report(width,colorScheme,await snapshot(),await p.evaluate(()=>[document.querySelector('#overview img')?.currentSrc,getComputedStyle(document.querySelector('#overview .toolbar+div')).backgroundImage,document.documentElement.scrollWidth]))
 if(engine===chromium){
 let jpg=(await p.screenshot({type:'jpeg',quality:68,scale:'css'})).toString('base64')
 for(let chunk of jpg.match(/.{1,4096}/g))console.log('IMAGE'+width+colorScheme+' '+chunk)
 }
 await p.locator('#overview > div button').click()
 await p.waitForSelector('dialog[open] iframe:not([inert])')
 await p.locator('iframe').focus();await p.keyboard.press('Escape')
 await p.waitForSelector('dialog[open]',{state:'detached'})
 }
 }catch(e){report('FAIL',engine.name(),String(e).slice(0,600));process.exitCode=1}finally{await b?.close()}
}