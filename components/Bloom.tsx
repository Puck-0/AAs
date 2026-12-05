"use client";
import {useEffect,useRef,useState,type CSSProperties,type KeyboardEvent} from "react";
import Link from "next/link";import {motion} from "motion/react";
import {T,useTx} from "@/lib/i18n";import {P,K} from "@/lib/data";import {BLOOM,NEUTRAL,KEY} from "@/lib/bloom";import {PLATE,BOUND,SECTORS,ti,enamel,type Piece} from "@/lib/bloomGeo";import {EASE,DUR} from "@/lib/motion";
// ---- one piece = titanium facets, enamel facets (shown on the active sector), grout outline and an edge highlight
const Pc=({p,c,en}:{p:Piece;c?:string;en:boolean})=><>{p.facets.map((f,i)=>{const v=ti(f.k,p.kind);return <polygon key={i} points={f.p} fill={v} stroke={v} strokeWidth=".5"/>})}
{en&&c&&p.facets.map((f,i)=>{const v=enamel(c,f.k,p.kind);return <polygon key={"e"+i} className="bp-en" points={f.p} fill={v} stroke={v} strokeWidth=".5"/>})}
<polygon points={p.outline} className="bp-ol"/>{en&&<polygon points={p.outline} className="bp-hl"/>}</>;
// ---- crystals: deterministic positions around the flower, a few adopt the active tint.
const CR=Array.from({length:28},(_,i)=>{const a=i*2.399963,r=.56+.44*((i*.618)%1);
return{l:f(50+r*52*Math.cos(a)),t:f(50+r*52*Math.sin(a)),s:f(3+(i%4)*1.3),du:16+(i*7)%14,de:-((i*3)%20),dx:((i*37)%41)-20,dy:14+(i*13)%30,tint:i%4===0}});
export default function Bloom(){
const t=useTx();
const [hover,setHover]=useState<number|null>(null),[sel,setSel]=useState<number|null>(null),[eng,setEng]=useState(false),[off,setOff]=useState(false);
const timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined),root=useRef<HTMLDivElement>(null),refs=useRef<(SVGGElement|null)[]>([]);
const active=hover??sel,S=active!==null?BLOOM[active]:null;
const rel=S?.cat?P.find(p=>p.cat===S.cat):undefined;
useEffect(()=>{const e=root.current;if(!e)return;const io=new IntersectionObserver(([x])=>setOff(!x.isIntersecting));io.observe(e);return()=>io.disconnect()},[]);
useEffect(()=>()=>clearTimeout(timer.current),[]);
const n=BLOOM.length;
function key(e:KeyboardEvent,i:number){
 if(e.key==="Enter"||e.key===" "){e.preventDefault();setSel(s=>s===i?null:i);return}
 const step=e.key==="ArrowRight"||e.key==="ArrowDown"?1:e.key==="ArrowLeft"||e.key==="ArrowUp"?-1:0;if(!step)return;
 e.preventDefault();const j=(i+step+n)%n;setSel(j);refs.current[j]?.focus()}
