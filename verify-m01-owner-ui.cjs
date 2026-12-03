"use strict";
// Delta-only owner refinement assurance. No app/store changes, real submissions,
// external navigation, payment-return script execution or Phase 0 suite rerun.
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {execFileSync}=require("node:child_process");
const {chromium}=require("C:/Users/samue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright");
const {createPreviewServer}=require("./preview-server.js");
const root=__dirname,baseline="e4e9d21d76717660101cb3ad15c5a3fb5e5cdf32";
const out=path.join(root,".verification/m01-owner-ui");
const artifact=process.env.CYTREA_OWNER_BUILT_ROOT||"";
const axePath="C:/Users/samue/Documents/GitHub/cytrea-landingpage/.verification/production-acceptance/lighthouse-runtime/node_modules/axe-core/axe.min.js";
const routes=["/","/caregivers/","/providers/","/product/","/showcase/","/walkthrough/","/vendor-partners/","/schools/"];
const widths=[320,390,768,1440];
let report={schema:"cytrea.m01.owner-ui.qa.v1",baseline,startedAt:new Date().toISOString(),scope:"Owner-approved portrait/privacy and visual delta only; accepted Phase B and e4e9d21 evidence reused",reusedEvidence:{finishingChecks:205,artifactChecks:135,conditionalAssuranceComment:7369263717},tests:[],renders:[],accessibility:[],navigation:[],screenshots:[],pageErrors:[],consoleErrors:[],failedLocalResources:[],blockedRequests:[],limitations:["No real-device VoiceOver/TalkBack or full WCAG certification is claimed.","No mobile/store artifact or production service was modified or exercised.","Social account identity follows the centralized explicit verification flags; hidden unverified accounts are not certified.","Comparable synthetic performance is measured separately; this is not field CWV evidence."]};
const norm=x=>x.replace(/\r\n/g,"\n");
const read=f=>fs.readFileSync(path.join(root,f),"utf8");
const git=args=>execFileSync("git",args,{cwd:root,maxBuffer:40e6});
const prior=f=>git(["show",baseline+":"+f]).toString("utf8");
const main=s=>s.match(/<main\b[\s\S]*?<\/main>/i)?.[0];
const forms=s=>s.match(/<form\b[\s\S]*?<\/form>/gi)||[];
const scripts=s=>s.match(/<script\b[\s\S]*?<\/script>/gi)||[];
const sha=b=>crypto.createHash("sha256").update(b).digest("hex");
function check(pass,name,details){const row={name,pass:!!pass,...(details===undefined?{}:{details})};const i=report.tests.findIndex(x=>x.name===name);if(i<0)report.tests.push(row);else report.tests[i]=row;if(!pass)console.log(JSON.stringify({failure:name,details}));}
async function step(name,fn){try{await fn();}catch(error){check(false,name,error.message);}}
function privacyConfig(){
  const cfg=require("./m01-public-screens.cjs");
  const deny=cfg.excludedPaths||cfg.deniedPaths||cfg.excludedAssets||cfg.deniedAssets;
  if(!Array.isArray(deny)||!deny.length)throw Error("Privacy registry must provide nonempty excludedPaths[]");
  return {config:cfg,excluded:deny.map(x=>typeof x==="string"?x:(x.path||x.source)).map(x=>x.replace(/^\//,""))};
}
function filesUnder(dir,prefix=""){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?filesUnder(path.join(dir,e.name),prefix+e.name+"/"):[prefix+e.name]);}
function staticContracts(){
  const manifest=require("./hosting-public-files.json"),privacy=privacyConfig();
  report.privacy={excludedPaths:privacy.excluded,registryHash:sha(read("m01-public-screens.cjs"))};
  const htmlFiles=manifest.sourceFiles.filter(x=>x.endsWith(".html"));
  const leaks=[];
  for(const file of htmlFiles){const h=read(file);for(const denied of privacy.excluded)if(h.includes(denied))leaks.push({file,asset:denied});}
  check(!leaks.length,"No portrait-bearing display, srcset or enlargement URL remains in any published HTML",leaks);
  check(privacy.excluded.every(x=>!manifest.sourceFiles.includes(x)),"Portrait-bearing original and derivative paths excluded from public manifest");
  const archiveRoot=path.join(out,"private-portrait-evidence"),archive=JSON.parse(fs.readFileSync(path.join(archiveRoot,"SHA256.json"),"utf8"));
  const preserved=privacy.excluded.map(file=>{try{const entry=archive.find(x=>x.path===file),bytes=fs.readFileSync(path.join(archiveRoot,file)),accepted=git(["show",baseline+":"+file]);return{path:file,pass:!!entry&&entry.bytes===bytes.length&&entry.sha256===sha(bytes)&&sha(bytes)===sha(accepted)};}catch(error){return{path:file,pass:false,error:error.message};}});
  check(preserved.every(x=>x.pass),"Excluded original portrait evidence is preserved privately with accepted-byte hashes",preserved);
  const protectedFiles=["m01.js","download-config.js","form-config.js","forms.js","vendor-intake.js","apps-script/early-access/Code.gs","apps-script/vendor-intake/Code.gs","CNAME"];
  const changed=protectedFiles.filter(f=>git(["rev-parse",baseline+":"+f]).toString().trim()!==git(["hash-object","--path="+f,f]).toString().trim());
  check(!changed.length,"Validated navigation logic, store configuration, form adapters/endpoints and domain sources unchanged",changed);
  check(["privacy.html","terms.html","support.html","delete-account.html","pricing.html"].every(f=>main(norm(read(f)))===main(norm(prior(f)))),"Accepted legal, support, deletion and pricing main bodies preserved");
  check(["resources.html","vendor-partners.html"].every(f=>JSON.stringify(forms(norm(read(f))))===JSON.stringify(forms(norm(prior(f))))),"Onboarding and vendor form markup remain exact vs e4e9d21");
  const pBefore=norm(prior("payment-return/index.html")),pAfter=norm(read("payment-return/index.html"));
  check(main(pBefore)===main(pAfter)&&JSON.stringify(scripts(pBefore))===JSON.stringify(scripts(pAfter)),"Payment-return main and every script block remain exact; only static presentation may change");
  check(pAfter.includes("cytrea://payment-return"),"Payment-return deep-link scheme retained without executing its behavior");
  const footerIssues=[];
  for(const file of htmlFiles){const h=read(file),footer=h.match(/<footer\b[\s\S]*?<\/footer>/i)?.[0]||"";if(!footer.includes("© 2026 Cytrea LLC. All rights reserved.")||!footer.includes("Web Design by Sam")||!footer.includes("One Platform. More Opportunities.")||/Washington roots\. People first\./i.test(footer))footerIssues.push(file);}
  check(!footerIssues.length,"All public page footers contain exact owner signoff/tagline and omit retired phrase",footerIssues);
  const marketing=htmlFiles.filter(x=>x!=="payment-return/index.html").map(read).join("\n");
  check(!/\$\s*\d|buy\.stripe\.com|checkout\.stripe\.com|\bJobPosting\b/i.test(marketing),"No commercial price/purchase or live-vacancy schema introduced");
  check(!/initial partnership period|free during this initial/i.test(main(read("schools.html")))&&main(read("schools.html")).includes("Introductions are free."),"School wording states free introductions without an unapproved future-charge implication");
  const vendorHead=read("vendor-partners.html").match(/<head>[\s\S]*?<\/head>/i)?.[0]||"";
  check(!/existing vendor listings|founding partner application/i.test(vendorHead),"Vendor metadata matches current directory/application copy");
  const mod=require("./site-config.js"),expected=mod.resolveSocial().map(x=>x.url);
  check(mod.SOCIAL_VERIFIED&&Object.entries(mod.SOCIAL_VERIFIED).filter(([,v])=>v===true).length===expected.length,"Visible social configuration requires explicit verified flags",{verified:mod.SOCIAL_VERIFIED,published:expected});
  const assets=git(["ls-tree","-r",baseline,"images","fonts"]).toString("utf8").trim().split("\n").map(x=>x.match(/^\d+ blob ([0-9a-f]+)\t(.+)$/)).filter(x=>x&&/\.(?:png|webp|svg|woff2?)$/i.test(x[2]));
  const modified=assets.filter(x=>!privacy.excluded.includes(x[2])&&(!fs.existsSync(path.join(root,x[2]))||git(["hash-object","--path="+x[2],x[2]]).toString().trim()!==x[1])).map(x=>x[2]);
  check(!modified.length,"Accepted non-excluded genuine assets/fonts remain unchanged",{checked:assets.length,changed:modified});
  if(artifact){const all=filesUnder(artifact),leaked=privacy.excluded.filter(x=>all.includes(x));check(!leaked.length,"Built public artifact physically excludes every portrait-bearing path",leaked);}
  report.sourceHashNormalization="LF-normalized UTF-8 text, consistent with Git";
  report.sourceFileHashes=Object.fromEntries(["m01.js","m01.css","m01-shell.cjs","build-m01.cjs","m01-public-screens.cjs","index.html","providers.html","showcase.html","walkthrough.html"].map(f=>[f,sha(norm(read(f)))]));
}
let server,browser,base;
async function context(options={}){const ctx=await browser.newContext({viewport:{width:390,height:960},serviceWorkers:"block",...options});await ctx.route("**/*",route=>{const q=route.request(),u=new URL(q.url());if(["data:","blob:"].includes(u.protocol)||(u.origin===base&&["GET","HEAD"].includes(q.method())))return route.continue();report.blockedRequests.push({origin:u.origin,path:u.pathname,method:q.method(),sent:false});return route.abort("blockedbyclient");});ctx.on("page",p=>{p.on("pageerror",e=>report.pageErrors.push(e.message));p.on("console",m=>{if(m.type()==="error")report.consoleErrors.push(m.text().slice(0,200));});p.on("response",r=>{const u=new URL(r.url());if(u.origin===base&&r.status()>=400)report.failedLocalResources.push({path:u.pathname,status:r.status()});});});return ctx;}
async function visit(page,route){const r=await page.goto(base+route,{waitUntil:"networkidle",timeout:20000});if(r?.status()!==200)throw Error("HTTP"+r?.status()+" at"+route);await page.evaluate(()=>document.fonts.ready);}
async function settle(page){await page.evaluate(async()=>{for(let y=0;y<document.documentElement.scrollHeight;y+=800){scrollTo({top:y,behavior:"instant"});await new Promise(r=>setTimeout(r,20));}scrollTo({top:0,behavior:"instant"});await Promise.all([...document.images].filter(i=>i.getClientRects().length).map(i=>Promise.race([i.decode().catch(()=>{}),new Promise(r=>setTimeout(r,1500))])));});await page.waitForFunction(()=>document.getAnimations().every(a=>a.playState!=="running"||a.effect?.getComputedTiming().endTime===Infinity),null,{timeout:5000});}
async function axe(page,label){if(!await page.evaluate(()=>!!window.axe))await page.addScriptTag({path:axePath});const r=await page.evaluate(async()=>{const x=await axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]}});return{violations:x.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),incomplete:x.incomplete.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)}))};});report.accessibility.push({label,...r});check(!r.violations.length,"Automated accessibility "+label,r.violations);}
async function shot(page,name,fullPage=true){await page.screenshot({path:path.join(out,name+".png"),fullPage});report.screenshots.push(name+".png");}
async function render(page,route,width){
  await visit(page,route);await settle(page);
  const data=await page.evaluate(()=>{
    const visible=e=>!!e.getClientRects().length&&getComputedStyle(e).visibility!=="hidden"&&!e.closest("[hidden]");
    const header=document.querySelector(".m01-header"),footer=document.querySelector(".m01-footer");
    const logo=footer?.querySelector(".m01-brand img"),proof=document.querySelector(".m01-hero-proof,.m01-proof");
    const nav=header?.querySelector("#m01-nav"),brand=header?.querySelector(".m01-brand"),actions=header?.querySelector(".m01-header-actions");
    const rect=e=>{const r=e.getBoundingClientRect();return{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};};
    const rgb=s=>{const m=s.match(/[\d.]+/g);return m?m.map(Number):[0,0,0,0];};
    const lum=rgb=>rgb.slice(0,3).map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;}).reduce((n,x,i)=>n+x*[.2126,.7152,.0722][i],0);
    const background=e=>{for(let x=e;x;x=x.parentElement){const c=rgb(getComputedStyle(x).backgroundColor);if(c.length<4||c[3]===1)return c;}return[255,255,255];};
    const contrast=e=>{const fg=rgb(getComputedStyle(e).color),bg=background(e);if(fg.length>3&&fg[3]<1)for(let i=0;i<3;i++)fg[i]=fg[i]*fg[3]+bg[i]*(1-fg[3]);const a=lum(fg),b=lum(bg);return(Math.max(a,b)+.05)/(Math.min(a,b)+.05);};
    const footText=[...footer.querySelectorAll("h2,p,.m01-footer-links a,.m01-footer-bottom span")].filter(visible).filter(e=>e.innerText.trim());
    const low=footText.filter(e=>contrast(e)<4.49).map(e=>({tag:e.tagName,text:e.innerText.slice(0,65),ratio:contrast(e)}));
    const small=footText.filter(e=>parseFloat(getComputedStyle(e).fontSize)<13.99).map(e=>({text:e.innerText.slice(0,65),px:getComputedStyle(e).fontSize}));
    const sign=[...footer.querySelectorAll("p,span,div")].filter(e=>["© 2026 Cytrea LLC. All rights reserved.","Web Design by Sam"].includes(e.textContent.trim())&&e.children.length===0).map(e=>({text:e.textContent.trim(),align:getComputedStyle(e).textAlign,rect:rect(e),font:getComputedStyle(e).fontSize}));
    const configured=[...document.querySelectorAll("[data-social-links] a,[data-m01-social] a")].filter(visible).map(a=>a.href).sort();
    const headerFit=innerWidth<=850?brand.getBoundingClientRect().right<=actions.getBoundingClientRect().left:(!visible(nav)||brand.getBoundingClientRect().right<=nav.getBoundingClientRect().left&&nav.getBoundingClientRect().right<=actions.getBoundingClientRect().left);
    const bg=rgb(getComputedStyle(footer).backgroundColor);
    return{width:innerWidth,height:document.documentElement.scrollHeight,overflow:document.documentElement.scrollWidth>innerWidth+1,broken:[...document.images].filter(visible).filter(i=>!i.complete||!i.naturalWidth).map(i=>i.currentSrc||i.src),headerFit,footer:{background:getComputedStyle(footer).backgroundColor,navy:lum(bg)<.1&&bg[2]>bg[0],contrastFailures:low,smallText:small,signoff:sign,logo:{src:logo?.getAttribute("src"),width:logo?.naturalWidth,rect:logo?rect(logo):null},links:[...footer.querySelectorAll("a[href]")].map(a=>a.getAttribute("href"))},proof:proof?{background:getComputedStyle(proof).backgroundColor,gradient:getComputedStyle(proof).backgroundImage}:null,social:configured,internalExtraArrows:[...document.querySelectorAll(".m01-menu-extra a")].map(a=>a.textContent),headings:[...document.querySelectorAll("main h1,main h2,main h3")].map(e=>e.innerText).filter(t=>/\s+[.,;:!?]/.test(t))};
  });
  const label=route+" "+width;
  check(!data.overflow&&!data.broken.length&&data.headerFit,"Responsive header/images/layout "+label,data);
  check(data.footer.navy&&!data.footer.contrastFailures.length&&!data.footer.smallText.length,"Readable navy footer "+label,{background:data.footer.background,low:data.footer.contrastFailures,small:data.footer.smallText});
  check(data.footer.signoff.length===2&&data.footer.signoff.every(x=>x.align==="center"&&Math.abs((x.rect.left+x.rect.right)/2-width/2)<3),"Exact owner footer lines are centered "+label,data.footer.signoff);
  check(data.internalExtraArrows.every(x=>!x.includes("↗"))&&!data.headings.length,"Internal-link icons and punctuation "+label,{arrows:data.internalExtraArrows,headings:data.headings});
  const configured=require("./site-config.js").resolveSocial().map(x=>x.url).sort();
  check(data.social.every(x=>configured.includes(x))&&new Set(data.social).size===configured.length,"Only verified social links rendered "+label,{configured,visible:data.social});
  const old=report.renders.findIndex(x=>x.route===route&&x.width===width);const item={route,...data};if(old<0)report.renders.push(item);else report.renders[old]=item;
  if(["/","/providers/","/showcase/","/walkthrough/"].includes(route)&&[390,1440].includes(width))await axe(page,label);
  if([390,1440].includes(width)&&["/","/providers/","/showcase/"].includes(route)){const name=(route==="/"?"home":route.slice(1,-1))+"-"+width;await shot(page,name);await page.locator(".m01-footer").scrollIntoViewIfNeeded();await shot(page,name+"-footer",false);}
}
async function destination(page,label){await page.evaluate(()=>window.__ownerScroll={y:scrollY,stable:0});await page.waitForFunction(()=>{const e=document.getElementById("download"),s=window.__ownerScroll;if(!e)return false;const t=e.getBoundingClientRect().top;s.stable=Math.abs(scrollY-s.y)<1?s.stable+1:0;s.y=scrollY;return t>=-2&&t<innerHeight*.6&&s.stable>=4;},null,{polling:50,timeout:5000});const state=await page.evaluate(()=>{const d=document.getElementById("download"),h=document.querySelector(".m01-header"),r=d.getBoundingClientRect(),a=document.activeElement,sticky=["sticky","fixed"].includes(getComputedStyle(h).position);return{hash:location.hash,path:location.pathname,query:location.search,top:r.top,headerBottom:h.getBoundingClientRect().bottom,sticky,focus:d===a||d.contains(a),focusId:a.id};});check(state.hash==="#download"&&state.focus&&state.top>=(state.sticky?state.headerBottom-3:-2),"Accepted Get Cytrea destination/focus preserved "+label,state);report.navigation.push({label,...state});}
async function regress(){
  for(const width of [390,1440]){const ctx=await context({viewport:{width,height:960},reducedMotion:"no-preference"}),page=await ctx.newPage();try{await visit(page,"/#download");for(let n=1;n<=2;n++){await page.evaluate(()=>scrollTo({top:0,behavior:"instant"}));await page.locator(".m01-get-app").click();await destination(page,"header repeat"+n+" at"+width);}await page.evaluate(()=>scrollTo({top:0,behavior:"instant"}));await page.locator(".m01-get-app").focus();await page.keyboard.press("Enter");await destination(page,"keyboard at"+width);await visit(page,"/providers/");await page.locator(".m01-get-app").click();await page.waitForURL(u=>u.pathname==="/"&&u.hash==="#download");await destination(page,"cross-page provider at"+width);}finally{await ctx.close();}}
  const ctx=await context({viewport:{width:390,height:960},reducedMotion:"reduce"}),page=await ctx.newPage();try{
    await visit(page,"/");const toggle=page.locator(".m01-menu-toggle"),nav=page.locator("#m01-nav");
    await toggle.focus();await page.keyboard.press("Enter");await nav.waitFor({state:"visible"});await page.keyboard.press("Tab");check(await nav.evaluate(e=>e.contains(document.activeElement)),"Validated mobile menu retains native Tab order");await page.keyboard.press("Escape");check(await toggle.getAttribute("aria-expanded")==="false"&&await toggle.evaluate(e=>e===document.activeElement),"Mobile Escape returns focus to toggle");
    await toggle.click();await shot(page,"home-390-menu",false);await axe(page,"open mobile menu");await page.locator("#m01-nav .m01-menu-footer a[href*='#download']").click();await destination(page,"mobile menu");check(await toggle.getAttribute("aria-expanded")==="false","Mobile menu closes after Get Cytrea");
    await page.evaluate(()=>scrollTo({top:0,behavior:"instant"}));await toggle.click();await page.setViewportSize({width:1440,height:960});await page.waitForFunction(()=>!document.querySelector(".m01-menu-toggle").getClientRects().length);check(await nav.isVisible()&&await toggle.getAttribute("aria-expanded")==="false","Desktop breakpoint resets mobile disclosure");await page.setViewportSize({width:390,height:960});await toggle.waitFor({state:"visible"});await page.waitForFunction(()=>document.getElementById("m01-nav").hidden);check(await toggle.getAttribute("aria-expanded")==="false","Returning to mobile remains closed");
    const opener=page.locator("main .screen-frame a[href]").first();await opener.scrollIntoViewIfNeeded();const href=await opener.getAttribute("href");check(!privacyConfig().excluded.some(x=>href.includes(x)),"Enlargement targets a portrait-free genuine original",href);await opener.focus();await page.keyboard.press("Enter");const dialog=page.locator("#screenshot-lightbox");await dialog.waitFor({state:"visible"});await page.waitForFunction(()=>document.querySelector(".lightbox-canvas")?.getAttribute("aria-busy")==="false");check(await dialog.locator("img").evaluate(e=>e.naturalWidth>0)&&await dialog.locator(".lightbox-close").evaluate(e=>e===document.activeElement),"Genuine screenshot dialog loads and receives keyboard focus");await axe(page,"portrait-free screenshot enlargement");await shot(page,"home-390-enlarged",false);await page.keyboard.press("Escape");await dialog.waitFor({state:"hidden"});check(await opener.evaluate(e=>e===document.activeElement),"Screenshot Escape restores trigger focus");
  }finally{await ctx.close();}
  const noJs=await context({javaScriptEnabled:false,viewport:{width:320,height:960}}),plain=await noJs.newPage();try{await visit(plain,"/");check(await plain.locator("#m01-nav").isVisible()&&!await plain.locator(".m01-menu-toggle").isVisible(),"No-JavaScript mobile navigation remains available");check(await plain.locator("#download a[data-store]").count()===2,"No-JavaScript store choices remain configured");await visit(plain,"/payment-return/");const f=await plain.locator(".m01-footer").innerText();check(f.includes("© 2026 Cytrea LLC. All rights reserved.")&&f.includes("Web Design by Sam"),"Payment-return static footer updated without executing any page scripts");}finally{await noJs.close();}
}
(async()=>{
  fs.mkdirSync(out,{recursive:true});const retest=process.env.CYTREA_OWNER_RETEST_ROUTES?.split(",").filter(Boolean);if(retest&&fs.existsSync(path.join(out,"owner-ui-report.json"))){const old=JSON.parse(fs.readFileSync(path.join(out,"owner-ui-report.json"),"utf8"));if(!fs.existsSync(path.join(out,"owner-ui-report-initial.json")))fs.copyFileSync(path.join(out,"owner-ui-report.json"),path.join(out,"owner-ui-report-initial.json"));report={...old,failures:[],result:undefined,retests:[...(old.retests||[]),{time:new Date().toISOString(),routes:retest,reusedPassingChecks:old.tests.filter(x=>x.pass).length}]};}
  staticContracts();if(process.argv.includes("--static"))return;
  server=createPreviewServer({root:artifact||root,built:!!artifact});await new Promise(r=>server.listen(0,"127.0.0.1",r));base=`http://127.0.0.1:${server.address().port}`;
  browser=await chromium.launch({executablePath:process.env.CYTREA_CHROME_PATH||"C:/Program Files/Google/Chrome/Application/chrome.exe",headless:true});report.runtime={node:process.version,chrome:browser.version()};
  const retestWidths=process.env.CYTREA_OWNER_RETEST_WIDTHS?process.env.CYTREA_OWNER_RETEST_WIDTHS.split(",").map(Number):[320,390];
  for(const width of (retest?retestWidths:widths)){const ctx=await context({viewport:{width,height:960}}),p=await ctx.newPage();try{for(const route of retest||routes)await step("Owner render "+route+" "+width,()=>render(p,route,width));}finally{await ctx.close();}console.log(JSON.stringify({viewport:width,failures:report.tests.filter(x=>!x.pass).length}));}
  if(!retest)await step("Accepted interaction regression",regress);
})().catch(e=>check(false,"Owner refinement harness execution",e.message)).finally(async()=>{await browser?.close();if(server?.listening)await new Promise(r=>server.close(r));check(!report.pageErrors.length&&!report.consoleErrors.length&&!report.failedLocalResources.length,"No browser errors or broken local resources",{pageErrors:report.pageErrors,console:report.consoleErrors,resources:report.failedLocalResources});check(!report.blockedRequests.length,"No external requests, write attempts or payment behavior",report.blockedRequests);report.finishedAt=new Date().toISOString();report.screenshots=[...new Set(report.screenshots)];report.failures=report.tests.filter(x=>!x.pass);report.result=report.failures.length?"FAIL":"PASS";fs.writeFileSync(path.join(out,"owner-ui-report.json"),JSON.stringify(report,null,2)+"\n");const summary={result:report.result,checks:report.tests.length,failures:report.failures.length,renders:report.renders.length,axeExecutions:report.accessibility.length,navigationCases:report.navigation.length,screenshots:report.screenshots.length};fs.writeFileSync(path.join(out,"owner-ui-summary.json"),JSON.stringify(summary,null,2)+"\n");console.log(JSON.stringify(summary));if(report.failures.length)process.exitCode=1;});
