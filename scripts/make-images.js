// Genera imagenes del canal (pixel art estilo Minecraft). Uso: node scripts/make-images.js
const fs=require('fs'),zlib=require('zlib');
function crc(b){let c,t=[];for(let n=0;n<256;n++){c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c>>>0}let r=0xffffffff;for(const x of b)r=t[(r^x)&255]^(r>>>8);return(r^0xffffffff)>>>0}
function chunk(t,d){const l=Buffer.alloc(4);l.writeUInt32BE(d.length);const td=Buffer.concat([Buffer.from(t),d]);const c=Buffer.alloc(4);c.writeUInt32BE(crc(td));return Buffer.concat([l,td,c])}
function png(w,h,rgb){const raw=Buffer.alloc((w*3+1)*h);for(let y=0;y<h;y++){raw[y*(w*3+1)]=0;rgb.copy(raw,y*(w*3+1)+1,y*w*3,(y+1)*w*3)}
 const ih=Buffer.alloc(13);ih.writeUInt32BE(w,0);ih.writeUInt32BE(h,4);ih[8]=8;ih[9]=2;
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ih),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))])}
const hex=s=>[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)];
// avatar 16x16 (el personaje: pelo celeste, cadena dorada, chandal negro/rojo)
const K={'.':null,H:'#22d3ee',h:'#7ff0ff',S:'#e8b090',W:'#ffffff',G:'#1f7a7a',T:'#222222',M:'#a03030',B:'#111118',R:'#d4141c',Y:'#ffd23f',y:'#fff7a0'};
const AV=[
"................",
"................",
"....HHHHHHHH....",
"...HhhHHHHHHH...",
"...HHHHHHHHHH...",
"...HSSSSSSSSH...",
"...SSSSSSSSSS...",
"...SWGSSSSWGS...",
"...STSSSSSSTS...",
"...SSSSSSSSSS...",
"....SSMMMMSS....",
".....SSSSSS.....",
"..BRBYSSSSYBRB..",
"..BRBBYBBYBBRB..",
"..BRBBBYYBBBRB..",
"..BRBBBYyBBBRB.."];
const FONT={'3':["11110","00001","00001","01110","00001","00001","11110"],'2':["01110","10001","00001","00110","01000","10000","11111"],
'S':["01111","10000","10000","01110","00001","00001","11110"],'O':["01110","10001","10001","10001","10001","10001","01110"],
'A':["01110","10001","10001","11111","10001","10001","10001"],'Y':["10001","10001","01010","00100","00100","00100","00100"],
'N':["10001","11001","10101","10011","10001","10001","10001"],'W':["10001","10001","10001","10101","10101","11011","10001"],
'Ω':["01110","10001","10001","10001","01010","01010","11011"],'π':["00000","11111","01010","01010","01010","01010","01001"],
'ʎ':["00100","00100","00100","00100","01010","10001","10001"],' ':["00000","00000","00000","00000","00000","00000","00000"]};
function canvas(w,h){const b=Buffer.alloc(w*h*3);
 const o={w,h,b,px(x,y,c){if(x<0||y<0||x>=w||y>=h)return;const i=(y*w+x)*3;b[i]=c[0];b[i+1]=c[1];b[i+2]=c[2]},
 rect(x,y,ww,hh,c){for(let j=0;j<hh;j++)for(let i=0;i<ww;i++)o.px(x+i,y+j,c)},
 bg(){for(let y=0;y<h;y++){const t=y/h,a=hex('#14062e'),m=hex('#7a1fa2'),z=hex('#ff4f8b');const c=t<.6?a.map((v,i)=>v+(m[i]-v)*t/.6):m.map((v,i)=>v+(z[i]-v)*(t-.6)/.4);for(let x=0;x<w;x++)o.px(x,y,c.map(Math.round))}},
 avatar(x,y,s){AV.forEach((r,j)=>[...r].forEach((ch,i)=>{if(K[ch])o.rect(x+i*s,y+j*s,s,s,hex(K[ch]))}))},
 text(str,x,y,s,c){let cx=x;for(const ch of str){const g=FONT[ch];if(g){g.forEach((r,j)=>[...r].forEach((v,i)=>{if(v==='1')o.rect(cx+i*s,y+j*s,s,s,c)}))}cx+=6*s}},
 save(f){fs.writeFileSync(f,png(w,h,b))}};return o}
// icono 512 (+ tamanos android)
function icon(sz,round){const c=canvas(sz,sz);c.bg();const s=Math.floor(sz/16);c.avatar(Math.floor((sz-16*s)/2),Math.floor((sz-16*s)/2),s);return c}
icon(512).save('www/img/icon.png');
for(const [d,sz] of [['mdpi',48],['hdpi',72],['xhdpi',96],['xxhdpi',144],['xxxhdpi',192]]){fs.mkdirSync('icons/mipmap-'+d,{recursive:true});
 for(const n of['ic_launcher','ic_launcher_round','ic_launcher_foreground'])icon(sz).save(`icons/mipmap-${d}/${n}.png`)}
// banner 1280x720
const b=canvas(1280,720);b.bg();
b.rect(0,560,1280,160,hex('#0c0418'));for(let i=0;i<14;i++)b.rect(i*100+20,575,60,10,hex('#ff4f8b'));
b.avatar(70,150,26);
b.text('32SOSAYON',520,200,12,hex('#ffffff'));
b.text('S ʎ Ω π',520,340,10,hex('#7ff0ff'));
b.save('www/img/canal-banner.png');
console.log('imagenes ok');
