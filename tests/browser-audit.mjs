import {chromium,webkit} from "playwright";
import assert from "node:assert/strict";
import {mkdir,writeFile} from "node:fs/promises";
const out=process.env.AUDIT_OUTPUT||"audit-results";
const base=process.env.AUDIT_URL||"http://127.0.0.1:8080/";
await mkdir(out,{recursive:true});
const record=(name,noradId,latitude,longitude)=>({name,noradId,status:"online",position:{latitude,longitude,altitude:410,velocity:7.66},calculatedAt:"2026-12-02T12:00:00Z",elementEpoch:"2026-12-01T12:00:00Z"});
const fleet=[record("Fixture Alpha",101,23,-40),record("Fixture Beta",102,-15,80),{name:"Fixture Unavailable",noradId:103,status:"unavailable",position:null,calculatedAt:null,elementEpoch:null}];
const results=[];
for(const [engine,name,viewport] of [[chromium,"desktop",{width:1440,height:1000}],[chromium,"tablet",{width:820,height:1180}],[webkit,"mobile",{width:390,height:844}]]){
 const browser=await engine.launch();const context=await browser.newContext({viewport,reducedMotion:"reduce"});const page=await context.newPage();
 const errors=[];let mode="ok",requests=0;
 page.on("pageerror",e=>errors.push(e.message));
 await context.route("**/*",async route=>{
  const url=new URL(route.request().url());
  if(url.origin!==new URL(base).origin)return route.abort();
  if(url.pathname!=="/api/satellites")return route.continue();
  requests++;
  const body=mode==="empty"?[]:mode==="invalid"?[{...fleet[0],position:{...fleet[0].position,latitude:999}}]:mode==="error"?{error:"Fixture outage"}:fleet;
  return route.fulfill({status:mode==="error"?503:200,contentType:"application/json",body:JSON.stringify(body)});
 });
 const capture=async(label)=>{
  await page.screenshot({path:out+"/"+name+"-"+label+".png",animations:"disabled"});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+" "+label+" horizontal overflow");
 };
 const panel=page.getByRole("region",{name:"Orbital position estimates"});
 const details=panel.getByRole("article",{name:"Selected satellite details"});
 const fetchButton=panel.getByRole("button",{name:"Fetch orbital estimates"});
 try{
  const response=await page.goto(base);assert.ok(response?.ok());
  await page.getByRole("heading",{name:"Satellite Operations Dashboard"}).waitFor();
  await page.getByRole("heading",{name:"Simulated fleet telemetry"}).waitFor();
  await page.getByText("Explorer-01",{exact:true}).waitFor();
  assert.equal(requests,0,"No automatic live upstream fetch on page load");
  await capture("initial");
  await fetchButton.click();
  await panel.getByText("2 of 3 positions available.",{exact:true}).waitFor();
  assert.equal(await panel.locator("[data-orbit-marker]").count(),2);
  await details.getByRole("heading",{name:"Fixture Alpha"}).waitFor();
  const beta=panel.getByRole("button",{name:/Fixture Beta/});
  await beta.focus();await page.keyboard.press("Enter");
  await details.getByRole("heading",{name:"Fixture Beta"}).waitFor();
  assert.equal(await beta.getAttribute("aria-pressed"),"true");
  await details.getByText("7.66 km/s",{exact:true}).waitFor();
  await capture("selected");
  await panel.locator('[data-orbit-marker="101"]').click();
  await details.getByRole("heading",{name:"Fixture Alpha"}).waitFor();
  await panel.getByRole("button",{name:/Fixture Unavailable/}).click();
  await details.getByText("Position unavailable. No coordinates have been substituted.").waitFor();
  await capture("unavailable");
  for(const failure of ["error","invalid"]){
   mode=failure;await fetchButton.click();
   await panel.getByText(/Orbital API unavailable/).waitFor();
   assert.equal(await panel.locator("[data-orbit-marker]").count(),0);
   assert.equal(await details.count(),0);
  }
  await capture("error");
  mode="empty";await fetchButton.click();
  await panel.getByRole("status").getByText("No configured satellites returned.").waitFor();
  assert.equal(await details.count(),0);
  mode="ok";await fetchButton.click();
  await panel.getByText("2 of 3 positions available.",{exact:true}).waitFor();
  assert.equal(requests,5);
  await page.getByRole("navigation",{name:"Dashboard sections"}).getByRole("link",{name:"Simulated telemetry"}).click();
  assert.equal(new URL(page.url()).hash,"#telemetry");
  assert.deepEqual(errors,[],name+" uncaught browser errors");
  await capture("recovery");
  results.push({name,status:"passed",requests});console.log(name+" passed");
 }catch(e){results.push({name,status:"failed",error:String(e),pageErrors:errors});await page.screenshot({path:out+"/"+name+"-failure.png"}).catch(()=>{});console.error(name,e,errors)}
 finally{await browser.close()}
}
await writeFile(out+"/results.json",JSON.stringify(results,null,2));
assert.ok(results.every(r=>r.status==="passed"),"One or more browser profiles failed");
