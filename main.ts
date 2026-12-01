import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
import{join}from'node:path';
const lex=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/gy;
const C=['= <> < > <= >=','&','+ -','* /','^'].map(s=>s.split(' '));
function J(s){return[s.charCodeAt(0)-64,+s.slice(1)];}
function K(src,L){
const ts=[...src.trimEnd().matchAll(lex)];
let i=0;
const op=()=>ts[i]?.[5]??'';
function N(){
const[,num,str,ref,word,o]=ts[i++];
if(num!==undefined)return['lit',+num];
if(str!==undefined)return['lit',str.slice(1,-1).replaceAll('""','"')];
if(ref){
const[a,b=a]=ref.replaceAll('$','').split(':');
const[c,r]=J(a),[d,s]=J(b);
const q=[Math.min(c,d),Math.min(r,s),Math.max(c,d),Math.max(r,s)];
L.push(q);
return[ref.includes(':')?'range':'ref',q];
}
if(word){
const n=word.toUpperCase();
if(op()==='('){
i++;
const args=[];
if(op()!==')'){args.push(M());while(op()===','){i++;args.push(M());}}
i++;
return['call',n,args];
}
return n==='TRUE'||n==='FALSE'?['lit',n==='TRUE']:['name'];
}
if(o==='('){const a=M();i++;return a;}
return['un',o,N()];
}
function M(p=0){
let a=N();
while(op()==='%'){i++;a=['un','%',a];}
for(let o=op(),k=C.findIndex(l=>l.includes(o));k>=p;o=op(),k=C.findIndex(l=>l.includes(o))){
i++;a=['bin',o,a,M(k+1)];
}
return a;
}
return M();
}
class ac extends Error{}
const bad=(code='#VALUE!')=>{throw new ac(code);};
const F=(n)=>Number.isFinite(n)?n:bad('#NUM!');
function num(v){
if(typeof v!=='string')return Number(v);
const m=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)\s*(%?)\s*$/i.exec(v);
return m?+m[1]/(m[2]?100:1):bad();
}
function str(v){
if(v===null)return'';
if(typeof v==='number')return String(+v.toPrecision(15));
return typeof v==='boolean'?String(v).toUpperCase():v;
}
function ae(v){
if(typeof v!=='string')return!!v||Number.isNaN(v);
const s=v.toUpperCase();
return s==='TRUE'?true:s==='FALSE'?false:bad();
}
const P=(v)=>typeof v==='number'?0:typeof v==='string'?1:2;
function cmp(a,b){
if(a===null&&b===null)return 0;
const zero=(v)=>typeof v==='number'?0:typeof v==='string'?'':false;
a??=zero(b);b??=zero(a);
if(P(a)!==P(b))return P(a)-P(b);
const x=typeof a==='string'?a.toLowerCase():Number(a);
const y=typeof b==='string'?b.toLowerCase():Number(b);
return x<y?-1:x>y?1:0;
}
const W=(n)=>n[0]==='ref'||n[0]==='range'?n[1]:undefined;
const key=(c,r)=>32*r+c;
const floor=Math.floor;
function ad(y,m,d){
y-=+(m<=2);
const e=floor(y/400),z=y-e*400;
const doy=floor((153*(m+(m>2?-3:9))+2)/5)+d-1;
const doe=z*365+floor(z/4)-floor(z/100)+doy;
return e*146097+doe-719468;
}
function B(src){
const Q=new Map();
const A=new Map(),X=new Map();
const V=[];
for(const ab of src.split('\n')){
if(!ab)continue;
const tab=ab.indexOf('\t'),ref=ab.slice(0,tab),s=ab.slice(tab+1);
const[c,r]=J(ref),k=key(c,r);
if(s.startsWith('=')){
const L=[];A.set(k,K(s.slice(1),L));X.set(k,L);V.push([ref,k]);
}else Q.set(k,s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s);
}
const keys=[...A.keys()];
const R=new Map(keys.map(k=>[k,keys.filter(j=>X.get(k).some(([c,r,d,s])=>
c<=(j&31)&&(j&31)<=d&&r<=(j>>5)&&(j>>5)<=s))]));
for(const k of keys){
const seen=new Set();
function E(j){
if(j===k)return true;
if(seen.has(j))return false;
seen.add(j);return R.get(j).some(E);
}
if(R.get(k).some(E))Q.set(k,new ac('#CIRC!'));
}
function get(k){
if(A.has(k)&&!Q.has(k)){
try{Q.set(k,ev(A.get(k))??0);}
catch(e){if(!(e instanceof ac))throw e;Q.set(k,e);}
}
return Q.get(k)??null;
}
function D(v){if(v instanceof ac)throw v;return v;}
function*S([c,r,d,s]){
for(let y=r;y<=s;y++)for(let x=c;x<=d;x++)yield get(key(x,y));
}
function ev(n){
switch(n[0]){
case'lit':return n[1];
case'name':return bad('#NAME?');
case'ref':return D(get(key(n[1][0],n[1][1])));
case'range':return bad();
case'call':return Y(n[1],n[2]);
case'un':{
const v=ev(n[2]);
if(n[1]==='+')return v;
const x=num(v);
return n[1]==='%'?x/100:x===0?0:-x;
}
case'bin':{
const[,o,a,b]=n;
if(o==='&')return str(ev(a))+str(ev(b));
if(C[0].includes(o)){
const c=cmp(ev(a),ev(b));
return o==='='?c===0:o==='<>'?c!==0:o==='<'?c<0:o==='>'?c>0:o==='<='?c<=0:c>=0;
}
const x=num(ev(a)),y=num(ev(b));
if(o==='/'&&y===0||o==='^'&&x===0&&y<0)return bad('#DIV/0!');
if(o==='^'&&x===0&&y===0)return bad('#NUM!');
return F(o==='+'?x+y:o==='-'?x-y:o==='*'?x*y:o==='/'?x/y:Math.pow(x,y));
}
}
}
function Y(f,a){
const n=a.length,v=(i)=>ev(a[i]),i=(j)=>Math.trunc(num(v(j)));
const T=(lo,hi=lo)=>{if(n<lo||n>hi)bad();};
const box=(j)=>W(a[j])??bad();
switch(f){
case'SUM':case'AVERAGE':case'MIN':case'MAX':case'COUNT':case'CONCAT':{
let s=0,h=0,m=0,t='';
const add=(x,range)=>{
if(f==='CONCAT'){t+=str(x);return;}
if(range&&typeof x!=='number')return;
const z=num(x);
if(!h||(f==='MIN'?z<m:z>m))m=z;
h++;s+=z;
};
for(const x of a){
const q=W(x);
if(q)for(const z of S(q)){
if(f==='COUNT'){if(typeof z==='number')h++;}
else add(D(z),true);
}else if(f==='COUNT'){
try{const z=ev(x);if(z!==null){num(z);h++;}}
catch(e){if(!(e instanceof ac))throw e;}
}else add(ev(x),false);
}
return f==='COUNT'?h:f==='CONCAT'?t:f==='SUM'?F(s):f==='AVERAGE'?h?F(s/h):bad('#DIV/0!'):m;
}
case'IF':T(2,3);return ae(v(0))?v(1):n===3?v(2):false;
case'INDEX':{
T(2,3);const[c,r,d,s]=box(0);
let y=i(1),x=n===3?i(2):1;
if(n===2&&r===s&&c<d){x=y;y=1;}
if(x<1||y<1)bad();
if(x>d-c+1||y>s-r+1)bad('#REF!');
return D(get(key(c+x-1,r+y-1)));
}
case'MATCH':case'VLOOKUP':{
const U=f==='VLOOKUP';T(U?3:2,U?4:3);
const z=v(0);if(z===null)bad('#N/A');
const[c,r,d,s]=box(1);
const col=U?i(2):1;
const Z=U?(n===4?+ae(v(3)):1):n===3?Math.sign(i(2)):1;
if(col<1)bad();
if(col>d-c+1)bad('#REF!');
if(!U&&c<d&&r<s)bad('#N/A');
let aa=-1,j=-1;
for(const x of S([c,r,U?c:d,s])){
j++;
if(x===null||x instanceof ac||typeof x!==typeof z)continue;
const k=cmp(x,z);
if(Z===0){if(!k){aa=j;break;}}
else if(Z===1?k<=0:k>=0)aa=j;
else break;
}
if(aa<0)bad('#N/A');
return U?D(get(key(c+col-1,r+aa))):aa+1;
}
case'LEFT':case'RIGHT':case'LEN':{
T(1,f==='LEN'?1:2);
const t=str(v(0));if(f==='LEN')return t.length;
const x=n===2?i(1):1;if(x<0)bad();
return f==='LEFT'?t.slice(0,x):x===0?'':t.slice(-x);
}
case'DATE':{
T(3);const y=i(0),m=i(1),d=i(2);
if(y<1900||y>9999)bad('#NUM!');
const p=y*12+(m-1),q=floor(p/12),s=ad(q,p-q*12+1,1)+(d-1)+25569;
return s<61||s>2958465?bad('#NUM!'):s;
}
case'YEAR':case'MONTH':case'DAY':{
T(1);const x=floor(num(v(0)));
if(x<61||x>2958465)bad('#NUM!');
const d=new Date((x-25569)*86400000);
return f==='YEAR'?d.getUTCFullYear():f==='MONTH'?d.getUTCMonth()+1:d.getUTCDate();
}
default:return bad('#NAME?');
}
}
return V.map(([ref,k])=>{
const v=get(k);
const s=v instanceof ac?v.message:typeof v==='string'?JSON.stringify(v):typeof v==='boolean'?str(v):String(v??0);
return ref+'\t'+s+'\n';
}).join('');
}
const H=process.env.MAKEFUN_INPUT_DIR??'/input';
const G=process.env.MAKEFUN_OUTPUT_DIR??'/output';
for(const id of readdirSync(H).sort()){
const text=readFileSync(join(H,id,'workbook.txt'),'utf8');
mkdirSync(join(G,id),{recursive:true});
writeFileSync(join(G,id,'values.txt'),B(text));
}
