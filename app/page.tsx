'use client';
import brandWordmark from '@/lib/assets/brand-invitro-ru.svg?url';
import {useEffect,useRef,useState} from 'react';
import {Play,Square,Tv,Ticket,Mail,Music2,Box} from 'lucide-react';
import {useEvent} from '@/components/event/use-event';
import Television,{Winners} from '@/components/event/television';
import './event.css';
import PromoTelevision from '@/components/promo-television';
import ScrollWorld from '@/components/scroll-world';
import StudioDirector from '@/components/studio-director';
import {useBallMotion} from '@/components/use-ball-motion';
import {radioTuningCue,radioTuningDuration,installRadioAudioUnlock,radioAudioContext} from '@/lib/radio-tuning';
import {liveRadioUrl,receiverPlayback,type ReceiverState} from '@/lib/receiver-playback';
import RegistrationCounter from '@/components/lottery/registration-counter';
import CinemaHero from '@/components/cinema-hero';
import InlineGames from '@/components/inline-games';
import RadioDial from '@/components/radio-dial';
import ParticipantPanel from '@/components/participant-panel';
import GuestGreeting from '@/components/guest-greeting';
import {Dialog,DialogContent,DialogTitle,DialogDescription} from '@/components/ui/dialog';
import {api,Participant} from '@/lib/participant/client';
import {sendBroadcast} from '@/lib/broadcast/catalog';
import {subscribeStats,Stats} from '@/lib/lottery/data';
import './participant.css';
import './broadcast-forms.css';
import './new-year.css';
import './cinema.css';
import './world-doctor.css';
import './motion-repair.css';
import './motion65.css';
import './motion68.css';
import './motion69.css';
import './motion70.css';
import './motion71.css';
import './motion72.css';
import './motion73.css';
import './kv-stage.css';
import './kv-studio.css';
import './opening-story.css';
import Ticket3D from '@/components/ticket-3d';
import ContactPanel from '@/components/contact-panel';
import SnowLayer from '@/components/snow-layer';
export default function Home(){const {config,mode,scene,preview}=useEvent();const [ballMotion,toggleBallMotion,motionReady]=useBallMotion();const dock=useRef<HTMLElement>(null);const [profile,setProfile]=useState<Participant|null>(null),[panel,setPanel]=useState(''),[radioState,setRadioState]=useState<ReceiverState>('idle'),[sound,setSound]=useState(false),[notice,setNotice]=useState(''),[stats,setStats]=useState<Stats|null>(null),[requested,setRequested]=useState(false),[busy,setBusy]=useState(false);const audio=useRef<HTMLAudioElement>(null),video=useRef<HTMLVideoElement>(null),requestId=useRef(''),tuningTimer=useRef<ReturnType<typeof setTimeout>|null>(null),cancelTuning=useRef<(()=>void)|null>(null);
const stream=liveRadioUrl(config.radioUrl), enabled=mode!=='live'&&scene.blocks.radio;
const [radioTuning,setRadioTuning]=useState(false);
const receiver=useRef<ReturnType<typeof receiverPlayback>|null>(null);
const playing=radioState==='playing',radioBlocked=radioState==='blocked',radioActive=playing||radioState==='starting';
useEffect(()=>installRadioAudioUnlock(),[]);
useEffect(()=>{
 const player=audio.current;
 if(!player||!enabled)return;
 const radio=receiverPlayback(player,stream,radioAudioContext,setRadioState);
 receiver.current=radio;
 return()=>{receiver.current=null;radio.dispose();endTuning();};
},[enabled,stream]);
useEffect(()=>{
 const el=dock.current,site=el?.closest<HTMLElement>('.ny-site');if(!el||!site)return;
 const measure=()=>{const reserve=el.getBoundingClientRect().height+(parseFloat(getComputedStyle(el).bottom)||0)+8;site.style.setProperty('--kv-dock-reserve',Math.ceil(reserve)+'px')};
 measure();const observer=new ResizeObserver(measure);observer.observe(el);window.addEventListener('resize',measure);
 return()=>{observer.disconnect();window.removeEventListener('resize',measure);};
},[]);
useEffect(()=>{void api().then(setProfile).catch(()=>{});return subscribeStats(setStats,()=>{})},[]);

useEffect(()=>{if(radioState==='error'||radioState==='blocked')endTuning()},[radioState]);

function endTuning(){
 if(tuningTimer.current)clearTimeout(tuningTimer.current);
 tuningTimer.current=null;cancelTuning.current?.();cancelTuning.current=null;
 document.querySelector<HTMLElement>('#radio .kv-radio')?.style.removeProperty('--tuning-signal');
 setRadioTuning(false);
}
function stop(){endTuning();receiver.current?.stop()}
function focusAudio(){stop();if(video.current)video.current.muted=true;setSound(false)}
function toggleRadio(){
 if(radioActive){stop();return}
 document.querySelectorAll('audio').forEach(a=>{if(a!==audio.current)a.pause()});
 if(video.current)video.current.muted=true;setSound(false);
 endTuning();
 setRadioTuning(true);
 const dial=document.querySelector<HTMLElement>('#radio .kv-radio');
 cancelTuning.current=radioTuningCue(level=>dial?.style.setProperty('--tuning-signal',level.toFixed(3)));
 receiver.current?.start(true,radioTuningDuration);
 tuningTimer.current=setTimeout(endTuning,radioTuningDuration);
}
function filmSound(){const on=!sound;if(on){stop();}if(video.current)video.current.muted=!on;setSound(on)}
function toOrders(){document.getElementById('orders')?.scrollIntoView({behavior:'smooth'})}
return <div className={'ny-site '+(!scene.blocks.hero?'without-hero':'')} data-ball-motion={ballMotion?'on':'off'}><audio key={enabled?stream:'radio-off'} ref={audio} preload="none"/><StudioDirector motion={ballMotion} tv={mode==='before'&&scene.blocks.promo}/><ScrollWorld active={motionReady&&mode==='before'&&scene.blocks.hero&&scene.blocks.promo} effects={ballMotion}/>{preview&&<div className="event-preview-note">Предпросмотр · изменения не опубликованы</div>}
<header className="ny-header"><a href="#home" className="ny-brand" aria-label="Новогодний телецентр ИНВИТРО"><img className="brand-wordmark" src={brandWordmark} alt="ИНВИТРО" width="1018" height="150"/></a><nav aria-label="Основное меню">
 {scene.blocks.tickets&&<button type="button" onClick={()=>setPanel('account')}>Мой билет</button>}
 {scene.blocks.promo&&<a href="#promo">Эфир</a>}
 {enabled&&<a href="#radio">Радио</a>}
 {scene.blocks.games&&<a href="#games">Зимние игры</a>}
</nav></header>
<SnowLayer/><main><div className={mode==='before'&&scene.blocks.hero&&scene.blocks.promo?'opening-story':''}><div className="opening-stage">{scene.blocks.hero&&<CinemaHero showTicket={mode!=='before'} allowFullMotion={ballMotion} title={scene.title} intro={scene.intro} mode={mode} onTicket={()=>mode==='before'?setPanel('account'):document.getElementById('promo')?.scrollIntoView({behavior:'smooth'})}/>}
{scene.blocks.promo&&<section className="ny-section ny-promo" id="promo"><div className="ny-promo-head"><div><span className="ny-kicker">{mode==='before'?'':mode==='live'?'МЫ В ЭФИРЕ':'ПОВТОР ШОУ'}</span><h2 style={{whiteSpace:'pre-line'}}>{scene.mediaTitle}</h2></div><div><p>{scene.mediaText}</p></div></div>{mode==='before'?<PromoTelevision src={config.opener} videoRef={video} sound={sound} onSound={filmSound}/>:<Television config={config} mode={mode} onAudio={focusAudio} onGreeting={()=>setPanel('greeting')}/>}</section>}
</div></div>
{scene.blocks.tickets&&<section className="ny-section ny-ticket-section" id="tickets" aria-labelledby="ticket-title">
  <div className="ticket-info">
    <h2 id="ticket-title">ВАШ БИЛЕТ</h2>
    {scene.ticketText&&<p style={{whiteSpace:'pre-line'}}>{scene.ticketText}</p>}
    <div className="ticket-actions">
      <button data-ui-action="accent" className="ny-button" onClick={()=>setPanel('account')}>Ваш билет <Ticket size={18}/></button>
      <details><summary data-ui-action="disclosure">Как выберут победителя?</summary><p>У каждого билета одинаковый шанс на выигрыш. В отдельной рубрике прямого эфира ведущий и один из топ-менеджеров ИНВИТРО вместе определят выигрышный номер.</p></details>
    </div>
  </div>
  <figure className="ticket-print">
    {!profile?.number&&<figcaption>Пример билета</figcaption>}
    <Ticket3D number={profile?.number||'07428'} name={profile?.number ? profile.name : ''}/>
  </figure>
  <div className="ny-counter ticket-count">
    <RegistrationCounter count={stats?.registeredTickets??null} ticketDisplay/>
    <div className="ticket-count-status">{stats
      ? <><span>{stats.registeredParticipants?.toLocaleString('ru-RU')??'—'} сотрудников · {stats.registeredTickets.toLocaleString('ru-RU')} билетов</span><span>{stats.registrationOpen?'Регистрация открыта':'Регистрация пока закрыта'}</span></>
      : <span>Подключаем счётчик…</span>}
    </div>
  </div>

</section>}
{scene.blocks.winners&&<Winners config={config}/>}
{scene.blocks.radio&&mode!=='live'&&<div className="receiver-rail"><section className="ny-section ny-radio" id="radio" aria-labelledby="radio-section-title">
 <div className="ny-section-heading"><h2 id="radio-section-title">{/^ИНВИТРО\s*FM$/i.test(scene.radioTitle.trim())?'Новогоднее радио':scene.radioTitle}</h2><p>{scene.radioText}</p></div>
 <div className="ny-radio-object"><RadioDial playing={radioActive} tuning={radioTuning}/>
  <div className="receiver-controls" role="group" aria-label="Управление ИНВИТРО FM">
   <button data-ui-action="solid" type="button" className="receiver-play" title={radioActive?'Остановить радио':'Включить радио'} onClick={toggleRadio} aria-pressed={playing}>{radioActive?<Square/>:<Play/>}<span>{radioActive?'Стоп':radioBlocked?'Включить звук':'Слушать'}</span></button>
   <button data-ui-action="secondary" type="button" aria-label="Передать привет" title="Передать привет" onClick={()=>setPanel('greeting')}><Mail/><span className="ui-full-label">Передать привет</span><span className="ui-short-label" aria-hidden="true">Привет</span></button>
   {scene.blocks.orders&&<button data-ui-action="secondary" type="button" aria-label="Заказать песню" title="Заказать песню" onClick={toOrders}><Music2/><span className="ui-full-label">Заказать песню</span><span className="ui-short-label" aria-hidden="true">Песня</span></button>}
  </div>
  <div className="receiver-status" role="status">{radioBlocked?'Нажмите «Включить звук», чтобы услышать эфир.':radioState==='error'?'Не удалось подключиться. Нажмите «Слушать», чтобы попробовать ещё раз.':playing?'В эфире':''}</div>
 </div>
</section></div>}
{scene.blocks.orders&&<section className="ny-section ny-orders" id="orders" aria-labelledby="orders-title"><header className="orders-heading"><h2 id="orders-title" style={{whiteSpace:'pre-line'}}>{scene.ordersTitle}</h2><p>{scene.ordersText}</p></header><div className="orders-art"><div className="ny-record kv-order-deck" aria-hidden="true">{ballMotion?<video src="/games-v2/pelsh-loop.mp4" poster="/games-v2/pelsh.webp" muted autoPlay loop playsInline preload="none"/>:<img src="/games-v2/pelsh.webp" alt=""/>}<div className="order-grooves"/></div></div><div className="ny-request">{requested?<div role="status"><span className="ny-kicker">ЗАЯВКА ПРИНЯТА</span><h3>Песня — у редактора.</h3><p>Команда радио выберет заявки для эфира.</p><button data-ui-action="solid" className="ny-button" onClick={()=>{setRequested(false);requestId.current=''}}>Заказать ещё</button></div>:<form onSubmit={async e=>{e.preventDefault();setBusy(true);setNotice('');const form=new FormData(e.currentTarget);form.set('id',requestId.current ||=crypto.randomUUID());form.set('kind','greeting');form.set('recipient','Редактор радио');form.set('body',String(form.get('body')||'Заказ песни'));try{await sendBroadcast(form);setRequested(true)}catch(e){setNotice((e as Error).message)}finally{setBusy(false)}}}><label>Исполнитель и песня<input name="track" placeholder="Что поставить для Вас?" required maxLength={200}/></label><label>Ваше имя<input name="name" defaultValue={profile?.name||''} placeholder="Имя и фамилия" required minLength={2} maxLength={120}/></label><label>Кому посвящаете?<input name="body" placeholder="Коллеге, команде или всем сразу" maxLength={600}/></label><label className="ny-consent"><input type="checkbox" name="consent" value="true" required/>Разрешаю использовать заявку в корпоративном эфире.</label><button data-ui-action="accent" className="ny-button orange" disabled={busy}>{busy?'Отправляем…':'Заказать песню'} <Music2 size={18}/></button></form>}</div></section>}
{scene.blocks.games&&<InlineGames title={scene.gamesTitle} profile={profile} onProfile={setProfile} onAudio={focusAudio} onRegister={()=>setPanel('account')}/>}
<footer id="contacts" className="ny-footer"><img className="brand-wordmark" src={brandWordmark} alt="ИНВИТРО" width="1018" height="150"/><span>НОВОГОДНИЙ ТЕЛЕЦЕНТР<br/>23 декабря · 12:00 МСК</span><div className="footer-contacts"><button data-ui-action="secondary" onClick={()=>setPanel('support')}>Техническая поддержка</button><button data-ui-action="secondary" onClick={()=>setPanel('organizers')}>Команда организаторов</button><a data-ui-action="secondary" href="#home">Наверх</a></div></footer></main>
<aside ref={dock} className="ny-dock" aria-label="Управление эфиром">{mode!=='live'&&scene.blocks.radio&&<button data-ui-action="solid" onClick={()=>void toggleRadio()} aria-label={radioActive?'Остановить радио':radioBlocked?'Включить звук радио':'Включить радио'}>{radioActive?<Square size={19}/>:<Play size={19}/>}<span className="ui-full-label">{radioActive?'Стоп':radioBlocked?'Включить звук':'Радио'}</span><span className="ui-short-label" aria-hidden="true">{radioActive?'Стоп':radioBlocked?'Звук':'Радио'}</span></button>}{playing&&scene.blocks.radio&&mode!=='live'&&<div className="ny-dock-track"><img src="/favicon.svg" alt=""/><span>ИНВИТРО FM<small>В эфире</small></span></div>}<button data-ui-action="secondary" aria-label="Мой билет" onClick={()=>setPanel('account')}><Ticket size={19}/><span>Мой билет</span></button>{scene.blocks.promo&&<a data-ui-action="secondary" href="#promo"><Tv size={19}/><span>Эфир</span></a>}<button data-ui-action="secondary" type="button" className="ball-switch" disabled={!motionReady} onClick={toggleBallMotion} aria-label="Объёмные эффекты шара" aria-pressed={ballMotion} aria-controls="ball-journey" title={ballMotion?'Уменьшить эффекты движения':'Включить объёмные эффекты'}><span className="switch-glyph" aria-hidden="true"><Box size={20}/></span><span>3D</span></button></aside>
{notice&&<div className="ny-notice" role="status">{notice}<button data-ui-action="icon" aria-label="Закрыть уведомление" onClick={()=>setNotice('')}>×</button></div>}
<Dialog open={!!panel} onOpenChange={o=>{if(!o)setPanel('')}}><DialogContent className="ny-modal"><DialogTitle>{panel==='support'?'Техническая поддержка':panel==='organizers'?'Команда организаторов':panel==='greeting'?'Привет в эфир':'Ваш билет'}</DialogTitle><DialogDescription>{['support','organizers'].includes(panel)?'Оставьте вопрос и почту для ответа.':panel==='greeting'?'Поздравьте коллег — редактор передаст Ваши слова в эфир.':'Пройдите регистрацию по корпоративной почте. Билет сохранится в вашем личном кабинете.'}</DialogDescription>{['support','organizers'].includes(panel)?<ContactPanel kind={panel}/>:panel==='greeting'?<GuestGreeting profile={profile} allowPostcard={false}/>:<ParticipantPanel profile={profile} onChange={setProfile} onWalk={()=>{setPanel('');document.getElementById('games')?.scrollIntoView({behavior:'smooth'})}}/>}</DialogContent></Dialog>
</div>}
