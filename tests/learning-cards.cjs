const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const modules=fs.readdirSync(path.join(root,'build/c645')).filter(f=>/^w.*\.js$/.test(f)).map(f=>fs.readFileSync(path.join(root,'build/c645',f),'utf8')).join('\n');
const data=vm.runInNewContext('const C645_MODULES=[];'+modules+';C645_MODULES');
const calc=data.flatMap(m=>m.cards.filter(c=>c.k==='calc'));
assert.equal(calc.length,31);assert(calc.every(c=>typeof c.context==='string'&&c.context.length>60));
(async()=>{const browser=await chromium.launch({headless:true});try{
 for(const width of [390,1280]){
  const context=await browser.newContext({viewport:{width,height:900}}),page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><main id="econprepView" class="wrap prep"><div id="fixture"></div></main>');
  for(const style of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g))await page.addStyleTag({content:style[1]});
  await page.addScriptTag({content:`const C645_MODULES=[];const pmd=x=>x;const esc=x=>x;const EX={n:(n)=>String(n)};function renderPrep(){document.querySelector('#fixture').innerHTML=c645ModView('w1l2');}`+modules});
  await page.addScriptTag({content:fs.readFileSync(path.join(root,'build/c645/_engine.js'),'utf8')});
  await page.evaluate(()=>{C645.mods.w1l2={pos:0};renderPrep();});
  assert(await page.locator('[data-c645-nav="-1"]').isDisabled());
  await page.locator('[data-c645-nav="1"]').click();
  assert(!(await page.locator('[data-c645-nav="-1"]').isDisabled()));
  await page.locator('[data-c645-nav="-1"]').click();assert.equal(await page.evaluate(()=>CPLAY.pos),0);
  await page.evaluate(()=>{const pos=c645Mod('w1l2').cards.findIndex(c=>c.k==='calc');CPLAY={id:'w1l2',pos};renderPrep();});
  const back=await page.locator('[data-c645-nav="-1"]').boundingBox(),next=await page.locator('[data-c645-nav="1"]').boundingBox();
  assert(back.height>=52&&next.height>=52);assert(Math.abs(back.width-next.width)<2);
  assert.match(await page.locator('[data-c645-nav="-1"]').textContent(),/Back/);
  assert.equal(await page.locator('.ccalc-context').count(),1);
  assert.equal(await page.locator('.csteps').count(),0,'Working must remain hidden');
  assert(await page.locator('.ccalc-context').evaluate(el=>el.getBoundingClientRect().bottom<=document.querySelector('.pq-q').getBoundingClientRect().top));
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.locator('[data-c645-nav="1"]').scrollIntoViewIfNeeded();
  await page.screenshot({path:`/tmp/mbaassist-learning-${width}.png`,fullPage:true});
  await page.locator('.ccalc input').fill('30');await page.locator('.ccalc button').click();
  assert.equal(await page.locator('.csteps').count(),1);assert.match(await page.locator('.pverdict').textContent(),/Correct/);
  assert.deepEqual(errors,[]);await context.close();
 }
 console.log('31 calculation contexts, Back/Next size and behavior, mobile fit and hidden working passed.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
