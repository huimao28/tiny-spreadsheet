import{mkdirSync as A,readdirSync as B,readFileSync as C,writeFileSync as D}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const v=x=>x&&x.e;
const[P,U,G,Q,Y,S,K]=['#VALUE!','#NUM!','#DIV/0!','#N/A','#REF!','#NAME?','#CIRC!'].map(x=>({e:x}));
const T='TRUE',F='FALSE';
const NT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const TK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_]\w*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const a=x=>[x.charCodeAt(0)-64,+x.slice(1)];
const h=x=>isFinite(x)?x:U;
const W=x=>v(x)?x:Math.trunc(x);
let M;
const u=x=>typeof x=='number'?x:x===null?0:v(x)?x:typeof x=='boolean'?+x:(M=NT.exec(x))?M[2]?+M[1]/100:+M[1]:P;
const s=x=>typeof x=='string'?x:x===null?'':v(x)?x:typeof x=='boolean'?(x?T:F):String(+x.toPrecision(15));
const b=x=>typeof x=='boolean'?x:v(x)?x:x===null?false:typeof x=='number'?x!==0:(M=x.toUpperCase())==T?true:M==F?false:P;
const z=(x,y)=>x===null?(typeof y=='number'?0:typeof y=='string'?'':false):x;
const rk=x=>typeof x=='number'?0:typeof x=='string'?1:2;
const o=(x,y)=>{x=z(x,y);y=z(y,x);const r=rk(x),t=rk(y);if(r!==t)return r<t?-1:1;if(r===1){const p=x.toLowerCase(),q=y.toLowerCase();return p<q?-1:p>q?1:0;}return x<y?-1:x>y?1:0;};
const k=(x,l,t)=>{let f=-1;for(let i=0;i<l.length;i++){const y=l[i];if(y===null||x===null||v(y)||v(x)||rk(y)!==rk(x))continue;const n=o(y,x);if(t===0){if(n===0)return i;}else if(t===1?n<=0:n>=0)f=i;else break;}return f;};
const E=Date.UTC(1899,11,30);
function parse(src){
const ts=[];let m;TK.lastIndex=0;
while(TK.lastIndex<src.length&&(m=TK.exec(src)))ts.push(m);
let i=0;const dp=new Set();
const op=x=>ts[i]?.[5]===x;
const bn=(nx,ops)=>()=>{let x=nx();while(ops.includes(ts[i]?.[5])){const o=ts[i++][5];x=['b',o,x,nx()];}return x;};
const prim=()=>{
const t=ts[i++];
if(t===undefined)return['l',0];
if(t[1]!==undefined)return['l',+t[1]];
if(t[2]!==undefined)return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]!==undefined){
const q=t[3].replaceAll('$','').split(':'),p=a(q[0]);
if(q.length<2){dp.add(p[1]*32+p[0]);return['r',p[0],p[1]];}
const w=a(q[1]),g=['g',Math.min(p[0],w[0]),Math.min(p[1],w[1]),Math.max(p[0],w[0]),Math.max(p[1],w[1])];
for(let r=g[2];r<=g[4];r++)for(let c=g[1];c<=g[3];c++)dp.add(r*32+c);
return g;
}
if(t[4]!==undefined){
const w=t[4].toUpperCase();
if(!op('('))return w===T?['l',true]:w===F?['l',false]:['x'];
i++;const q=[];
if(!op(')')){q.push(cmp());while(op(',')){i++;q.push(cmp());}}
if(op(')'))i++;
return['f',w,q];
}
if(t[5]==='('){const e=cmp();if(op(')'))i++;return e;}
return['l',0];
};
const un=()=>{let x=op('-')||op('+')?['n',ts[i++][5],un()]:prim();while(op('%')){i++;x=['p',x];}return x;};
const cmp=bn(bn(bn(bn(bn(un,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
const tree=cmp();tree.deps=dp;return tree;
}
function wb(t){
const cells=new Map(),fr=[];
for(const line of t.split('\n')){
if(!line)continue;
const i=line.indexOf('\t'),ref=line.slice(0,i),x=line.slice(i+1),[c,r]=a(ref);
cells.set(r*32+c,x[0]==='='?(fr.push(ref),parse(x.slice(1))):x[0]==="'"?x.slice(1):x===T?true:x===F?false:/^-?\d+(\.\d+)?$/.test(x)?+x:x);
}
const fs=[...cells.values()].filter(Array.isArray);
const circ=new Set();
for(const f of fs){
const seen=new Set(),st=[...f.deps];
while(st.length){
const k=st.pop(),g=cells.get(k);
if(g===f){circ.add(f);break;}
if(g&&Array.isArray(g)&&!seen.has(g)){seen.add(g);for(const h of g.deps)st.push(h);}
}
}
const get=(c,r)=>{
const x=cells.get(r*32+c);
if(x===undefined)return null;
if(!Array.isArray(x))return x;
if(circ.has(x))return K;
if(x.v===undefined)x.v=ev(x)??0;
return x.v;
};
const q=n=>n[0]==='g'?n:n[0]==='r'?['g',n[1],n[2],n[1],n[2]]:null;
const g=y=>{const o=[];for(let r=y[2];r<=y[4];r++)for(let c=y[1];c<=y[3];c++)o.push(get(c,r));return o;};
const m=a=>{
const o=[];
for(const n of a){
const y=q(n);
if(y){for(const w of g(y)){if(v(w))return w;if(typeof w=='number')o.push(w);}}
else{const w=u(ev(n));if(v(w))return w;o.push(w);}
}
return o;
};
const N=n=>W(u(ev(n)));
function side(a,l){
if(a.length<1||a.length>2)return P;
const t=s(ev(a[0]));if(v(t))return t;
const n=a.length===2?N(a[1]):1;if(v(n))return n;
if(n<0)return P;
return l?t.slice(0,n):n===0?'':t.slice(-n);
}
function part(a,k){
if(a.length!==1)return P;
let n=u(ev(a[0]));if(v(n))return n;
n=Math.floor(n);
if(n<61||n>2958465)return U;
const w=new Date(E+n*864e5);
return k===0?w.getUTCFullYear():k===1?w.getUTCMonth()+1:w.getUTCDate();
}
const ns=(a,f)=>{const x=m(a);if(v(x))return x;let n=0;for(const y of x)n+=y;return f?x.length?h(n/x.length):G:h(n);};
const ex=(a,f)=>{const x=m(a);if(v(x))return x;let n=x.length?x[0]:0;for(const y of x)if(f?y>n:y<n)n=y;return n;};
const J={
SUM:a=>ns(a,0),
AVERAGE:a=>ns(a,1),
MIN:a=>ex(a,0),
MAX:a=>ex(a,1),
COUNT:a=>{let n=0;for(const x of a){const y=q(x);if(y){for(const w of g(y))if(typeof w=='number')n++;}else{const w=ev(x);if(typeof w=='number')n++;else if(typeof w=='boolean'||(typeof w=='string'&&!v(u(w))))n++;}}return n;},
IF:a=>{
if(a.length<2||a.length>3)return P;
const x=b(ev(a[0]));if(v(x))return x;
return x?ev(a[1]):a.length===3?ev(a[2]):false;
},
VLOOKUP:a=>{
if(a.length<3||a.length>4)return P;
const x=ev(a[0]);if(v(x))return x;if(x===null)return Q;
const y=q(a[1]);if(!y)return P;
const j=N(a[2]);if(v(j))return j;
const w=a.length===4?b(ev(a[3])):true;if(v(w))return w;
if(j<1)return P;
if(j>y[3]-y[1]+1)return Y;
const r=k(x,g([0,y[1],y[2],y[1],y[4]]),w?1:0);
return r<0?Q:get(y[1]+j-1,y[2]+r);
},
INDEX:a=>{
if(a.length<2||a.length>3)return P;
const y=q(a[0]);if(!y)return P;
let j=N(a[1]);if(v(j))return j;
let w=1;
if(a.length===3){w=N(a[2]);if(v(w))return w;}
else if(y[2]===y[4]&&y[3]>y[1]){w=j;j=1;}
if(j<1||w<1)return P;
if(j>y[4]-y[2]+1||w>y[3]-y[1]+1)return Y;
return get(y[1]+w-1,y[2]+j-1);
},
MATCH:a=>{
if(a.length<2||a.length>3)return P;
const x=ev(a[0]);if(v(x))return x;if(x===null)return Q;
const y=q(a[1]);if(!y)return P;
let t=1;
if(a.length===3){t=N(a[2]);if(v(t))return t;t=Math.sign(t);}
if(y[2]!==y[4]&&y[1]!==y[3])return Q;
const r=k(x,g(y),t);
return r<0?Q:r+1;
},
CONCAT:a=>{let w='';for(const n of a){const y=q(n);const z=y?g(y):[ev(n)];for(const x of z){const t=s(x);if(v(t))return t;w+=t;}}return w;},
LEFT:a=>side(a,1),
RIGHT:a=>side(a,0),
LEN:a=>{if(a.length!==1)return P;const t=s(ev(a[0]));return v(t)?t:t.length;},
DATE:a=>{
if(a.length!==3)return P;
const p=a.map(N),e=p.find(v);if(e)return e;
const y=p[0],n=p[1],w=p[2];
if(y<1900||y>9999)return U;
const x=(Date.UTC(y,n-1,w)-E)/864e5;
return x<61||x>2958465||x!==x?U:x;
},
YEAR:a=>part(a,0),
MONTH:a=>part(a,1),
DAY:a=>part(a,2),
};
function bin(op,p,w){
if(op==='&'){const x=s(p);if(v(x))return x;const y=s(w);return v(y)?y:x+y;}
if('=<>'.includes(op[0])){
if(v(p))return p;if(v(w))return w;
const y=o(p,w);
return op==='='?y===0:op==='<>'?y!==0:op==='<'?y<0:op==='>'?y>0:op==='<='?y<=0:y>=0;
}
const x=u(p);if(v(x))return x;
const y=u(w);if(v(y))return y;
if(op==='/')return y===0?G:h(x/y);
if(op==='^'){
if(x===0&&y===0)return U;
if(x===0&&y<0)return G;
const z=x**y;
return z!==z?U:h(z);
}
return h(op==='+'?x+y:op==='-'?x-y:x*y);
}
function ev(n){
switch(n[0]){
case 'l':return n[1];
case 'r':return get(n[1],n[2]);
case 'g':return P;
case 'x':return S;
case 'n':{const x=ev(n[2]);if(n[1]==='+')return x;const y=u(x);return v(y)?y:y===0?0:-y;}
case 'p':{const x=u(ev(n[1]));return v(x)?x:x/100;}
case 'f':{const f=J[n[1]];return typeof f=='function'?f(n[2]):S;}
default:return bin(n[1],ev(n[2]),ev(n[3]));
}
}
const fmt=x=>typeof x=='string'?JSON.stringify(x):v(x)?x.e:x===true?T:x===false?F:String(x||0);
return fr.map(ref=>{const[c,r]=a(ref);return ref+'\t'+fmt(get(c,r))+'\n';}).join('');
}
for(const id of B(I)){A(O+'/'+id,{recursive:true});D(O+'/'+id+'/values.txt',wb(C(I+'/'+id+'/workbook.txt','utf8')));}
