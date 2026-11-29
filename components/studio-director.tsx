'use client';
import {useEffect} from 'react';

export default function StudioDirector({motion,tv}:{motion:boolean;tv:boolean}) {
 useEffect(()=>{
  if(!tv)return;
  let fired=false;
  const reset=()=>{fired=false;document.querySelector('.promo-tv-object')?.removeAttribute('data-cue')};
  const contact=(event:Event)=>{
   if(fired||(event as CustomEvent).detail!=='tv')return;
   fired=true;
   document.querySelector('.promo-tv-object')?.setAttribute('data-cue','ball');
   window.dispatchEvent(new CustomEvent('telecenter:tv-impact',{detail:{motion}}));
  };
  window.addEventListener('telecenter:journey-reset',reset);
  window.addEventListener('telecenter:ball-contact',contact);
  return()=>{
   window.removeEventListener('telecenter:journey-reset',reset);
   window.removeEventListener('telecenter:ball-contact',contact);
  };
 },[motion,tv]);
 return null;
}
