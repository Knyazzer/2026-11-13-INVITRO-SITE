'use client';
import {useEffect,useRef,useState,type CSSProperties} from 'react';
import './radio-dial.css';
import {AGGLOMERATIONS} from '@/lib/participant/agglomerations';
import {radioTuningDuration} from '@/lib/radio-tuning';
import CabinetVolume from './cabinet-volume';

// Each label is staggered below its own numbered tick on the original glass.
const labelLayout = [
 {left:0,row:0,width:22}, {left:0,row:47,width:25}, {left:18,row:74,width:15},
 {left:21,row:0,width:32}, {left:40,row:47,width:10}, {left:44,row:74,width:22},
 {left:57,row:40,width:15}, {left:68,row:74,width:21},
 {left:69,row:0,width:31}, {left:82,row:48,width:18},
];
const stations = AGGLOMERATIONS.map((name,i) => ({
 name, x:7+i*86/9, ...labelLayout[i],
 lines:name==='Москва и Центр компетенций'?['Москва и Центр','компетенций']:
       name==='Сибирь и Дальний Восток'?['Сибирь и','Дальний Восток']:[name],
}));
const east=stations[stations.length-1].x,west=stations[0].x;
export default function RadioDial({playing=false,tuning=false,miniature=false}:{playing?:boolean;tuning?:boolean;miniature?:boolean}){
 const root=useRef<HTMLDivElement>(null),needle=useRef<HTMLDivElement>(null),plate=useRef<HTMLVideoElement>(null);
 const lastActive=useRef(-1);
 const [visible,setVisible]=useState(false),[reduced,setReduced]=useState(false),[active,setActive]=useState(-1);

 useEffect(()=>{
  const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{threshold:.1});
  if(root.current)observer.observe(root.current);
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const update=()=>setReduced(media.matches);update();media.addEventListener('change',update);
  return()=>{observer.disconnect();media.removeEventListener('change',update)};
 },[]);
 useEffect(()=>{
  const video=plate.current;if(!video)return;
  if(visible&&!reduced&&(playing||tuning)){void video.play().catch(()=>{})}else video.pause();
 },[visible,reduced,playing,tuning]);
 useEffect(()=>{
  const position=(value:number)=>{
   if(needle.current)needle.current.style.transform=`translateX(${value-50}%)`;
   const hit=stations.findIndex(s=>Math.abs(s.x-value)<2.8);
   if(hit!==lastActive.current){lastActive.current=hit;setActive(hit)}
  };
  if(!tuning){position(playing?west:east);return}
  if(reduced){position(west);return}
  let frame=0;
  const start=performance.now();
  const tick=(now:number)=>{
   const progress=Math.min((now-start)/radioTuningDuration,1);
   position(east+(west-east)*(progress*progress*(3-2*progress)));
   if(progress<1)frame=requestAnimationFrame(tick);
  };
  frame=requestAnimationFrame(tick);
  return()=>cancelAnimationFrame(frame);
 },[playing,tuning,reduced]);
 return <div ref={root} className={'radio-dial rigonda-dial kv-radio '+(playing?'is-playing':'')+(tuning?' is-tuning':'')}>
  <div className="rigonda-object">{!miniature&&<CabinetVolume instrument="radio"/>}{miniature&&Array.from({length:16},(_,i)=><span key={i} className="hero-radio-depth" style={{transform:`translateZ(${-2-i*2}px)`}} aria-hidden="true"/>)}{!miniature&&<i className="receiver-contact-point" aria-hidden="true"/>}
   <img className="rigonda-body" src="/media/radio-kv-2026.webp" alt="" width="1920" height="1080" loading="lazy"/>
   {!miniature&&<video ref={plate} className="kv-radio-plate" src="/media/radio-kv-loop.mp4" poster="/media/radio-kv-2026.webp" muted loop playsInline preload="none" aria-hidden="true"/>}
   <h3 className="rigonda-title">ИНВИТРО FM</h3>
   <div className="rigonda-glass" role="group" aria-label="Радиошкала ИНВИТРО, отметки от 01 до 10">
    <div className="kv-lamplight" aria-hidden="true"/>
    <div className="rigonda-print">
     <div className="rigonda-indices" aria-hidden="true">{stations.map((s,i)=><span key={s.name} style={{left:s.x+'%'}}>{String(i+1).padStart(2,'0')}</span>)}</div>
     <div className="rigonda-top-ticks" aria-hidden="true"/>
     <div className="rigonda-stations">{stations.map((s,i)=><div key={s.name} role="group" aria-label={String(i+1).padStart(2,'0')+' — '+s.name} className={'rigonda-station '+(playing&&active===i?'is-tuned':'')} style={{'--station-left':s.left+'%','--station-width':s.width+'%','--station-row':s.row,'--pin-offset':(s.x-s.left)/s.width*100+'%'} as CSSProperties}>
      <span className="rigonda-station-pin" aria-hidden="true"/>
      <span className="rigonda-station-name">{s.lines.map(line=><span key={line}>{line}</span>)}</span>
     </div>)}</div>
     <div className="rigonda-bottom-ticks" aria-hidden="true"/>
     <div className="rigonda-frequency" aria-hidden="true"><span>НА ОДНОЙ ВОЛНЕ</span><span>INVITRO</span><span>23 ДЕКАБРЯ · 12:00</span></div>
    </div>
    <div ref={needle} className="rigonda-needle-track" style={{transform:`translateX(${east-50}%)`}} aria-hidden="true"><span/></div>
    <div className="rigonda-front-glass" aria-hidden="true"/>
   </div>
  </div>
 </div>
}
