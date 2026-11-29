const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
async function fixture(browser,mobile=false){
 const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1100,height:850},hasTouch:mobile,isMobile:mobile});
 const page=await context.newPage();
 await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><style>:root{--surface:white;--ink:#222;--pc:#456;--line-strong:#aaa;--ok:#16724a;--ok-bg:#ecf8f1}body{margin:20px;font:16px Arial}.corder{max-width:650px}</style><main id="econprepView"><div id="fixture"></div></main>');
 await page.addStyleTag({content:fs.readFileSync(path.join(root,'build/c645/_engine.css'),'utf8')});
 await page.addScriptTag({content:`const C645_MODULES=[{id:'test',cards:[{k:'order',items:['First step','Second step','Third step','Fourth step'],why:'Correct'}]}];const pmd=x=>x;const esc=x=>x;function renderPrep(){document.querySelector('#fixture').innerHTML=c645OrderHTML(C645_MODULES[0].cards[0],'test:0',C645.act['test:0']);}`});
 await page.addScriptTag({content:fs.readFileSync(path.join(root,'build/c645/_engine.js'),'utf8')});
 await page.evaluate(()=>{C645.act['test:0']={list:[3,2,1,0],checked:true};renderPrep();});
 return {context,page};
}
async function order(page){return page.locator('.corder li').evaluateAll(rows=>rows.map(r=>Number(r.dataset.i)));}
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
 const {context,page}=await fixture(browser);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 let from=await page.locator('.corder li').first().boundingBox(),to=await page.locator('.corder li').last().boundingBox();
 await page.mouse.move(from.x+100,from.y+35);await page.mouse.down();await page.mouse.move(to.x+100,to.y+to.height-5,{steps:12});
 assert.equal(await page.locator('.cdrop-after').count(),1);
 await page.mouse.up();assert.deepEqual(await order(page),[2,1,0,3]);
 assert.equal(await page.locator('.cghost,.cdrop-after,.cdragging').count(),0);
 assert.equal(await page.evaluate(()=>C645.act['test:0'].checked),false);
 await page.locator('.cgrip').first().focus();await page.keyboard.press('End');assert.deepEqual(await order(page),[1,0,3,2]);
 await page.keyboard.press('Home');assert.deepEqual(await order(page),[2,1,0,3]);
 await page.keyboard.press('ArrowDown');assert.deepEqual(await order(page),[1,2,0,3]);
 assert.match(await page.locator('[role=status]').textContent(),/position 2/);
 await page.evaluate(()=>{C645.act['test:0'].list=[0,1,2,3];renderPrep();renderPrep();});assert.deepEqual(await order(page),[0,1,2,3]);
 await page.waitForTimeout(75); // Let the synthetic post-drop click guard expire.
 await page.locator('[data-c645-check]').click();assert.deepEqual(errors,[]);assert.equal(await page.locator('.corder li.ok').count(),4);
 await page.screenshot({path:'/tmp/mbaassist-order-desktop.png'});
 assert.deepEqual(errors,[]);await context.close();
 const touch=await fixture(browser,true),p=touch.page;
 const a=await p.locator('.corder li').last().boundingBox(),b=await p.locator('.corder li').first().boundingBox();
 const cdp=await touch.context.newCDPSession(p);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a.x+85,y:a.y+30}]});
 for(let i=1;i<=12;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:b.x+85,y:a.y+30+(b.y+5-a.y-30)*i/12}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 assert.deepEqual(await order(p),[0,3,2,1]);
 const first=await p.locator('.cgrip').first().boundingBox();assert(first.width>=44&&first.height>=44);
 await p.screenshot({path:'/tmp/mbaassist-order-mobile.png'});
 // Cancellation must leave the saved order intact and remove all drag decoration.
 await p.locator('.cgrip').first().dispatchEvent('pointerdown',{pointerId:99,isPrimary:true,button:0,clientX:50,clientY:90});
 await p.locator('.cgrip').first().dispatchEvent('pointermove',{pointerId:99,clientX:65,clientY:110});
 await p.locator('.cgrip').first().dispatchEvent('pointercancel',{pointerId:99});
 assert.deepEqual(await order(p),[0,3,2,1]);assert.equal(await p.locator('.cghost,.cdragging,.cdrop-before,.cdrop-after').count(),0);
 await touch.context.close();console.log('Desktop and touch dragging, keyboard movement, grading, rerender stability and cancellation passed.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
