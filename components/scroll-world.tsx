'use client';
import {useEffect,useRef} from 'react';
import {ballContact,measureStop} from './studio-crossing';
import {downChute,mix,promoFlightProgress,unit,type Point} from './hero-launch';
import {cabinetEntry} from './cabinet-flight';
import './journey.css';

export default function ScrollWorld({active,effects}:{active:boolean;effects:boolean}) {
 const host=useRef<HTMLDivElement>(null),motion=useRef(effects);
 useEffect(()=>{motion.current=effects},[effects]);
 useEffect(()=>{
  if(!active||!host.current)return;
  const root=host.current,stage=document.querySelector<HTMLElement>('.solo-hero');
  const aperture=stage?.querySelector<HTMLElement>('.hero-outlet'),lip=stage?.querySelector<HTMLElement>('.hero-lip');
  const gauge=stage?.querySelector<HTMLElement>('[data-orb-gauge]');
  const cabinet=document.querySelector<HTMLElement>('.promo-tv-object');
  if(!stage||!aperture||!lip||!cabinet)return;
  const orb=root.querySelector<HTMLElement>('.flight-orb')!,surface=root.querySelector<HTMLElement>('.film-ball-surface')!;
  const streak=root.querySelector<HTMLElement>('.flight-streak')!;
  const intent=document.documentElement.dataset;
  const strip=new Image();strip.onload=()=>{orb.dataset.filmReady='true'};strip.src='/hero-v84/orb23-turn.webp';
  let phase:'ready'|'flying'|'finished'='ready',frame=0,started=0,approached=false;
  let previous=scrollY,farthest=scrollY,hiddenAt=0;

  function hide(){root.style.visibility='hidden';orb.hidden=streak.hidden=true}
  function finish(){
   phase='finished';root.dataset.phase='inside-tv';root.dataset.ownsContacts='false';
   hide();cabinet!.style.removeProperty('--ingress');cancelAnimationFrame(frame);frame=0;
  }
  function reset(){
   phase='ready';approached=false;farthest=scrollY;hide();
   root.dataset.phase='drum-ready';root.dataset.ownsContacts='true';
   delete intent.heroSwipe;delete stage!.dataset.actor;delete stage!.dataset.impulse;
   cabinet!.style.removeProperty('--ingress');
   window.dispatchEvent(new Event('telecenter:journey-reset'));
  }
  function render(now:number){
   frame=0;if(phase!=='flying'||document.hidden)return;
   const width=document.documentElement.clientWidth;
   const radius=Math.min(26,Math.max(13,width*.034));
   const small=Math.min(radius,(gauge?.getBoundingClientRect().width||radius*1.5)/2);
   // Viewport measurements follow the sticky stage, resizing and browser chrome.
   const point=(el:HTMLElement):Point=>{const q=el.getBoundingClientRect();return {x:q.left,y:q.top-small}};
   const outlet=point(aperture!),chute=point(lip!),world=measureStop('tv',radius);
   if(!world){finish();return}
   const entry={x:world.x,y:world.y-scrollY};
   const clock=promoFlightProgress(now-started,motion.current);
   const axis=matchMedia('(max-width:760px)').matches?'y':'x';
   const pose=clock.chute<1?{...downChute(outlet,chute,clock.chute),hidden:0}:cabinetEntry(chute,entry,radius,clock.flight,axis);
   const r=mix(small,radius,unit(clock.flight*3));
   if(clock.flight>=.78&&!approached){approached=true;window.dispatchEvent(new Event('telecenter:tv-approach'))}
   cabinet!.style.setProperty('--ingress',String(Math.sin(Math.PI*pose.hidden)));
   if(clock.flight>=1){ballContact('tv');finish();return}
   const unobscured=!document.querySelector('dialog:modal,[role="dialog"][data-state="open"]');
   root.style.visibility=unobscured?'visible':'hidden';orb.hidden=false;stage!.dataset.actor='visible';
   root.dataset.phase=clock.chute<1?'chute':pose.hidden>0?'tv-entry':'tv-flight';
   root.dataset.radius=r.toFixed(2);root.dataset.ballX=pose.x.toFixed(2);root.dataset.worldY=(pose.y+scrollY).toFixed(2);
   orb.style.transform=`translate3d(${pose.x-r}px,${pose.y-r}px,0) scale(${r/192})`;
   const cut=pose.hidden*100;
   orb.style.clipPath=!cut?'none':axis==='y'?`inset(0 0 ${cut}% 0)`:entry.x<chute.x?`inset(0 0 0 ${cut}%)`:`inset(0 ${cut}% 0 0)`;
   surface.style.backgroundPositionX=`${Math.round(4+clock.flight*6)/12*100}%`;
   streak.hidden=clock.chute<1||pose.hidden>0||!motion.current;
   if(!streak.hidden){
    const angle=Math.atan2(pose.y-chute.y,pose.x-chute.x);
    const tail=Math.min(r*2.2,Math.max(0,Math.hypot(pose.x-chute.x,pose.y-chute.y)-r));
    streak.style.width=tail+'px';
    streak.style.transform=`translate3d(${pose.x-Math.cos(angle)*(r+tail)}px,${pose.y-Math.sin(angle)*(r+tail)}px,0) rotate(${angle}rad)`;
   }
   frame=requestAnimationFrame(render);
  }
  function launch(){
   if(phase!=='ready'||document.hidden||document.querySelector('dialog:modal,[role="dialog"][data-state="open"]'))return;
   const bounds=stage!.closest('.opening-story')?.getBoundingClientRect()??stage!.getBoundingClientRect();
   if(bounds.bottom<innerHeight*.4||bounds.top>innerHeight)return;
   phase='flying';started=performance.now();intent.heroSwipe='playing';
   root.dataset.ownsContacts='true';if(motion.current)stage!.dataset.impulse='true';
   frame=requestAnimationFrame(render);
  }
  function scroll(){
   const y=Math.max(0,scrollY);
   if(y<=2&&previous>y&&farthest>4&&phase!=='ready')reset();
   farthest=Math.max(farthest,y);
   if(y>previous+1&&!intent.heroAwaitInput)launch();
   previous=y;
  }
  function visibility(){
   if(document.hidden){hiddenAt=performance.now();cancelAnimationFrame(frame);frame=0}
   else if(phase==='flying'){if(hiddenAt)started+=performance.now()-hiddenAt;hiddenAt=0;frame=requestAnimationFrame(render)}
  }
  addEventListener('telecenter:first-swipe',launch);addEventListener('telecenter:tv-manual',finish);
  addEventListener('scroll',scroll,{passive:true});document.addEventListener('visibilitychange',visibility);
  root.dataset.phase='drum-ready';root.dataset.ownsContacts='true';hide();
  if(intent.heroSwipe==='queued')launch();
  return()=>{
   strip.onload=null;cancelAnimationFrame(frame);hide();delete root.dataset.ownsContacts;
   removeEventListener('telecenter:first-swipe',launch);removeEventListener('telecenter:tv-manual',finish);
   removeEventListener('scroll',scroll);document.removeEventListener('visibilitychange',visibility);
   delete stage.dataset.actor;delete stage.dataset.impulse;cabinet.style.removeProperty('--ingress');
   if(intent.heroSwipe==='playing')delete intent.heroSwipe;
  };
 },[active]);
 return <div ref={host} id="ball-journey" hidden={!active} className="flight-world" aria-hidden="true">
  <i className="flight-streak" hidden/><div className="flight-orb" hidden><div className="film-ball-surface"/></div>
 </div>;
}
