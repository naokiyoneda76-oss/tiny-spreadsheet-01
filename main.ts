import{readdirSync as rd,readFileSync as rf,writeFileSync as wf,mkdirSync as md}from'node:fs';
import{join as J}from'node:path';
const IN=process.env.MAKEFUN_INPUT_DIR||'/input',OUT=process.env.MAKEFUN_OUTPUT_DIR||'/output';
const th=c=>{throw{e:c}},isE=v=>v&&typeof v=='object'&&'e'in v,isR=v=>Array.isArray(v),
VE='#VALUE!',NE='#NUM!',NAE='#N/A',DV='#DIV/0!',NM='#NAME?',MT=Math.trunc,MF=Math.floor,
TN=v=>typeof v=='number',TS=v=>typeof v=='string',TB=v=>typeof v=='boolean',
EPOCH=Date.UTC(1899,11,30),K=(c,r)=>c*1000+r;
function N(v){if(isR(v))th(VE);if(TN(v))return v;if(TB(v))return v?1:0;if(v===null)return 0;
if(TS(v)){let t=v.trim();const p=t.endsWith('%');if(p)t=t.slice(0,-1);
if(t!==''&&!Number.isNaN(+t))return p?+t/100:+t}th(VE)}
function T(v){if(isR(v))th(VE);if(TS(v))return v;if(v===null)return'';if(TB(v))return v?'TRUE':'FALSE';
return''+(+v.toPrecision(15))}
function Bo(v){if(isR(v))th(VE);if(TB(v))return v;if(TN(v))return v!==0;if(v===null)return false;
if(TS(v)){if(/^true$/i.test(v))return true;if(/^false$/i.test(v))return false}th(VE)}
function C(a,b){if(isR(a)||isR(b))th(VE);
if(a===null)a=b===null?false:TN(b)?0:TS(b)?'':false;
if(b===null)b=TN(a)?0:TS(a)?'':false;
const x=TN(a)?0:TS(a)?1:2,y=TN(b)?0:TS(b)?1:2;
if(x!=y)return x<y?-1:1;if(x==0)return a<b?-1:a>b?1:0;
if(x==1){const p=a.toLowerCase(),q=b.toLowerCase();return p<q?-1:p>q?1:0}return a==b?0:a?1:-1}
function BIN(o,a,b){const ci='= <> < > <= >='.split(' ').indexOf(o);
if(ci>=0){const c=C(a,b);return[c==0,c!=0,c<0,c>0,c<=0,c>=0][ci]}
if(o=='&')return T(a)+T(b);
a=N(a);b=N(b);
if(o=='+')return a+b;if(o=='-')return a-b;if(o=='*')return a*b;
if(o=='/'){if(b==0)th(DV);return a/b}
if(a==0&&b==0)th(NE);const r=Math.pow(a,b);if(!Number.isFinite(r))th(NE);return r}
let CL,MM,VIS;
function CV(k){if(k in MM)return MM[k];const ce=CL[k],w=ce&&ce[1];let v;
if(w===undefined)v=null;
else if(w[0]=='='){if(VIS[k])th('#CIRC!');VIS[k]=1;
try{v=P(w.slice(1));if(isR(v))v={e:VE}}catch(e){v=isE(e)?e:{e:NM}}delete VIS[k]}
else if(w[0]=="'")v=w.slice(1);else if(w=='TRUE'||w=='FALSE')v=w=='TRUE';
else if(/^-?\d+(\.\d+)?$/.test(w))v=+w;else v=w;
MM[k]=v;return v}
function DF(k){const v=CV(k);if(isE(v))throw v;return v}
function SCAN(g,v0,ty,vert){let cand=-1;const n=vert?g[3]-g[1]+1:g[2]-g[0]+1,co=TN(v0)?0:TS(v0)?1:2;
for(let x=0;x<n;x++){const v=CV(vert?K(g[0],g[1]+x):K(g[0]+x,g[1]));
if(v===null||isE(v)||(TN(v)?0:TS(v)?1:2)!==co)continue;const c=C(v,v0);
if(ty==0){if(c==0)return x}else{if(c>0)break;cand=x}}
return cand}
const OPS=[['<>','<=','>=','=','<','>'],['&'],['+','-'],['*','/'],['^']];
function P(s){let i=0;const c=()=>s[i],F=()=>{throw 0};
function ex(l){if(l==5)return sg();let x=ex(l+1);
for(;;){let o=null;for(const q of OPS[l])if(s.startsWith(q,i)){o=q;break}
if(!o)return x;i+=o.length;const y=ex(l+1);if(!SUP)x=BIN(o,x,y)}}
function sg(){const x=c();if(x=='-'){i++;const v=sg();return SUP?null:-N(v)}
let y=pr();while(c()=='%'){i++;if(!SUP)y=N(y)/100}return y}
function rf2(){let j=i;if(s[j]=='$')j++;let L='';
while(j<s.length&&/[A-Za-z]/.test(s[j]))L+=s[j++];
if(L.length!=1)return null;if(s[j]=='$')j++;
let r='';while(j<s.length&&s[j]>='0'&&s[j]<='9')r+=s[j++];
if(!r)return null;i=j;return[L.charCodeAt(0)-64,+r]}
function pr(){const ch=c();
if(ch=='('){i++;const x=ex(0);if(c()!=')')F();i++;return x}
if(ch=='"'){const m=/^"([^"]*)"/.exec(s.slice(i));if(!m)F();i+=m[0].length;return SUP?null:m[1]}
if(ch>='0'&&ch<='9'){const m=/^\d+(\.\d*)?/.exec(s.slice(i));i+=m[0].length;return SUP?null:+m[0]}
if(/[A-Za-z$]/.test(ch)){let j=i;if(s[j]=='$')j++;let L='';
while(j<s.length&&/[A-Za-z]/.test(s[j]))L+=s[j++];
if(s[j]=='('&&L){i=j+1;return FC(L.toUpperCase())}
const up=L.toUpperCase();
if(up=='TRUE'||up=='FALSE'){i=j;return SUP?null:up=='TRUE'}
if(L.length==1){const a=rf2();
if(a){if(c()==':'){i++;const b=rf2();if(!b)F();
return SUP?null:[a[0],a[1],b[0],b[1]]}
return SUP?null:DF(K(a[0],a[1]))}}
return SUP?null:th(NM)}
F()}
let SUP=0;
function ARG(f){const v=ex(0);
if(isR(v)){const vs=[];for(let r=v[1];r<=v[3];r++)for(let cc=v[0];cc<=v[2];cc++)vs.push(CV(K(cc,r)));
for(const x of vs)f(x,1)}
else f(v,0)}
function FC(nm){
const done=v=>{if(c()!=')')F();i++;return v};
const sep=()=>{if(c()==','){i++;return 1}return 0};
const args=()=>{if(c()!=')'){for(;;){ex(0);if(c()!=',')break;i++}}};
if(SUP){args();return done(null)}
if(!'SUM AVERAGE MIN MAX COUNT IF VLOOKUP INDEX MATCH CONCAT LEFT RIGHT LEN DATE YEAR MONTH DAY'.split(' ').includes(nm)){
SUP++;args();SUP--;if(c()!=')')F();i++;th(NM)}
if('SUM AVERAGE MIN MAX'.split(' ').includes(nm)){let s=0,cnt=0,mn=1/0,mx=-1/0;
const eat=v=>{s+=v;cnt++;if(v<mn)mn=v;if(v>mx)mx=v};
for(;;){ARG((v,r)=>{if(r){if(isE(v))throw v;if(TN(v))eat(v)}else eat(N(v))});if(!sep())break}
if(nm=='SUM')return done(s);if(nm=='AVERAGE'){if(!cnt)th(DV);return done(s/cnt)}
return done(cnt?(nm=='MIN'?mn:mx):0)}
if(nm=='COUNT'){let cnt=0;
for(;;){try{ARG((v,r)=>{if(TN(v))cnt++;else if(!r&&TB(v))cnt++;
else if(!r&&TS(v)){N(v);cnt++}})}
catch(e){let d=0;while(i<s.length){if(s[i]=='(')d++;else if(s[i]==')'){if(!d)break;d--}
else if(s[i]==','&&!d)break;i++}}
if(!sep())break}
return done(cnt)}
if(nm=='IF'){const cd=Bo(ex(0));sep();let r;const sx=()=>{SUP++;ex(0);SUP--};
if(cd){r=ex(0);if(sep())sx()}
else{sx();r=sep()?ex(0):false}
return done(r)}
if(nm=='VLOOKUP'){const v0=ex(0);sep();const g=ex(0);if(!isR(g))th(VE);sep();
const col=MT(N(ex(0))),ap=sep()?Bo(ex(0)):true;
if(v0===null)th(NAE);if(col<1)th(VE);if(col>g[2]-g[0]+1)th('#REF!');
const idx=SCAN(g,v0,ap?1:0,1);if(idx<0)th(NAE);return done(DF(K(g[0]+col-1,g[1]+idx)))}
if(nm=='INDEX'){const g=ex(0);if(!isR(g))th(VE);sep();
const row=MT(N(ex(0))),col=sep()?MT(N(ex(0))):1,h=g[3]-g[1]+1,w=g[2]-g[0]+1;
if(row<1||col<1)th(VE);if(row>h||col>w)th('#REF!');
return done(DF(K(g[0]+col-1,g[1]+row-1)))}
if(nm=='MATCH'){const v0=ex(0);sep();const g=ex(0);if(!isR(g))th(VE);
const ty=sep()?MT(N(ex(0))):1;
if(v0===null)th(NAE);
const h=g[3]-g[1]+1,w=g[2]-g[0]+1;if(h>1&&w>1)th(NAE);
const idx=SCAN(g,v0,ty,h>=w?1:0);if(idx<0)th(NAE);return done(idx+1)}
if(nm=='CONCAT'){let s='';
for(;;){ARG((v,r)=>{if(r&&isE(v))throw v;s+=T(v)});if(!sep())break}
return done(s)}
if(nm=='LEFT'||nm=='RIGHT'){const s=T(ex(0)),cnt=sep()?MT(N(ex(0))):1;
if(cnt<0)th(VE);return done(nm=='LEFT'?s.slice(0,cnt):s.slice(Math.max(0,s.length-cnt)))}
if(nm=='LEN')return done(T(ex(0)).length);
if(nm=='DATE'){const y=MT(N(ex(0)));sep();const m=MT(N(ex(0)));sep();const d=MT(N(ex(0)));
if(y<1900||y>9999)th(NE);const se=(Date.UTC(y,m-1,d)-EPOCH)/864e5;
if(se<61||se>2958465)th(NE);return done(se)}
if(nm=='YEAR'||nm=='MONTH'||nm=='DAY'){const s=MF(N(ex(0)));
if(s<61||s>2958465)th(NE);const t=new Date(EPOCH+s*864e5);
return done(nm=='YEAR'?t.getUTCFullYear():nm=='MONTH'?t.getUTCMonth()+1:t.getUTCDate())}
th(NM)}
const a=ex(0);if(i<s.length)F();return a}
function RB(text){CL={};MM={};VIS={};
for(const line of text.split('\n')){if(!line)continue;const tb=line.indexOf('\t');if(tb<0)continue;
const rs=line.slice(0,tb),m=/^([A-Z])(\d+)$/.exec(rs);if(!m)continue;
CL[K(m[1].charCodeAt(0)-64,+m[2])]=[rs,line.slice(tb+1)]}
const out=[];
for(const k in CL){const vv=CL[k];if(vv[1][0]=='='){const v=CV(+k);
out.push(vv[0]+'\t'+(isE(v)?v.e:TN(v)?''+v:TS(v)?'"'+v+'"':TB(v)?(v?'TRUE':'FALSE'):'0'))}}
return out.join('\n')+(out.length?'\n':'')}
for(const id of rd(IN))try{md(J(OUT,id),{recursive:true});
wf(J(OUT,id,'values.txt'),RB(rf(J(IN,id,'workbook.txt'),'utf8')))}catch(e){}
