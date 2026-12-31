// Rebuild the journal pack from the committed source. Requires Node.js and classic-level 3.
const {ClassicLevel}=require("classic-level");
const fs=require("node:fs"), path=require("node:path");
const input=path.resolve(process.argv[2]||"manual-source.json");
const output=path.resolve(process.argv[3]||"manual-build");
if(fs.existsSync(output))throw Error("Choose a new output directory.");
(async()=>{const [doc]=JSON.parse(fs.readFileSync(input,"utf8")); const pages=doc.pages; const db=new ClassicLevel(output,{valueEncoding:"json"}); await db.open(); try{await db.batch([{type:"put",key:"!journal!"+doc._id,value:{...doc,pages:pages.map(p=>p._id)}},...pages.map(p=>({type:"put",key:"!journal.pages!"+doc._id+"."+p._id,value:p}))]);console.log("Built",pages.length,"pages");}finally{await db.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
