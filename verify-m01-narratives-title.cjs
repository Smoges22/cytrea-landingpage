"use strict";
// Static-only addendum for the later owner heading presentation instruction.
// Reuses the73-check narrative evidence and never launches a browser.
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {elementByClass}=require("./m01-source.cjs");
const root=__dirname,out=path.join(root,".verification/m01-narratives"),artifact=process.env.CYTREA_NARRATIVES_BUILT_ROOT;
const hash=value=>crypto.createHash("sha256").update(value).digest("hex"),read=file=>fs.readFileSync(path.join(root,file),"utf8"),original=read(".verification/m01-narratives/narratives-report.json"),accepted=JSON.parse(original);
const text=html=>(html||"").replace(/<svg\b[\s\S]*?<\/svg>/gi,"").replace(/<[^>]+>/g," ").replace(/&amp;/g,"&").replace(/\s+/g," ").replace(/\s+([.,;:!?])/g,"$1").trim();
const paragraphs=html=>[...html.matchAll(/<p\b([^>]*)>([\s\S]*?)<\/p>/g)].filter(row=>!/class="[^"]*\beyebrow\b/.test(row[1])).map(row=>text(row[2]));
const title="The Clinical Expertise Behind Cytrea.",report={schema:"cytrea.m01.narratives.title-addendum.v1",time:new Date().toISOString(),browserLaunched:false,acceptedNarrativeEvidenceHash:hash(original),authority:"Later owner Final Content & Premium3D Product Presentation instruction, exact Clinical heading supersedes Markdown presentation case/punctuation only",presentationOverride:{previous:"The clinical expertise behind Cytrea",approved:title},checks:[]};
function check(pass,name,details){report.checks.push({name,pass:!!pass,...(details===undefined?{}:{details})});}
const company=require("./m01-company.cjs"),founder=require("./m01-founder.cjs"),companyHtml=read("about.html"),founderHtml=read("meet-the-founder.html"),built=fs.readFileSync(path.join(artifact,"meet-the-founder/index.html"),"utf8");
check(accepted.result==="PASS"&&accepted.checks.length===73,"Accepted73-check narrative assurance reused");
check([founder.founderBody,founderHtml,built].every(html=>text(html.match(/<h2\b[^>]*id="founder-clinical"[^>]*>([\s\S]*?)<\/h2>/)?.[1])===title),"Module, generated source and Jekyll output contain exact later-approved clinical heading");
check([company.companyBody,elementByClass(companyHtml,"m01-company")].every(html=>JSON.stringify(paragraphs(html))===JSON.stringify(accepted.expected.company.paragraphs)),"All23 approved corporate paragraphs/values remain exact");
const sameStory=html=>JSON.stringify(paragraphs(elementByClass(html,"m01-founder-story")))===JSON.stringify(accepted.expected.founder.paragraphs);
const sameClinical=html=>JSON.stringify(paragraphs(elementByClass(html,"m01-founder-clinical")))===JSON.stringify(accepted.expected.clinical);
check([founder.founderBody,founderHtml,built].every(sameStory),"All19 approved biography paragraphs remain exact");
check([founder.founderBody,founderHtml,built].every(sameClinical),"All six approved clinical paragraphs and Registered Nurse recognition remain exact");
const expectedHeadings=accepted.expected.founder.headings.map(heading=>heading==="The clinical expertise behind Cytrea"?title:heading),headings=[...founder.founderBody.matchAll(/<h[12]\b[^>]*>([\s\S]*?)<\/h[12]>/g)].map(row=>text(row[1]));
check(JSON.stringify(headings)===JSON.stringify(expectedHeadings),"No other Founder heading/order changed",headings);
check(!founder.founderBody.includes(accepted.expected.withheldDegreeSentence)&&!/<img\b|\b(?:bachelor|master'?s degree|co-founder|CEO|CTO)|Private Owner|Legacy Edition/i.test(founder.founderBody),"Degree sentence and prohibited portrait/private/executive material remain excluded");
check(hash(read(".verification/m01-narratives/narratives-report.json"))===hash(original),"Original73-check narrative report remains untouched");
report.result=report.checks.every(item=>item.pass)?"PASS":"FAIL";report.summary={result:report.result,checks:report.checks.length,failures:report.checks.filter(item=>!item.pass).length,browserLaunched:false};
fs.writeFileSync(path.join(out,"clinical-title-addendum.json"),JSON.stringify(report,null,2)+"\n");console.log(JSON.stringify(report.summary));if(report.result!=="PASS")process.exitCode=1;