function go(){try{if(sel!==null)sessionStorage.setItem(KEY,String(BLOOM[sel].n));else sessionStorage.removeItem(KEY)}catch{}}
const paused=eng||sel!==null;
const heading=S?<T k={"s"+S.n}/>:<T k="ct"/>,body=S?<T k={"d"+S.n}/>:<T k="bh"/>;
return <div ref={root} className={`bloom relative grid gap-x-12 gap-y-10 lg:grid-cols-[6fr_5fr] lg:grid-rows-[auto_auto] ${off?"off":""}`}>
<div className="lg:col-start-1 lg:row-start-1 lg:self-end"><p className="eyebrow mb-8"><T k="cta2"/></p>
<h2 className="display min-h-[2.1em] text-[clamp(40px,6.6vw,108px)] lg:min-h-[3em]"><motion.span key={active??"d"} className="block" initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{duration:DUR.fast,ease:EASE}}>{heading}</motion.span></h2></div>
<div className="relative mx-auto aspect-square w-[min(86vw,540px)] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:w-full lg:max-w-[560px]" onPointerEnter={e=>{if(e.pointerType==="mouse")setEng(true)}} onPointerLeave={e=>{if(e.pointerType==="mouse")setEng(false)}}>
<div aria-hidden className="pointer-events-none absolute -inset-[12%]" style={{"--bt":S?S.t:NEUTRAL} as CSSProperties}>{CR.map((c,i)=><i key={i} className={`bc ${c.tint?"tint":""}`} style={{left:c.l+"%",top:c.t+"%",width:c.s,height:c.s,"--du":c.du+"s","--de":c.de+"s","--x":c.dx+"px","--y":c.dy+"px"} as CSSProperties}/>)}</div>
<svg viewBox="-200 -200 400 400" role="radiogroup" aria-label={t("pt")} className={`bloom-spin relative h-full w-full touch-manipulation ${paused?"paused":""}`}>
<defs>
<radialGradient id="bl-p"><stop offset="0" stopColor="#171A1F"/><stop offset="1" stopColor="#0A0B0D"/></radialGradient>
<radialGradient id="bl-c" cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#E3E7EC"/><stop offset=".55" stopColor="#8B929D"/><stop offset="1" stopColor="#2A2E35"/></radialGradient>
</defs>
<g aria-hidden><circle r="196" fill="url(#bl-p)" stroke="#2A2E35" strokeWidth=".7"/><circle r="60" fill="none" stroke="#1F2329" strokeWidth=".6"/><polygon points={PLATE} fill="#0D0F12" stroke="#050607" strokeWidth="1.2"/>
{BOUND.map((p,i)=><Pc key={i} p={p} en={false}/>)}</g>
{SECTORS.map((g,k)=>{const sv=BLOOM[k];
 if(!sv)return <g key={k} aria-hidden>{g.pieces.map((p,i)=><Pc key={i} p={p} en={false}/>)}</g>;
 const on=hover===k||(hover===null&&sel===k),isSel=sel===k;
 return <g key={k} ref={el=>{refs.current[k]=el}} role="radio" aria-checked={isSel} aria-label={t("s"+sv.n)} tabIndex={(sel??0)===k?0:-1}
  className={`bp-petal ${on?"on":""} ${isSel?"sel":""}`} style={{"--pt":sv.t,"--dx":g.dx,"--dy":g.dy} as CSSProperties}
  onPointerEnter={e=>{if(e.pointerType!=="mouse")return;clearTimeout(timer.current);timer.current=setTimeout(()=>setHover(k),70)}}
  onPointerLeave={()=>{clearTimeout(timer.current);setHover(null)}}
  onClick={()=>setSel(s=>s===k?null:k)} onKeyDown={e=>key(e,k)}>
  {g.pieces.map((p,i)=><Pc key={i} p={p} c={sv.c} en/>)}<path d={g.hit} fill="transparent"/></g>})}
<g aria-hidden><circle r="30" fill="url(#bl-c)" stroke="#040405" strokeWidth="1.2"/><circle r="22" fill="none" stroke="rgba(9,10,12,.4)" strokeWidth=".8"/>
<rect x="-12" y="-12" width="24" height="24" fill="none" stroke="rgba(9,10,12,.6)" strokeWidth="1"/><rect x="-12" y="-12" width="24" height="24" fill="none" stroke="rgba(9,10,12,.6)" strokeWidth="1" transform="rotate(45)"/></g>
</svg></div>
<div className="lg:col-start-1 lg:row-start-2 lg:self-start"><p className="lead min-h-[5.2em] text-muted" aria-hidden={!S}>{body}</p>
<p className="sr-only" aria-live="polite">{sel!==null?t("s"+BLOOM[sel].n):""}</p>
{rel&&<Link href={`/projects/${rel.slug}`} className="mt-6 inline-flex items-baseline gap-3 text-sm text-ti"><span className="eyebrow !text-[10px]"><T k="projects"/></span><T k={K(rel)+"_name"}/><span className="arrow" aria-hidden>→</span></Link>}
<div><Link href="/contact" onClick={go} className="btn mt-10"><T k="start"/></Link></div></div>
</div>}
