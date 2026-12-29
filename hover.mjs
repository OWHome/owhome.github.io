import { chromium, firefox } from "playwright"
import assert from "node:assert/strict"
for (const engine of [chromium,firefox]) {
const b = await engine.launch({headless:false})
try {
for (const theme of ["light", "dark", "touch"]) {
const touch = theme==="touch"
const p=await b.newPage({viewport:touch?{width:390,height:844}:{width:1366,height:768},colorScheme:theme==="dark"?"dark":"light",hasTouch:touch})
let demos=[]
await p.route('**/*',r=>r.request().url().startsWith("http://127.0.0.1:4312/")?r.continue():r.abort())
p.on("request",r=>{if(r.url().includes('/preview/'))demos.push(r.url())})
const url='http://127.0.0.1:4312/'
await p.goto(url)
const a=p.getByRole("button",{name:"Попробовать"})
const state=async()=>a.evaluate(el=>[getComputedStyle(el).opacity,getComputedStyle(el.previousElementSibling,"::after").opacity,getComputedStyle(el.previousElementSibling,"::after").filter,el.querySelector("span").getBoundingClientRect().toJSON(),document.querySelectorAll("iframe").length])
await p.waitForTimeout(500)
console.log("RESULT",engine.name(),theme,"start",JSON.stringify(await state()))
assert.equal((await state())[0],"0")
if(!touch) {
const box=await a.boundingBox()
await p.mouse.move(box.x+80,box.y+55)
await p.waitForTimeout(360)
console.log('RESULT media', await a.evaluate(el=>[matchMedia('(hover: hover)').matches,matchMedia('(pointer: fine)').matches,el.matches(':hover'),el.closest('.window').matches(':hover')]))
const s=await state()
console.log("RESULT hover",JSON.stringify(s))
assert.deepEqual(s.slice(0,3),["1","1","blur(5px)"])
assert.equal(s[4],0)
assert.ok(s[3].bottom<=768)
await p.mouse.move(1,1)
await p.waitForTimeout(320)
assert.equal((await state())[0],"0")
await p.getByRole("button",{name:"Развернуть"}).focus()
await p.keyboard.press('Tab')
await p.waitForTimeout(320)
assert.equal((await state())[0],"1")
}
assert.equal(demos.length,0)
if(touch) await a.tap()
else await a.locator('span').click()
await p.frameLocator("iframe").locator("main").waitFor({timeout:6000})
await p.keyboard.press("Escape")
await p.locator("iframe").waitFor({state:"detached",timeout:3000})
assert.equal(demos.filter(x=>x.endsWith("showcase.html")).length,1)
await p.goto(url+"?preview=static")
await a.waitFor({state:'detached',timeout:3000})
console.log("RESULT passed",engine.name(),theme)
await p.close()
}
}finally{await b.close()}
}