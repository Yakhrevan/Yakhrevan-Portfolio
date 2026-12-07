import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const base=process.env.PORTFOLIO_URL || 'http://127.0.0.1:4173/';
const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
await mkdir('browser-evidence',{recursive:true});
const errors=[];
try{
 for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce',deviceScaleFactor:1});
  page.on('pageerror',err=>errors.push(err.message));
  await page.goto(base+'#protocol-lab',{waitUntil:'domcontentloaded'});
  await page.locator('#protocol-lab').scrollIntoViewIfNeeded();
  await page.getByRole('heading',{name:'Embedded protocol laboratory'}).waitFor({timeout:30000});
  const lab=page.locator('#protocol-lab');
  await lab.getByRole('button',{name:'Next step',exact:true}).click();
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
   const usable=await section.locator('canvas').evaluate(c=>c.width>0&&c.height>0);
   assert.ok(usable,'Canvas has no dimensions: '+id);
   const step=section.getByRole('button',{name:/^Step /});await step.click();
   await page.screenshot({path:'browser-evidence/'+id+'-'+width+'.png'});
  }
  await page.close();
 }
 assert.deepEqual(errors,[],'Unhandled browser errors');
 console.log('PASS: protocol switching, QoS, three 3D studios at desktop/mobile; screenshots saved.');
}finally{await browser.close()}
