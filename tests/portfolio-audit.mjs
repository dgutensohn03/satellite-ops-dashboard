import {chromium} from "playwright";
import assert from "node:assert/strict";
import {mkdir} from "node:fs/promises";
const url="http://127.0.0.1:4173/satellite-ops-dashboard/";
const out=process.env.AUDIT_OUTPUT||"audit-results";
await mkdir(out,{recursive:true});
const browser=await chromium.launch();
try{
 for(const [name,viewport] of [["desktop",{width:1440,height:1000}],["mobile",{width:390,height:844}]]){
  const page=await browser.newPage({viewport,reducedMotion:"reduce"});
  const errors=[];let apiRequests=0;
  page.on("pageerror",e=>errors.push(e.message));
  await page.route("**/*",route=>{
   const u=new URL(route.request().url());
   if(u.pathname.includes("/api/satellites")){apiRequests++;return route.abort()}
   if(u.origin!==new URL(url).origin)return route.abort();
   return route.continue();
  });
  const r=await page.goto(url);assert.ok(r?.ok());
  await page.getByRole("heading",{name:"Satellite Operations Dashboard"}).waitFor();
  await page.getByText(/All orbital coordinates, catalog IDs and timestamps are fictional fixtures/).waitFor();
  await page.getByRole("button",{name:"Load demo orbital estimates"}).click();
  await page.getByText("2 of 3 positions available.",{exact:true}).waitFor();
  assert.equal(await page.locator("[data-orbit-marker]").count(),2);
  await page.getByRole("button",{name:/Demo Relay/}).click();
  await page.getByText("Position unavailable. No coordinates have been substituted.").waitFor();
  await page.getByRole("button",{name:/Demo Meridian/}).click();
  assert.equal(apiRequests,0);
  assert.deepEqual(errors,[]);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await page.screenshot({path:out+"/"+name+"-portfolio.png",animations:"disabled",fullPage:true});
  await page.close();
 }
}finally{await browser.close()}
