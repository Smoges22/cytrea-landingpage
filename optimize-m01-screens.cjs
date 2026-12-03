"use strict";
// Resize/compress genuine approved screenshots only. No retouching or generated UI.
// Uses an already installed development tool; adds no website/runtime dependency.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const sharp = require(process.env.CYTREA_SHARP_PATH || "C:/Users/samue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp");
const {excludedPaths} = require("./m01-public-screens.cjs");
const hash = buffer => crypto.createHash("sha256").update(buffer).digest("hex");
(async () => {
  const manifest = require("./hosting-public-files.json");
  const sources = manifest.sourceFiles.filter(file => /^images\/web\/[^/]+\/[^/]+\.webp$/.test(file) && !excludedPaths.includes(file));
  const records = [];
  for (const web of sources) {
    const source = web.replace("images/web/", "images/current-app/").replace(/\.webp$/, ".png");
    const bytes = fs.readFileSync(path.join(__dirname, source));
    for (const width of [320, 560]) {
      const output = web.replace("images/web/", "images/responsive/").replace(/\.webp$/, `-${width}.webp`);
      fs.mkdirSync(path.dirname(path.join(__dirname, output)), {recursive:true});
      const data = await sharp(bytes).resize({width, withoutEnlargement:true}).webp({quality:88, effort:6}).toBuffer();
      const metadata = await sharp(data).metadata();
      fs.writeFileSync(path.join(__dirname, output), data);
      records.push({source, sourceSha256:hash(bytes), output, sha256:hash(data), width:metadata.width, height:metadata.height, bytes:data.length});
    }
  }
  const result = {tool:`sharp ${sharp.versions.sharp}`, operation:"Resize full genuine PNG preserving aspect ratio; WebP quality88, no crop or content changes", assets:records};
  fs.writeFileSync(path.join(__dirname, "m01-responsive-assets.cjs"), '"use strict";\n// Build-time provenance; excluded from Pages output.\nmodule.exports = '+JSON.stringify(result,null,2)+";\n");
  const provenanceFile = path.resolve(process.env.CYTREA_ASSET_PROVENANCE || path.join(__dirname, ".verification/m01-assets/asset-provenance.json"));
  fs.mkdirSync(path.dirname(provenanceFile), {recursive:true});
  fs.writeFileSync(provenanceFile, JSON.stringify(result,null,2)+"\n");
  console.log(JSON.stringify({genuineSources:sources.length, responsiveAssets:records.length, bytes:records.reduce((sum,item)=>sum+item.bytes,0)}));
})().catch(error => {console.error(error); process.exitCode=1;});
