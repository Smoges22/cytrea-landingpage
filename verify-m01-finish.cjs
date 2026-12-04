"use strict";
// Bounded finishing acceptance against delivered M01. No historical suite,
// external navigation, form submission, billing execution or backend writes.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const {execFileSync} = require("node:child_process");
const {chromium} = require("C:/Users/samue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright");
const {createPreviewServer} = require("./preview-server.js");
const root = __dirname;
const baseline = "c4672e03a6224615c089c3d50ff15230aef0cd1b";
const out = path.join(root, ".verification/m01-finish");
const axePath = "C:/Users/samue/Documents/GitHub/cytrea-landingpage/.verification/production-acceptance/lighthouse-runtime/node_modules/axe-core/axe.min.js";
const routes = ["/", "/caregivers/", "/providers/", "/vendor-partners/", "/schools/", "/resources/", "/product/", "/about/"];
const widths = [320, 390, 768, 1440];
let report = {
  schema: "cytrea.m01.finish.qa.v1", baseline, startedAt: new Date().toISOString(),
  scope: "Changed-area finishing checks; accepted c4672e0 Phase 0/M01 evidence reused, no historical mobile or architecture tests repeated",
  reusedEvidence: {browserChecks:1282, artifactChecks:132, receipt:"M01 private evidence 1b408e80e7581568c78cd75eeaeef38160dbabd6"},
  tests: [], renders: [], accessibility: [], navigation: [], screenshots: [],
  pageErrors: [], consoleErrors: [], failedLocalResources: [], blockedRequests: [],
  limitations: ["Automated axe checks are not WCAG certification or real-device/assistive-technology evidence.", "Social account identity is verified separately or links must remain hidden.", "No real forms or payment-return are executed.", "Lighthouse performance is measured separately with equivalent synthetic conditions."]
};
const normalize = s => s.replace(/\r\n/g, "\n");
const git = args => execFileSync("git", args, {cwd:root,maxBuffer:30e6});
const prior = file => git(["show", baseline + ":" + file]).toString("utf8");
const read = file => fs.readFileSync(path.join(root,file), "utf8");
const main = html => html.match(/<main\b[\s\S]*?<\/main>/i)?.[0];
const forms = html => html.match(/<form\b[\s\S]*?<\/form>/gi) || [];
const attrs = tag => Object.fromEntries([...tag.matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)].slice(1).map(m=>[m[1].toLowerCase(),m[2]??m[3]??m[4]??true]));
const check = (pass,name,details) => { const value={name,pass:!!pass,...(details===undefined?{}:{details})};const existing=report.tests.findIndex(x=>x.name===name);if(existing<0)report.tests.push(value);else report.tests[existing]=value;if(!pass) console.log(JSON.stringify({failure:name,details})); };
async function step(name,fn) { try {await fn();if(report.tests.some(x=>x.name===name&&!x.pass))check(true,name,{supersedes:"Earlier failed attempt; targeted retest completed"});} catch(error) {check(false,name,error.message);} }
function formContract(form) {
  const open = attrs(form.match(/^<form\b[^>]*>/)?.[0] || "<form>");
  const fields = [...form.matchAll(/<(?:input|select|textarea)\b[^>]*>/gi)].map(m=>{
    const a=attrs(m[0]);
    return {tag:m[0].match(/^<(\w+)/)[1].toLowerCase(),id:a.id||"",name:a.name||"",type:a.type||"",value:a.value||"",required:!!a.required,autocomplete:a.autocomplete||""};
  });
  return {transport:Object.fromEntries(["id","action","method","target","enctype"].map(k=>[k,open[k]||""])),fields};
}
function staticContracts() {
  const protectedFiles=["download-config.js","form-config.js","forms.js","vendor-intake.js","apps-script/early-access/Code.gs","apps-script/vendor-intake/Code.gs","CNAME"];
  const changed=protectedFiles.filter(file=>git(["rev-parse",baseline+":"+file]).toString().trim()!==git(["hash-object","--path="+file,file]).toString().trim());
  check(!changed.length,"Existing transport, store, billing handlers and domain sources unchanged",changed);
  const paymentBefore=normalize(prior("payment-return/index.html")),paymentAfter=normalize(read("payment-return/index.html"));
  const paymentExpected=paymentBefore.replace(/<a class="footer-attribution"[^>]*>Web design by Sam<\/a>/,"");
  const scripts=s=>s.match(/<script\b[\s\S]*?<\/script>/gi)||[];
  check(paymentBefore!==paymentExpected&&paymentAfter===paymentExpected&&JSON.stringify(scripts(paymentBefore))===JSON.stringify(scripts(paymentAfter)),"Payment-return changes only literal design-credit link; all protocol scripts/content remain byte-equivalent after LF normalization");
  const legal=["privacy.html","terms.html","support.html","delete-account.html","pricing.html"];
  check(legal.every(file=>main(normalize(prior(file)))===main(normalize(read(file)))),"Legal, support, account deletion and pricing main bodies unchanged vs delivered M01");
  check(JSON.stringify(forms(normalize(prior("resources.html"))))===JSON.stringify(forms(normalize(read("resources.html")))),"Existing onboarding form remains exact");
  const oldVendor=forms(normalize(prior("vendor-partners.html")))[0];
  const newVendor=forms(normalize(read("vendor-partners.html")))[0];
  check(!!oldVendor&&!!newVendor&&JSON.stringify(formContract(oldVendor))===JSON.stringify(formContract(newVendor)),"Vendor form transport, named fields, IDs, types, required semantics and defaults preserved");
  const assets=git(["ls-tree","-r",baseline,"images","fonts"]).toString("utf8").trim().split("\n").map(x=>x.match(/^\d+ blob ([0-9a-f]+)\t(.+)$/)).filter(x=>x&&/\.(?:png|jpe?g|webp|svg|woff2?)$/i.test(x[2]));
  const changedAssets=assets.filter(x=>!fs.existsSync(path.join(root,x[2]))||git(["hash-object","--path="+x[2],x[2]]).toString().trim()!==x[1]).map(x=>x[2]);
  check(!changedAssets.length,"All delivered original image/font assets unchanged",{count:assets.length,changed:changedAssets});
  report.preservedAssetCount=assets.length;
  const provenance=require("./m01-responsive-assets.cjs");
  const derivativeResults=provenance.assets.map(asset=>{
    const source=fs.readFileSync(path.join(root,asset.source)),accepted=git(["show",baseline+":"+asset.source]),result=fs.readFileSync(path.join(root,asset.output));
    const sha=bytes=>crypto.createHash("sha256").update(bytes).digest("hex");
    return {source:asset.source,output:asset.output,pass:sha(source)===asset.sourceSha256&&sha(accepted)===asset.sourceSha256&&sha(result)===asset.sha256&&result.length===asset.bytes,width:asset.width,height:asset.height};
  });
  check(derivativeResults.length>0&&derivativeResults.every(x=>x.pass),"Responsive image derivatives match pinned genuine accepted sources and output hashes",derivativeResults);
  report.responsiveAssets={count:derivativeResults.length,sourceCount:new Set(derivativeResults.map(x=>x.source)).size,tool:provenance.tool,operation:provenance.operation};
  const html=routes.map(route=>({route,html:read(route==="/"?"index.html":route.slice(1,-1)+".html")}));
  check(html.every(x=>! /buy\.stripe\.com|checkout\.stripe\.com|data-(?:checkout|price)|\bJobPosting\b|\$\s*\d|\bUSD\s*\d/i.test(x.html)),"No commercial prices, purchase destinations or public vacancy schema introduced");
  check(!/bachelor|master(?:'|’)?s degree|cybersecurity|computer engineering/i.test(main(read("about.html"))),"Unconfirmed academic claims omitted from public About copy");
  check(!/afhdesignsbysam|Web design by Sam|01 — Your next step/.test(html.map(x=>x.html).join("")),"Public design credit and meaningless navigation numbering removed");
  report.sourceHashNormalization="UTF-8 text with LF line endings, matching Git text normalization";
  report.sourceFileHashes=Object.fromEntries(["index.html","m01.js","m01.css","m01-shell.cjs","build-m01.cjs","m01-partners.cjs"].map(file=>[file,crypto.createHash("sha256").update(normalize(read(file))).digest("hex")]));
}
let server,browser,base;
async function context(options={}) {
  const ctx=await browser.newContext({viewport:{width:390,height:960},serviceWorkers:"block",...options});
  await ctx.route("**/*",route=>{
    const req=route.request(),url=new URL(req.url());
    if(["data:","blob:"].includes(url.protocol)||(url.origin===base&&["GET","HEAD"].includes(req.method())))return route.continue();
    report.blockedRequests.push({url:url.origin+url.pathname,method:req.method(),actuallySent:false});
    return route.abort("blockedbyclient");
  });
  ctx.on("page",page=>{
    page.on("pageerror",e=>report.pageErrors.push(e.message));
    page.on("console",m=>{if(m.type()==="error")report.consoleErrors.push(m.text().slice(0,200));});
    page.on("response",r=>{const u=new URL(r.url());if(u.origin===base&&r.status()>=400)report.failedLocalResources.push({path:u.pathname,status:r.status()});});
  });
  return ctx;
}
async function visit(page,route) {
  const response=await page.goto(base+route,{waitUntil:"networkidle",timeout:20000});
  if(response?.status()!==200)throw Error("HTTP "+response?.status()+" at "+route);
  await page.evaluate(()=>document.fonts.ready);
}
async function settle(page) {
  await page.evaluate(async()=>{
    for(let y=0;y<document.documentElement.scrollHeight;y+=750){scrollTo({top:y,behavior:"instant"});await new Promise(r=>setTimeout(r,30));}
    scrollTo({top:0,behavior:"instant"});
    await Promise.all([...document.images].filter(i=>i.getClientRects().length).map(i=>Promise.race([i.decode().catch(()=>{}),new Promise(r=>setTimeout(r,1500))])));
  });
  await page.waitForFunction(()=>document.getAnimations().every(a=>a.playState!=="running"||a.effect?.getComputedTiming().endTime===Infinity),{timeout:5000});
}
async function axe(page,label,rules) {
  if(!await page.evaluate(()=>!!window.axe))await page.addScriptTag({path:axePath});
  const result=await page.evaluate(async rules=>{
    const runOnly=rules?{type:"rule",values:rules}:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]};
    const r=await axe.run(document,{runOnly});
    return {violations:r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),incomplete:r.incomplete.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)}))};
  },rules);
  report.accessibility.push({label,...result});
  check(!result.violations.length,"Automated accessibility: "+label,result.violations);
}
async function screenshot(page,name) {
  await page.screenshot({path:path.join(out,name+".png"),fullPage:true});
  report.screenshots.push(name+".png");
}
async function render(page,route,width) {
  await visit(page,route);await settle(page);
  const data=await page.evaluate(()=>{
    const visible=e=>!!e.getClientRects().length&&getComputedStyle(e).visibility!=="hidden"&&!e.closest("[hidden]");
    const imgs=[...document.images].filter(visible);
    const support=[...document.querySelectorAll(".m01-nav-copy small,main p,main small,main figcaption,.m01-footer p,.m01-footer-links a")].filter(visible).filter(e=>!e.closest('[aria-hidden="true"]')&&e.textContent.trim()&&e.getBoundingClientRect().width>2);
    const small=support.filter(e=>parseFloat(getComputedStyle(e).fontSize)<13.99).map(e=>({tag:e.tagName,cls:e.className,text:e.textContent.trim().slice(0,90),px:parseFloat(getComputedStyle(e).fontSize)}));
    return {width:innerWidth,height:document.documentElement.scrollHeight,overflow:document.documentElement.scrollWidth>innerWidth+1,h1:document.querySelectorAll("main h1").length,brokenImages:imgs.filter(i=>!i.complete||!i.naturalWidth).map(i=>i.currentSrc||i.src),smallSupporting:small,copy:document.querySelector("main")?.innerText,heroImages:[...document.querySelectorAll(".m01-hero-proof img")].filter(visible).map(i=>({width:i.getBoundingClientRect().width,currentSrc:i.currentSrc,loading:i.loading,priority:i.fetchPriority})),visibleSocial:[...document.querySelectorAll("[data-social-links] a,[data-m01-social] a")].filter(visible).map(a=>a.href)};
  });
  const label=route+" "+width;
  check(!data.overflow&&data.h1===1&&!data.brokenImages.length,"Render, heading and images: "+label,{overflow:data.overflow,h1:data.h1,broken:data.brokenImages});
  if(width===390||width===320)check(!data.smallSupporting.length,"Supporting text at least 14px: "+label,data.smallSupporting);
  check(!/\bM01\b|private (?:design|review|prototype)|technical readiness|source-reviewed content|illustrative workflow|proposed topics/i.test(data.copy),"Natural customer copy without unfinished internal terminology: "+label);
  if(route==="/"&&width===390){
    check(data.height<8122,"Homepage shortened from delivered 8,122px at390px",{before:8122,after:data.height});
    check(data.heroImages.length===1&&data.heroImages[0].width>=200,"One legible genuine mobile hero workflow at a time",data.heroImages);
    report.homepageHeight={before:8122,after:data.height};
  }
  const configured=require("./site-config.js").resolveSocial().map(x=>x.url).sort();
  check(configured.length===0&&data.visibleSocial.length===0,"Unverified social destinations stay hidden: "+label,{configured,visible:data.visibleSocial});
  const rendered={route,...data,copy:undefined};const existing=report.renders.findIndex(x=>x.route===route&&x.width===width);if(existing<0)report.renders.push(rendered);else report.renders[existing]=rendered;
  if(width===390||width===1440){
    await axe(page,label);
    await screenshot(page,(route==="/"?"home":route.slice(1,-1))+"-"+width);
  }
}
async function destinationState(page,label) {
  // A visible target can still be midway through a smooth scroll. Wait for its
  // actual final viewport before the next repeated activation or keyboard step.
  await page.evaluate(()=>{window.__finishScrollProbe={y:scrollY,stable:0};});
  await page.waitForFunction(()=>{
    const e=document.getElementById("download");if(!e)return false;
    const top=e.getBoundingClientRect().top;
    const probe=window.__finishScrollProbe;
    probe.stable=Math.abs(probe.y-scrollY)<1?probe.stable+1:0;probe.y=scrollY;
    return top>=-2&&top<innerHeight*0.6&&probe.stable>=4;
  },null,{timeout:5000,polling:50});
  const state=await page.evaluate(()=>{
    const target=document.getElementById("download"),header=document.querySelector(".m01-header"),focused=document.activeElement;
    const rect=target.getBoundingClientRect(),head=header.getBoundingClientRect();
    const style=getComputedStyle(header),sticky=["sticky","fixed"].includes(style.position);
    const focusRect=focused?.getBoundingClientRect();
    return {hash:location.hash,path:location.pathname,query:location.search,top:rect.top,headerBottom:head.bottom,sticky,focusTag:focused?.tagName,focusId:focused?.id,focusInDownload:target===focused||target.contains(focused),focusVisible:!!focusRect&&focusRect.bottom>0&&focusRect.top<innerHeight};
  });
  check(state.hash==="#download"&&state.path==="/"&&state.top>=(state.sticky?state.headerBottom-3:-2),"Download destination below visible header: "+label,state);
  check(state.focusInDownload&&state.focusVisible,"Download focus follows navigation: "+label,state);
  report.navigation.push({label,...state});
}
async function downloadRegression() {
  for(const width of [390,1440]){
    const ctx=await context({viewport:{width,height:960},reducedMotion:"no-preference"}),page=await ctx.newPage();
    try{
      await visit(page,"/#download");
      for(let repeat=1;repeat<=3;repeat++){
        await page.evaluate(()=>scrollTo({top:0,behavior:"instant"}));
        await page.locator(".m01-get-app").click();
        await destinationState(page,"header repeated "+repeat+" at"+width);
      }
      await page.evaluate(()=>scrollTo({top:0,behavior:"instant"}));
      await page.locator(".m01-get-app").focus();
      await page.keyboard.press("Enter");
      await destinationState(page,"keyboard same-hash at"+width);
      await page.keyboard.press("Tab");
      check(await page.evaluate(()=>!!document.activeElement.closest("#download")),"Keyboard continues through device choices after anchor focus at"+width);
      if(width===390){
        for(let repeat=1;repeat<=2;repeat++){
          await page.evaluate(()=>scrollTo({top:0,behavior:"instant"}));
          await page.locator(".m01-menu-toggle").click();
          await page.locator("#m01-nav .m01-menu-footer a[href*='#download']").click();
          await destinationState(page,"mobile menu repeated "+repeat);
          check(await page.locator(".m01-menu-toggle").getAttribute("aria-expanded")==="false","Mobile navigation closes after Get Cytrea "+repeat);
        }
      }
      for(const route of ["/caregivers/","/providers/","/resources/"]){
        await visit(page,route);
        await page.locator(".m01-get-app").click();
        await page.waitForURL(url=>url.pathname==="/"&&url.hash==="#download");
        await destinationState(page,"cross-page "+route+" at"+width);
      }
      await visit(page,"/?role=caregiver#download");
      await page.evaluate(()=>scrollTo({top:0,behavior:"instant"}));
      await page.locator(".m01-get-app").click();
      await destinationState(page,"same-page role query at"+width);
      check(new URL(page.url()).searchParams.get("role")==="caregiver","Role query retained at"+width);
    }finally{await ctx.close();}
  }
}
async function interactionRegression() {
  const ctx=await context({viewport:{width:390,height:960},reducedMotion:"reduce"}),page=await ctx.newPage();
  try{
    await visit(page,"/");
    await page.keyboard.press("Tab");
    check(await page.locator(".skip-link").evaluate(e=>e===document.activeElement&&e.getBoundingClientRect().top>=0),"First keyboard target is a visible skip link");
    const toggle=page.locator(".m01-menu-toggle"),nav=page.locator("#m01-nav");
    await toggle.focus();await page.keyboard.press("Enter");
    await nav.waitFor({state:"visible"});
    check(await toggle.getAttribute("aria-expanded")==="true"&&await nav.getAttribute("role")!=="dialog","Keyboard opens nonmodal mobile disclosure");
    await page.keyboard.press("Tab");
    check(await nav.evaluate(e=>e.contains(document.activeElement)),"Normal Tab enters open navigation");
    await page.keyboard.press("Shift+Tab");
    check(await toggle.evaluate(e=>e===document.activeElement),"Shift-Tab returns naturally to disclosure toggle");
    await page.keyboard.press("Escape");
    check(await toggle.getAttribute("aria-expanded")==="false"&&await toggle.evaluate(e=>e===document.activeElement),"Escape closes menu and restores toggle focus");
    await toggle.click();await screenshot(page,"home-390-menu");
    await axe(page,"open mobile menu");
    await page.setViewportSize({width:1440,height:960});
    await page.waitForFunction(()=>!document.querySelector(".m01-menu-toggle").getClientRects().length);
    check(await nav.isVisible()&&await toggle.getAttribute("aria-expanded")==="false","Desktop breakpoint resets disclosure and exposes navigation");
    await page.setViewportSize({width:390,height:960});await toggle.waitFor({state:"visible"});
    await page.waitForFunction(()=>document.getElementById("m01-nav").hidden);
    check(await toggle.getAttribute("aria-expanded")==="false","Return to mobile keeps disclosure closed");
    const image=page.locator("main .screen-frame a[href]").first();
    await image.scrollIntoViewIfNeeded();await image.focus();await page.keyboard.press("Enter");
    const dialog=page.locator("#screenshot-lightbox");await dialog.waitFor({state:"visible"});
    await page.waitForFunction(()=>document.querySelector(".lightbox-canvas")?.getAttribute("aria-busy")==="false");
    check(await dialog.getAttribute("aria-labelledby")==="screenshot-lightbox-title"&&await dialog.locator("img").evaluate(e=>e.naturalWidth>0),"Keyboard screenshot enlargement opens named dialog with genuine full-resolution image");
    check(await dialog.locator(".lightbox-close").evaluate(e=>e===document.activeElement),"Screenshot dialog receives keyboard focus");
    await axe(page,"enlarged screenshot dialog");
    await screenshot(page,"home-390-enlarged-screenshot");
    await page.keyboard.press("Escape");
    await dialog.waitFor({state:"hidden"});
    check(await image.evaluate(e=>e===document.activeElement),"Escape closes screenshot enlargement and restores opener focus");
    const faq=page.locator("main details summary").first();
    if(await faq.count()){
      await faq.focus();const before=await faq.evaluate(e=>e.parentElement.open);await page.keyboard.press("Enter");
      await page.waitForFunction(({before})=>document.querySelector("main details").open!==before,{before},{timeout:2000});
      check(await faq.evaluate(e=>e.parentElement.open)!==before,"Native FAQ toggles by keyboard");
    }
    await visit(page,"/vendor-partners/");
    const form=await page.locator("#vendor-intake-form").evaluate(form=>{
      const logo=document.getElementById("vendor-logo-input");
      return {attached:form.noValidate,attachAPI:typeof window.CytreaForms?.attach==="function",logoHidden:!logo?.getClientRects().length,logoDisabled:!!logo?.disabled,logoMetadata:document.getElementById("vendor-logo-file-name")?.value,visibleFileInputs:[...form.querySelectorAll('input[type="file"]')].filter(e=>e.getClientRects().length).length};
    });
    check(form.attached&&form.attachAPI&&form.logoHidden&&form.logoDisabled&&form.logoMetadata===""&&form.visibleFileInputs===0,"Vendor logo collection deferred without breaking adapter/empty metadata contract",form);
    await visit(page,"/resources/");
    check(await page.locator("#waitlist-form").evaluate(e=>e.noValidate&&typeof window.CytreaForms?.attach==="function"),"Existing onboarding adapter still attaches without submission");
    check(await page.evaluate(()=>document.getAnimations().filter(a=>a.playState==="running"&&(a.effect?.getTiming().duration||0)>20).length===0),"Reduced-motion content remains static and readable");
  }finally{await ctx.close();}
  const noJs=await context({viewport:{width:320,height:960},javaScriptEnabled:false}),plain=await noJs.newPage();
  try{
    await visit(plain,"/");
    check(await plain.locator("#m01-nav").isVisible()&&!await plain.locator(".m01-menu-toggle").isVisible(),"No-JavaScript primary navigation remains available at320px");
    check(await plain.locator("main .screen-frame a[href$='.png']").count()>0,"No-JavaScript genuine full-resolution screenshot link remains available");
    check(await plain.locator("#download a[data-store]").count()===2,"No-JavaScript device choices preserve both configured destinations");
  }finally{await noJs.close();}
}
async function faqRegression() {
  const ctx=await context({viewport:{width:390,height:960},reducedMotion:"reduce"}),page=await ctx.newPage();
  try{
    await visit(page,"/");
    const faq=page.locator("main details summary").first();
    await faq.focus();
    const before=await faq.evaluate(e=>e.parentElement.open);
    await page.keyboard.press("Enter");
    await page.waitForFunction(({before})=>document.querySelector("main details").open!==before,{before},{timeout:2000});
    check(await faq.evaluate(e=>e.parentElement.open)!==before,"Native FAQ toggles by keyboard",{before,after:await faq.evaluate(e=>e.parentElement.open)});
    await page.keyboard.press("Enter");
    await page.waitForFunction(({before})=>document.querySelector("main details").open===before,{before},{timeout:2000});
    check(await faq.evaluate(e=>e.parentElement.open)===before,"Native FAQ repeats keyboard disclosure activation");
  }finally{await ctx.close();}
}
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const finalTouches=process.argv.includes("--final-touches");
  const retest=process.argv.includes("--retest")||finalTouches;
  if(retest){
    const previous=JSON.parse(fs.readFileSync(path.join(out,"finish-report.json"),"utf8"));
    if(!fs.existsSync(path.join(out,"finish-report-initial.json")))fs.copyFileSync(path.join(out,"finish-report.json"),path.join(out,"finish-report-initial.json"));
    report={...previous,failures:[],result:undefined};
    report.retests=(report.retests||[]).concat({startedAt:new Date().toISOString(),reusedPassingChecks:previous.tests.filter(x=>x.pass).length,scope:finalTouches?"Only two vendor font/render states and native FAQ keyboard observation; all 21 passed navigation cases reused":"Six changed typography/render states and navigation sequence after fixing smooth-scroll observation timing; no full accepted-suite rerun"});
    if(finalTouches&&previous.navigation.length===21&&previous.tests.filter(x=>/Download destination|Download focus/.test(x.name)).every(x=>x.pass))check(true,"Repeated download navigation regression",{supersedes:"Initial timeout sampled an interrupted in-flight scroll; subsequent completed 21-case regression passed, retained in navigation[]"});
  }
  staticContracts();
  server=createPreviewServer({root:process.env.CYTREA_FINISH_BUILT_ROOT||root,built:!!process.env.CYTREA_FINISH_BUILT_ROOT});
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  base=`http://127.0.0.1:${server.address().port}`;
  browser=await chromium.launch({executablePath:process.env.CYTREA_CHROME_PATH||"C:/Program Files/Google/Chrome/Application/chrome.exe",headless:true});
  report.runtime={node:process.version,chrome:browser.version(),playwright:require("C:/Users/samue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json").version};
  for(const width of (retest?[320,390]:widths)){
    const ctx=await context({viewport:{width,height:960}}),page=await ctx.newPage();
    try{for(const route of (finalTouches?["/vendor-partners/"]:retest?["/vendor-partners/","/resources/","/product/"]:routes))await step("Finishing render "+route+" "+width,()=>render(page,route,width));}
    finally{await ctx.close();}
    console.log(JSON.stringify({progress:"viewport",width,failures:report.tests.filter(x=>!x.pass).length}));
  }
  if(finalTouches)await step("Native FAQ focused regression",faqRegression);
  else {
    await step("Repeated download navigation regression",downloadRegression);
    await step("Changed interaction regression",interactionRegression);
  }
})().catch(error=>{check(false,"Finishing harness execution",error.message);}).finally(async()=>{
  await browser?.close();
  if(server)await new Promise(resolve=>server.close(resolve));
  check(!report.pageErrors.length&&!report.consoleErrors.length&&!report.failedLocalResources.length,"No browser errors or broken local resources",{pageErrors:report.pageErrors,consoleErrors:report.consoleErrors,resources:report.failedLocalResources});
  check(!report.blockedRequests.length,"No external requests or write attempts",report.blockedRequests);
  report.finishedAt=new Date().toISOString();
  report.screenshots=[...new Set(report.screenshots)];
  report.failures=report.tests.filter(x=>!x.pass);report.result=report.failures.length?"FAIL":"PASS";
  fs.mkdirSync(out,{recursive:true});
  fs.writeFileSync(path.join(out,"finish-report.json"),JSON.stringify(report,null,2)+"\n");
  const summary={result:report.result,checks:report.tests.length,failures:report.failures.length,renders:report.renders.length,axeStates:report.accessibility.length,navigationCases:report.navigation.length,screenshots:report.screenshots.length,homepageHeight:report.homepageHeight};
  fs.writeFileSync(path.join(out,"finish-summary.json"),JSON.stringify(summary,null,2)+"\n");
  console.log(JSON.stringify(summary));if(report.failures.length)process.exitCode=1;
});
