// Zero-dependency Node.js REST API + static demo server.
const http = require("http"); const fs = require("fs"); const path = require("path");
const { CATEGORIES, TYPES, BUDGETS, transactions, filterTransactions, summarize, addTransaction, deleteTransaction } = require("../lib/budget");
const PORT = process.env.PORT || 3005;
const sendJson = (res, s, b) => { res.writeHead(s, { "Content-Type": "application/json" }); res.end(JSON.stringify(b)); };
function readJson(req, res, handler) { let body=""; req.on("data",c=>{body+=c; if(body.length>10000) req.destroy();}); req.on("end",()=>{ let d; try{d=JSON.parse(body||"{}");}catch{return sendJson(res,400,{error:"Invalid JSON."});} handler(d); }); }
const server = http.createServer((req,res)=>{
  const url = new URL(req.url, "http://localhost");
  if (url.pathname==="/" && req.method==="GET"){res.writeHead(200,{"Content-Type":"text/html"});return res.end(fs.readFileSync(path.join(__dirname,"..","public","index.html")));}
  if (url.pathname==="/api/health") return sendJson(res,200,{status:"ok",sampleDataOnly:true});
  if (url.pathname==="/api/meta" && req.method==="GET") return sendJson(res,200,{categories:CATEGORIES,types:TYPES,budgets:BUDGETS,sampleDataOnly:true});
  if (url.pathname==="/api/transactions" && req.method==="GET"){
    const f={month:url.searchParams.get("month")||undefined,type:url.searchParams.get("type")||undefined,category:url.searchParams.get("category")||undefined,query:url.searchParams.get("q")||undefined};
    return sendJson(res,200,{transactions:filterTransactions(transactions,f),sampleDataOnly:true});
  }
  if (url.pathname==="/api/summary" && req.method==="GET") return sendJson(res,200,{summary:summarize(transactions,url.searchParams.get("month")||undefined),sampleDataOnly:true});
  if (url.pathname==="/api/transactions" && req.method==="POST") return readJson(req,res,(d)=>{const r=addTransaction(d);sendJson(res,r.ok?201:422,r);});
  const del = url.pathname.match(/^\/api\/transactions\/(TXN-\d+)$/);
  if (del && req.method==="DELETE"){const r=deleteTransaction(del[1]);return sendJson(res,r.ok?200:404,r);}
  sendJson(res,404,{error:"Not found."});
});
if (require.main===module) server.listen(PORT,()=>console.log(`Premium & Budget Tracker at http://localhost:${PORT}`));
module.exports=server;
