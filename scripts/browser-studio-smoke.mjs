import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
const base=process.env.PORTFOLIO_URL || 'http://127.0.0.1:4173/';
const browser=await chromium.launch({headless:true,executablePath:process.env.PORTFOLIO_CHROMIUM_EXECUTABLE,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
await mkdir('browser-evidence',{recursive:true});
const errors=[];
try{
 const startup=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:'no-preference'});
 const requested=[];
 startup.on('pageerror',err=>errors.push(err.message));
 startup.on('request',request=>requested.push(request.url()));
 await startup.goto(base,{waitUntil:'domcontentloaded'});
 await startup.getByRole('button',{name:/Skip intro/}).click();
 await startup.getByRole('dialog',{name:'Portfolio welcome animation'}).waitFor({state:'hidden'});
 assert.equal(requested.filter(url=>/\/models\/robot\.glb(?:\?|$)/.test(url)).length,0,'Default welcome must not request the robot GLB');
 await startup.reload({waitUntil:'domcontentloaded'});
 await startup.getByRole('button',{name:'Show companion',exact:true}).waitFor();
 assert.equal(await startup.getByRole('dialog',{name:'Portfolio welcome animation'}).count(),0,'Intro should not repeat in this tab session');
 await startup.close();
 for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce',deviceScaleFactor:1});
  page.on('pageerror',err=>errors.push(err.message));
  await page.goto(base+'#projects',{waitUntil:'domcontentloaded'});
  await page.getByRole('heading',{name:'Selected Projects',exact:true}).waitFor();
  await page.screenshot({path:'browser-evidence/projects-'+width+'.png'});
  const opener=page.locator('#open-project-pickbot');
  await opener.click();
  await page.getByRole('heading',{level:1}).waitFor();
  assert.equal(await page.evaluate(()=>new URL(location.href).searchParams.get('project')),'pickbot');
  await page.getByRole('navigation',{name:'Project sections'}).getByRole('link',{name:'Overview',exact:true}).click();
  assert.equal(await page.evaluate(()=>location.hash),'#project-overview');
  await page.getByRole('button',{name:'Back to Portfolio',exact:true}).click();
  await opener.waitFor();
  await page.waitForFunction(()=>document.activeElement?.id==='open-project-pickbot');
  await page.getByRole('heading',{name:'Learn by inspecting the system.',exact:true}).scrollIntoViewIfNeeded();
  const directory=page.locator('#engineering');
  assert.equal(await directory.getByRole('link').count(),3);
  await page.screenshot({path:'browser-evidence/engineering-directory-'+width+'.png'});
  if(width===390){
   await page.getByRole('button',{name:'Open menu',exact:true}).click();
   await page.getByRole('navigation',{name:'Mobile navigation'}).getByRole('link',{name:'CAN Lab',exact:true}).waitFor();
   await page.keyboard.press('Escape');
   await page.getByRole('button',{name:'Open menu',exact:true}).waitFor();
  }else{
   await page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:'Engineering',exact:true}).waitFor();
  }
  await page.goto(base+'#protocol-lab',{waitUntil:'domcontentloaded'});
  await page.locator('#protocol-lab').scrollIntoViewIfNeeded();
  const heroImage=page.getByRole('img',{name:'Illustration of a friendly robot reading'});
  await heroImage.scrollIntoViewIfNeeded();
  await heroImage.evaluate(img=>img.decode());
  assert.ok((await heroImage.getAttribute('src')).endsWith('.webp'),'Optimized CI build must use WebP hero image');
  await page.locator('#protocol-lab').scrollIntoViewIfNeeded();
  assert.equal(await page.locator('canvas').count(),0,'Passive browsing must not mount any WebGL canvas');
  // Repeated warm-cache measurements; shared CI scheduling can skew wall-clock frames.
  await page.evaluate(async()=>{await document.fonts.ready;window.scrollTo({top:0,behavior:'instant'});});
  const measure=()=>page.evaluate(async()=>{
   const frames=[],tasks=[];
   let observer;
   if(PerformanceObserver.supportedEntryTypes?.includes('longtask')){
    observer=new PerformanceObserver(list=>tasks.push(...list.getEntries().map(e=>e.duration)));
    observer.observe({type:'longtask',buffered:false});
   }
   window.scrollTo({top:0,behavior:'instant'});
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
   const max=Math.max(0,document.documentElement.scrollHeight-innerHeight);
   const start=performance.now();let previous=start;
   await new Promise(resolve=>{
    function frame(now){
     frames.push(now-previous);previous=now;
     const progress=Math.min(1,(now-start)/1800);
     window.scrollTo({top:max*progress,behavior:'instant'});
     if(progress<1)requestAnimationFrame(frame);else resolve();
    }
    requestAnimationFrame(frame);
   });
   await new Promise(resolve=>setTimeout(resolve,100));
   observer?.disconnect();
   const sorted=frames.slice(1).sort((a,b)=>a-b);
   return {samples:sorted.length,p50FrameMs:sorted[Math.floor(sorted.length*.5)]??null,p95FrameMs:sorted[Math.floor(sorted.length*.95)]??null,framesOver50ms:sorted.filter(x=>x>50).length,longTasks:tasks,canvasCount:document.querySelectorAll('canvas').length};
  });
  const warmup=await measure();
  const runs=[];
  for(let i=0;i<3;i++)runs.push(await measure());
  const metrics={width,warmup,runs};
  assert.ok([warmup,...runs].every(m=>m.canvasCount===0),'Scrolling through closed labs must not mount WebGL');
  await writeFile('browser-evidence/scroll-performance-'+width+'.json',JSON.stringify({environment:'headless Chromium software rendering, reduced motion',...metrics},null,2));
  console.log('SCROLL_METRICS '+JSON.stringify(metrics));
  // Filtering retains the original set of skills without layout-animation work.
  const filters=page.getByRole('group',{name:'Filter engineering skills'});
  const all=filters.getByRole('button',{name:'All',exact:true});
  const other=filters.getByRole('button').nth(1);
  await other.click();assert.equal(await other.getAttribute('aria-pressed'),'true');
  await all.click();assert.equal(await all.getAttribute('aria-pressed'),'true');
  await page.locator('#protocol-lab').scrollIntoViewIfNeeded();
  await page.getByRole('button',{name:'Open Protocol Lab',exact:true}).click();
  await page.getByRole('heading',{name:'Embedded protocol laboratory'}).waitFor({timeout:30000});
  const lab=page.locator('#protocol-lab');
  await lab.getByRole('button',{name:'Next step',exact:true}).click();
  await lab.getByRole('button',{name:'Play trace',exact:true}).click();
  await page.waitForTimeout(350);
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});
  await page.waitForTimeout(100);
  const cursor=lab.getByRole('slider',{name:'Trace cursor',exact:true});
  const pausedValue=await cursor.inputValue();
  await page.waitForTimeout(400);
  assert.equal(await cursor.inputValue(),pausedValue,'Hidden tab must not advance protocol simulation');
  await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));});
  await lab.getByRole('button',{name:'Pause',exact:true}).click();

  for(const kind of ['SPI','I2C','RS485 / Modbus','USB','ROS 2 / DDS']){
   await lab.getByRole('button',{name:kind,exact:true}).click();
   await lab.getByRole('heading',{name:kind+' configuration',exact:true}).waitFor();
  }
  await lab.getByLabel('Publisher reliable',{exact:true}).uncheck();
  await lab.getByText('QoS incompatible — no delivery',{exact:true}).waitFor();
  await page.screenshot({path:'browser-evidence/protocol-'+width+'.png'});
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);
  assert.equal(overflow,false,'Unexpected horizontal overflow at '+width);
  for(const [id,heading] of [['autonomous-diff-robot','Differential drive · articulated engineering lab'],['fleet-monitoring-app','EV fleet · telemetry engineering lab'],['smart-irrigation','Smart irrigation · sensor-to-actuator lab']]){
   await page.goto(base+'?project='+id,{waitUntil:'domcontentloaded'});
   const h=page.getByRole('heading',{name:heading,exact:true});await h.waitFor({timeout:30000});await h.scrollIntoViewIfNeeded();
   const section=page.getByRole('region',{name:heading,exact:true});await section.locator('canvas').waitFor({timeout:30000});
   await page.waitForTimeout(500);
   const canvas=section.locator('canvas');
   await canvas.scrollIntoViewIfNeeded();
   const bounds=await canvas.boundingBox();
   assert.ok(bounds);
   const before=await page.evaluate(()=>scrollY);
   await page.mouse.move(bounds.x+bounds.width/2,bounds.y+bounds.height/2);
   await page.mouse.wheel(0,240);
   await page.waitForFunction(y=>scrollY>y+20,before,{timeout:5000});
   const toggle=section.getByRole('button',{name:'Enable 3D controls',exact:true});
   await toggle.click();
   await page.keyboard.press('Escape');
   await section.getByRole('button',{name:'Enable 3D controls',exact:true}).waitFor();
   await toggle.click();
   await section.getByRole('button',{name:'Release 3D controls',exact:true}).click();
   const usable=await section.locator('canvas').evaluate(c=>c.width>0&&c.height>0);
   assert.ok(usable,'Canvas has no dimensions: '+id);
   const step=section.getByRole('button',{name:/^Step /});await step.click();
   await page.screenshot({path:'browser-evidence/'+id+'-'+width+'.png'});
  }
  for(const id of ['morphobot','morphobot-gcs','navigation-lab','robot-control-center','pickbot']){
   await page.goto(base+'?project='+id,{waitUntil:'domcontentloaded'});
   if(id.startsWith('morphobot')){
    const studio=page.getByRole('region',{name:'Morphobot virtual engineering lab'});await studio.waitFor({timeout:30000});
    await studio.getByRole('button',{name:'Start autonomous demo'}).click();
    await studio.getByRole('button',{name:'Pause mission'}).click();
    await studio.locator('canvas').waitFor({timeout:30000});
    await studio.locator('canvas').scrollIntoViewIfNeeded();
   }else if(id==='navigation-lab'||id==='robot-control-center'){
    const open=page.getByRole('button',{name:'Open live articulated 3D view'});await open.waitFor({timeout:30000});await open.click();
    const live=page.locator('canvas').last();await live.waitFor({timeout:30000});await live.scrollIntoViewIfNeeded();
   }else{
    const studio=page.getByRole('region',{name:'Target. Grasp. Drive. Simulate.',exact:true});
    const launch=studio.getByRole('button',{name:'Launch interactive 3D',exact:true});
    const quality=studio.getByLabel('3D rendering quality',{exact:true});
    const viewer=studio.locator('[data-pickbot-viewer]');
    const canvas=viewer.locator('canvas');
    const messages=[];
    const capture=message=>{if(['warning','error'].includes(message.type()))messages.push(message.text());};
    page.on('console',capture);
    try{
     await launch.click({timeout:30000});
     await canvas.waitFor({state:'visible',timeout:30000});
     await studio.locator('[data-pickbot-viewer][aria-busy="false"]').waitFor({timeout:60000});
     await canvas.scrollIntoViewIfNeeded();
     for(const [mode,dpr] of [['low',.75],['high',1.5],['balanced',1]]){
      await quality.selectOption(mode,{timeout:10000});
      const measured=await page.waitForFunction(({dpr,mode})=>{
       const section=document.getElementById('pickbot-interactive-title')?.closest('section');
       const c=section?.querySelector('[data-pickbot-viewer][aria-busy="false"] canvas');
       const q=section?.querySelector('select[aria-label="3D rendering quality"]');
       if(!c?.isConnected||q?.value!==mode)return false;
       const {clientWidth:w,clientHeight:h,width:bufferWidth,height:bufferHeight}=c;
       if(w<=0||h<=0||bufferWidth<=0||bufferHeight<=0)return false;
       const x=bufferWidth/w,y=bufferHeight/h;
       return Math.abs(x-dpr)<.08&&Math.abs(y-dpr)<.08 ? {x,y,w,h,bufferWidth,bufferHeight} : false;
      },{dpr,mode},{timeout:20000});
      console.log('PICKBOT_FRAMEBUFFER '+JSON.stringify({viewport:width,mode,...await measured.jsonValue()}));
      await measured.dispose();
     }
    }catch(error){
     await page.screenshot({path:'browser-evidence/pickbot-failure-'+width+'.png'}).catch(()=>{});
     await writeFile('browser-evidence/pickbot-failure-'+width+'.json',JSON.stringify({
      viewport:width,error:String(error),console:messages,pageErrors:errors,visibleText:await studio.innerText({timeout:3000}).catch(()=>null),
     },null,2));
     throw error;
    }finally{page.off('console',capture);}
   }
   await page.waitForTimeout(500);
   await page.screenshot({path:'browser-evidence/'+id+'-'+width+'.png'});
  }
  await page.goto(base+'#lab',{waitUntil:'domcontentloaded'});
  await page.getByRole('button',{name:'Open Robot Lab',exact:true}).click();
  await page.locator('#lab canvas').waitFor({timeout:30000});
  await page.locator('#lab').getByLabel('3D rendering quality',{exact:true}).selectOption('low');
  await page.getByRole('button',{name:'Close Robot Lab',exact:true}).click();
  await page.locator('#lab canvas').waitFor({state:'detached'});
  await page.close();
 }
 assert.deepEqual(errors,[],'Unhandled browser errors');
 console.log('PASS: protocol switching, QoS and all eight project pages at desktop/mobile; screenshots saved.');
}finally{await browser.close()}
