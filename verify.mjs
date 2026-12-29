import {chromium} from 'playwright'
import {ESLint} from 'eslint'
import ts from '@typescript-eslint/parser'
import vue from 'eslint-plugin-vue'
import assert from 'node:assert/strict'
const log=(...args)=>console.log('RESULT',JSON.stringify(args))
const eslint=new ESLint({overrideConfigFile:true,overrideConfig:[...vue.configs['flat/essential'],{files:['**/*.vue'],languageOptions:{parserOptions:{parser:ts}}},{files:['app/pages/index.vue'],rules:{'vue/multi-word-component-names':'off'}},{files:['**/*.ts'],languageOptions:{parser:ts}},{rules:{'no-debugger':'error','no-unreachable':'error','no-dupe-keys':'error','no-constant-condition':'error','no-empty':'error'}}]})
const findings=await eslint.lintFiles(['app/components/{NetworkPreview,NetworkStory,SignalWaves,CookieSettings,FeatureGrid}.vue','app/pages/index.vue','app/composables/useLandingMotion.ts','nuxt.config.ts'])
log('eslint',findings.map(x=>[x.filePath.split('/').pop(),x.errorCount,x.warningCount,x.messages.map(m=>m.message)]))
const b=await chromium.launch({headless:false,ignoreDefaultArgs:['--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding','--disable-background-timer-throttling']})
const c=await b.newContext({viewport:{width:1440,height:900},deviceScaleFactor:2})
const local='http://127.0.0.1:4312/'
const url='https://owhome.github.io/'
const wait=ms=>new Promise(r=>setTimeout(r,ms))
let req=[]
await c.route('**/*',async r=>{
 const u=r.request().url()
 if(u.startsWith(url)){
 req.push(u.slice(url.length))
 return r.fulfill({response:await c.request.get(local+u.slice(url.length))})
 }
 if(u.startsWith('https://mc.yandex.ru/metrika/tag.js?'))return r.fulfill({contentType:'application/javascript',body:'window.events=[];window.Ya={Metrika2:class{constructor(o){events.push([o.id,o.webvisor])}hit(u){events.push(u)}reachGoal(k,p){events.push([k,p[k]])}destruct(){events.push("destruct")}}}'})
 return r.abort()
})
const pages=[],sessions=[]
const snap=p=>p.evaluate(()=>[document.visibilityState,document.getAnimations().filter(a=>a.playState==='running').length,document.querySelectorAll('iframe').length,window.events])
try{
for(let i=0;i<3;i++){
 const p=await c.newPage()
 pages.push(p)
 p.setDefaultTimeout(6000)
 p.on('pageerror',e=>log('pageerror',e.message))
 const cd=await c.newCDPSession(p)
 sessions.push(cd)
 await cd.send('Emulation.setFocusEmulationEnabled',{enabled:false})
 await cd.send('Performance.enable')
 await p.goto(url)
 await wait(1600)
}
const all=()=>Promise.all(pages.map(snap))
log('3tabs',await all())
const metrics=()=>Promise.all(sessions.map(async cd=>(await cd.send('Performance.getMetrics')).metrics.find(m=>m.name==='TaskDuration').value))
const start=await metrics()
await wait(8000)
log('8s task ms',(await metrics()).map((n,i)=>1000*(n-start[i])),await all())
const p=pages[0]
await p.bringToFront();await wait(900);log('reactivated',await all())
for(let t of pages.slice(1))await t.close()
await p.getByText('Хорошо',{exact:true}).click()
await p.locator('header button[aria-label="Тёмная тема"]').click()
await wait(500)
log('assets',req.filter(x=>x.startsWith('preview/')||x.includes('webp')))
assert(!req.some(x=>x.startsWith('preview/')))
assert.equal(await p.locator('iframe').count(),0)
const expand=p.locator('#overview > div button')
for(let i=0;i<10;i++){
 await expand.click()
 await p.waitForSelector('iframe:not([inert])')
 const f=p.frames()[1]
 assert(await f.locator('html').evaluate(el=>el.classList.contains('dark')))
 if(i===0)log('open',await snap(p))
 if(i%3===0)await p.locator('dialog button').click()
 if(i%3===1){await p.locator('iframe').focus();await p.keyboard.press('Escape')}
 if(i%3===2)await p.mouse.click(2,2)
 await p.waitForSelector('iframe',{state:'detached'})
 assert(f.isDetached())
}
await wait(800);log('10 cycles',await snap(p),req.filter(s=>s.includes('showcase.html')).length)
await p.setViewportSize({width:390,height:844})
await expand.click()
await p.waitForSelector('iframe:not([inert])')
await p.locator('dialog button').click()
await p.setViewportSize({width:1440,height:900})
await p.locator('#faq summary').first().click()
await wait(400)
const fakeClick=async selector=>p.locator(selector).first().evaluate(el=>{el.addEventListener('click',e=>e.preventDefault(),{once:true});el.click()})
await fakeClick('.intro a.primary')
await fakeClick('.intro a[href^="https://github"]' + ':not(.primary)')
for(const path of ['/guide','/compatibility','/modules']){
 await p.locator('header a[href="'+path+'"]').click()
 await p.waitForURL('**'+path+'*')
 await wait(600)
}
await fakeClick('main a[aria-label*=".owh"]')
const events=await p.evaluate(()=>window.events.filter(e=>Array.isArray(e)&&typeof e[0]==='string'))
log('goals',events)
assert.equal(events.filter(e=>e[0]==='demo_expand'&&e[1].layout==='desktop').length,10)
assert.equal(events.filter(e=>e[0]==='demo_expand'&&e[1].layout==='compact').length,1)
assert.equal(new Set(events.map(e=>e[0])).size,8)
await p.locator('header a[href="/features"]').click()
await wait(1500);log('spa',await snap(p))
await p.locator('footer button').click()
log('analytics off',await snap(p))
await p.goto(url+'?preview=static');await wait(1500)
log('static',await snap(p),await expand.count())
assert.equal(await expand.count(),0)
assert.equal(findings.reduce((n,f)=>n+f.errorCount,0),0)
}finally{await b.close()}