// Servidor local: sirve www/ en http://localhost:8080 y guarda vídeos grabados en videos/ (POST /save?name=x.webm)
const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'www'),out=path.join(__dirname,'videos');fs.mkdirSync(out,{recursive:true});
const host=process.env.HOST||'127.0.0.1',port=Number(process.env.PORT||8080);
const types={'.html':'text/html;charset=utf-8','.js':'text/javascript','.png':'image/png'};
http.createServer((q,r)=>{const u=new URL(q.url,'http://x');
 if(q.method==='POST'&&u.pathname==='/save'){const n=path.basename(u.searchParams.get('name')||'video.webm'),w=fs.createWriteStream(path.join(out,n));q.pipe(w);w.on('finish',()=>{r.end('ok');console.log('guardado',n)});return}
 let p=path.join(root,u.pathname==='/'?'index.html':decodeURIComponent(u.pathname));if(!p.startsWith(root)){r.statusCode=403;return r.end()}
 fs.readFile(p,(e,d)=>{if(e){r.statusCode=404;return r.end('no')}r.setHeader('Content-Type',types[path.extname(p)]||'application/octet-stream');r.end(d)})
}).listen(port,host,()=>console.log('http://'+host+':'+port));
