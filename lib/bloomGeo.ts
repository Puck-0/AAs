// Digital Bloom geometry: the site's 16-fold zellij rosette (same proportions as <Rosette/>), split into 8 interactive sectors.
// Sector j = two main kites (2j, 2j+1), the offset kite between them, and two small outer kites. The 8 offset kites that fall
// on the sector boundaries stay fixed as dividers. Every kite is cut into two facets lit from the upper left.
export const R=190;
type Pt=[number,number];
const r2=(n:number)=>Math.round(n*100)/100;
const P=(r:number,d:number):Pt=>{const a=(d-90)*Math.PI/180;return[r*Math.cos(a),r*Math.sin(a)]};
const S=(a:Pt[])=>a.map(([x,y])=>r2(x)+","+r2(y)).join(" ");
export type Facet={p:string;k:number};
export type Piece={outline:string;facets:Facet[];kind:"main"|"off"|"out"};
const LIGHT=-40;
function kite(kind:Piece["kind"],t:number,r0:number,r1:number,r2_:number,a:number):Piece{
 const i=P(r0*R,t),l=P(r1*R,t-a),o=P(r2_*R,t),rr=P(r1*R,t+a);
 const lit=(side:number)=>{const phi=t+side*72;return r2(.5+.5*Math.cos((phi-LIGHT)*Math.PI/180))};
 return{kind,outline:S([i,l,o,rr]),facets:[{p:S([i,l,o]),k:lit(-1)},{p:S([i,o,rr]),k:lit(1)}]}}
const main=(k:number)=>kite("main",22.5*k,.31,.47,.67,9.6);
const off=(k:number)=>kite("off",22.5*k+11.25,.44,.68,.91,7.4);
const out=(k:number)=>kite("out",22.5*k,.68,.8,.98,5.6);
export const PLATE=S(Array.from({length:32},(_,i)=>P((i%2?.16:.30)*R,i*11.25)));
export const BOUND=Array.from({length:8},(_,j)=>off(2*j+1));
export const SECTORS=Array.from({length:8},(_,j)=>{
 const c=45*j+11.25,[dx,dy]=P(7,c),[x1,y1]=P(.28*R,c-21),[x2,y2]=P(1.02*R,c-21),[x3,y3]=P(1.02*R,c+21),[x4,y4]=P(.28*R,c+21);
 return{pieces:[main(2*j),main(2*j+1),off(2*j),out(2*j),out(2*j+1)],dx:r2(dx)+"px",dy:r2(dy)+"px",
  hit:`M${r2(x1)} ${r2(y1)}L${r2(x2)} ${r2(y2)}A${r2(1.02*R)} ${r2(1.02*R)} 0 0 1 ${r2(x3)} ${r2(y3)}L${r2(x4)} ${r2(y4)}A${r2(.28*R)} ${r2(.28*R)} 0 0 0 ${r2(x1)} ${r2(y1)}Z`}});

// colour ramps (titanium and enamel) – computed here so the markup stays plain fills
const hex=(h:string)=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const toHex=(v:number[])=>"#"+v.map(n=>Math.max(0,Math.min(255,Math.round(n))).toString(16).padStart(2,"0")).join("");
const mix=(a:string,b:string,t:number)=>{const x=hex(a),y=hex(b);return toHex(x.map((v,i)=>v+(y[i]-v)*t))};
const GAIN={main:1,off:.7,out:.86};
export const ti=(k:number,kind:Piece["kind"])=>mix(mix("#262A31","#A9B1BC",k),"#0b0c0e",1-GAIN[kind]);
export const enamel=(c:string,k:number,kind:Piece["kind"])=>mix(mix("#000000",c,.42+.58*k),"#ffffff",kind==="main"?.04:0);
