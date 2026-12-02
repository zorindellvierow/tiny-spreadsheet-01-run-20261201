import*as fs from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
const[DV,VL,RF,NM,NA,NU,CI]=['#DIV/0!','#VALUE!','#REF!','#NAME?','#N/A','#NUM!','#CIRC!'].map(e=>({e}));
const isE=v=>v?.e!==undefined;
const isN=v=>typeof v=='number',isS=v=>typeof v=='string',isB=v=>typeof v=='boolean';
const fin=x=>isFinite(x)?x:NU;
const TOK=/(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d?\d?(?::\$?[A-Z]\$?[1-9]\d?\d?)?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/g;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
function parse(s){
const ts=[...s.matchAll(TOK)];let i=0;
const op=v=>ts[i]?.[5]===v;
const bin=(n,o)=>()=>{let a=n();while(o.includes(ts[i]?.[5]))a=['b',ts[i++][5],a,n()];return a};
const prim=()=>{
const t=ts[i++];
if(t[1])return['l',+t[1]];
if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){const[p,q=p]=t[3].replaceAll('$','').split(':').map(at);return['g',{c1:Math.min(p[0],q[0]),r1:Math.min(p[1],q[1]),c2:Math.max(p[0],q[0]),r2:Math.max(p[1],q[1])},p===q]}
if(t[4]){const w=t[4].toUpperCase();if(!op('('))return w==='TRUE'?['l',true]:w==='FALSE'?['l',false]:['m',w];const a=[];for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;return['f',w,a]}
const e=cmp();i++;return e};
const un=()=>op('-')||op('+')?['n',ts[i++][5],un()]:prim();
const pc=()=>{let a=un();for(;op('%');i++)a=['p',a];return a};
const cmp=bin(bin(bin(bin(bin(pc,'^'),'*/'),'+-'),'&'),'=|<>|<|>|<=|>=');
return cmp()}
const NT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const toN=v=>isN(v)?v:v==null?0:isE(v)?v:isB(v)?v?1:0:(m=>m?m[2]?+m[1]/100:+m[1]:VL)(NT.exec(v));
const toT=v=>isS(v)?v:v==null?'':isE(v)?v:isB(v)?v?'TRUE':'FALSE':''+ +v.toPrecision(15);
const toB=v=>isB(v)?v:isE(v)?v:v==null?false:isN(v)?v!==0:({TRUE:true,FALSE:false})[v.toUpperCase()]??VL;
const rk=v=>isN(v)?0:isS(v)?1:2;
const ord=(a,b)=>{a??=isN(b)?0:isS(b)?'':false;b??=isN(a)?0:isS(a)?'':false;const x=rk(a),y=rk(b);if(x-y)return x<y?-1:1;if(x===1){a=a.toLowerCase();b=b.toLowerCase()}return a<b?-1:a>b?1:0};
const ca=(a,l,h)=>a.length>=l&&a.length<=h,sm=x=>x.reduce((s,y)=>s+y,0);
function wb(text){
const cells=new Map(),fo=[];
for(const line of text.split('\n')){
if(!line)continue;
const[ref,s]=line.split('\t'),[c,r]=at(ref),x={c,r,ref};
if(s[0]==='='){x.a=parse(s.slice(1));fo.push(x)}
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:s&&s==+s?+s:s;
cells.set(r*32+c,x)}
const ing=new Set(),selfc=new Set();
const wk=(n,f)=>{if(n[0]==='g'){const q=n[1];if(f.c>=q.c1&&f.c<=q.c2&&f.r>=q.r1&&f.r<=q.r2)selfc.add(f)}else n.forEach?.(c=>wk(c,f))};
for(const f of fo)wk(f.a,f);
const get=(c,r)=>{const x=cells.get(r*32+c);if(!x)return null;if(!x.a)return x.v;if(selfc.has(x)||ing.has(x))return CI;if(x.v==null){ing.add(x);x.v=ev(x.a)??0;ing.delete(x)}return x.v};
const rc=n=>n[0]==='g'?n[1]:null;
const co=(q,w)=>{const o=[];for(let r=q.r1;r<=q.r2;r++)for(let c=q.c1;c<q.c1+(w||q.c2-q.c1+1);c++)o.push(get(c,r));return o};
const nums=a=>{const o=[];for(const x of a){const q=rc(x);for(const v of q?co(q):[toN(ev(x))]){if(isE(v))return v;isN(v)&&o.push(v)}}return o};
const look=(v,l,t)=>{let f=-1;const rv=rk(v);for(let k=0;k<l.length;k++){const x=l[k];if(x==null||isE(x)||rk(x)!==rv)continue;const o=ord(x,v);if(!t){if(!o)return k}else if(t>0?o<=0:o>=0)f=k;else break}return f};
const side=(a,l)=>{if(!ca(a,1,2))return VL;const t=toT(ev(a[0]));if(isE(t))return t;const y=a[1]?wn(a[1]):1;if(isE(y))return y;if(y<0)return VL;return l?t.slice(0,y):y===0?'':t.slice(-y)};
const part=(a,k)=>{if(!ca(a,1,1))return VL;const y=wn(a[0]);if(isE(y))return y;if(y<61||y>2958465)return NU;const q=new Date((y-25569)*864e5);return[q.getUTCFullYear(),q.getUTCMonth()+1,q.getUTCDate()][k]};
const wn=x=>{const v=toN(ev(x));return isE(v)?v:Math.trunc(v)};
const Fs={
SUM(a){const x=nums(a);return isE(x)?x:fin(sm(x))},
AVERAGE(a){const x=nums(a);if(isE(x))return x;if(!x.length)return DV;return fin(sm(x)/x.length)},
MIN(a){const x=nums(a);return isE(x)?x:x.length?Math.min(...x):0},
MAX(a){const x=nums(a);return isE(x)?x:x.length?Math.max(...x):0},
COUNT(a){let n=0;for(const x of a){const q=rc(x);if(q){for(const v of co(q))isN(v)&&n++;continue}const v=ev(x);isN(v)||isB(v)?n++:isS(v)&&!isE(toN(v))&&n++}return n},
IF(a){if(!ca(a,2,3))return VL;const c=toB(ev(a[0]));if(isE(c))return c;return c?ev(a[1]):a[2]?ev(a[2]):false},
VLOOKUP(a){if(!ca(a,3,4))return VL;const v=ev(a[0]);if(isE(v))return v;if(v==null)return NA;const q=rc(a[1]);if(q==null)return VL;const col=wn(a[2]);if(isE(col))return col;const ap=a[3]?toB(ev(a[3])):true;if(isE(ap))return ap;if(col<1)return VL;if(col>q.c2-q.c1+1)return RF;const k=look(v,co(q,1),ap?1:0);return k<0?NA:get(q.c1+col-1,q.r1+k)},
INDEX(a){if(!ca(a,2,3))return VL;const q=rc(a[0]);if(q==null)return VL;let r=wn(a[1]);if(isE(r))return r;let c=1;if(a[2]){c=wn(a[2]);if(isE(c))return c}else if(q.r1===q.r2&&q.c2>q.c1){c=r;r=1}if(r<1||c<1)return VL;if(r>q.r2-q.r1+1||c>q.c2-q.c1+1)return RF;return get(q.c1+c-1,q.r1+r-1)},
MATCH(a){if(!ca(a,2,3))return VL;const v=ev(a[0]);if(isE(v))return v;if(v==null)return NA;const q=rc(a[1]);if(q==null)return VL;let t=1;if(a[2]){t=wn(a[2]);if(isE(t))return t;t=Math.sign(t)}if(q.r1!==q.r2&&q.c1!==q.c2)return NA;const k=look(v,co(q),t);return k<0?NA:k+1},
CONCAT(a){let s='';for(const x of a){const q=rc(x);for(const v of q?co(q):[ev(x)]){const t=toT(v);if(isE(t))return t;s+=t}}return s},
LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
LEN(a){if(!ca(a,1,1))return VL;const t=toT(ev(a[0]));return isE(t)?t:t.length},
DATE(a){if(!ca(a,3,3))return VL;const p=a.map(wn);if(p.some(isE))return p.find(isE);const[y,m,d]=p;if(y<1900||y>9999)return NU;const s=Date.UTC(y,m-1,d)/864e5+25569;return s>=61&&s<=2958465?s:NU},
YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)};
function bn(op,a,b){
if(op==='&'){const s=toT(a);if(isE(s))return s;const t=toT(b);return isE(t)?t:s+t}
if('<=>'.includes(op[0])){if(isE(a))return a;if(isE(b))return b;const o=ord(a,b);return eval('o'+(op==='='?'==':op==='<>'?'!=':op)+'0')}
const x=toN(a),y=toN(b);if(isE(x))return x;if(isE(y))return y;
if(op==='/')return y===0?DV:fin(x/y);
if(op==='^'){if(x===0)return y===0?NU:y<0?DV:0;const p=x**y;return p!==p?NU:fin(p)}
return fin(op==='+'?x+y:op==='-'?x-y:x*y)}
function ev(n){
const k=n[0];
if(k==='l')return n[1];
if(k==='g')return n[2]?get(n[1].c1,n[1].r1):VL;
if(k==='m')return NM;
if(k==='n'){const v=ev(n[2]);if(n[1]==='+')return v;const x=toN(v);return isE(x)?x:-x}
if(k==='p'){const x=toN(ev(n[1]));return isE(x)?x:x/100}
if(k==='f')return Object.hasOwn(Fs,n[1])?Fs[n[1]](n[2]):NM;
return bn(n[1],ev(n[2]),ev(n[3]))}
const fmt=v=>isE(v)?v.e:isB(v)?v?'TRUE':'FALSE':isS(v)?JSON.stringify(v):''+v;
return fo.map(x=>`${x.ref}\t${fmt(get(x.c,x.r))}\n`).join('')}
for(const id of fs.readdirSync(I)){const p=O+'/'+id;fs.mkdirSync(p,{recursive:true});fs.writeFileSync(p+'/values.txt',wb(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
