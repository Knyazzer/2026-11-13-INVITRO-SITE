'use client';
import {useEffect,useRef,useState} from 'react';
import {Check} from 'lucide-react';
import type {Participant} from '@/lib/participant/client';
import {sendBroadcast} from '@/lib/broadcast/catalog';
import {AGGLOMERATIONS,listedAgglomeration} from '@/lib/participant/agglomerations';
import MediaInput from './media-input';
import PostcardComposer from './postcard-composer';
function GreetingAgglomeration({initial}: {initial: string}) {
 const known = listedAgglomeration(initial);
 const [choice, setChoice] = useState<string | null>(null);
 const [custom, setCustom] = useState<string | null>(null);
 const selected = choice ?? known ?? (initial ? 'other' : '');
 return <>
  <label>Укажите название агломерации
   <select name="agglomerationChoice" required value={selected} onChange={e=>setChoice(e.target.value)}>
    <option value="" disabled>Выберите агломерацию</option>
    {AGGLOMERATIONS.map(name=><option key={name}>{name}</option>)}
    <option value="other">Свой вариант</option>
   </select>
  </label>
  {selected==='other'&&<label>Название Вашей агломерации
   <input name="customAgglomeration" required maxLength={120} pattern=".*\S.*" value={custom ?? (known ? '' : initial)}
    onChange={e=>setCustom(e.target.value)} />
  </label>}
 </>;
}
export default function GuestGreeting({profile,track='',allowPostcard=true}:{profile:Participant|null,track?:string,allowPostcard?:boolean}){
 const [mode,setMode]=useState('greeting'),[name,setName]=useState(profile?.name||''),[position,setPosition]=useState(profile?.position||''),[file,setFile]=useState<File|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[saved,setSaved]=useState(false);const id=useRef('');
 useEffect(()=>{if(profile){setName(v=>v||profile.name);setPosition(v=>v||profile.position)}},[profile]);
 return <div className="guest-greeting">{allowPostcard&&<div className="greeting-tabs"><button data-ui-action="secondary" aria-pressed={mode==='greeting'} onClick={()=>setMode('greeting')}>Привет в эфир</button><button data-ui-action="secondary" aria-pressed={mode==='postcard'} onClick={()=>setMode('postcard')}>Открытка коллеге</button></div>}{mode==='postcard'?<PostcardComposer profile={profile}/>:saved?<div className="broadcast-success" role="status"><Check/><h3>Привет передан редактору!</h3><p>Поздравление сохранено для «Новогодней радиоволны». Команда отберёт сообщения для эфира.</p><button data-ui-action="secondary" className="text-link" onClick={()=>{setSaved(false);setFile(null);id.current=''}}>Передать ещё привет →</button></div>:<form className="form" onSubmit={async e=>{e.preventDefault();setBusy(true);setError('');try{const f=new FormData(e.currentTarget);id.current ||=crypto.randomUUID();f.set('id',id.current);f.set('kind','greeting');f.set('track',track);if(file)f.set('file',file);await sendBroadcast(f);setSaved(true)}catch(e){setError((e as Error).message)}finally{setBusy(false)}}}><p className="guest-note">{profile?'Рады снова слышать вас! Данные из кабинета уже заполнены.':'Передавайте приветы без регистрации. Просто представьтесь — и вы на нашей волне.'}</p><div className="broadcast-form-row"><label>ваше имя и фамилия<input name="name" value={name} onChange={e=>setName(e.target.value)} required minLength={2} maxLength={120} autoComplete="name" placeholder="Как вас представить?"/></label><label>Должность<input name="position" value={position} onChange={e=>setPosition(e.target.value)} maxLength={120} placeholder="Необязательно"/></label></div><GreetingAgglomeration initial={profile?.agglomeration||''}/><label>Кому передать привет?<input name="recipient" required minLength={2} maxLength={150} placeholder="Коллеге, команде или всем сразу"/></label>{track&&<div className="radio-request-song">ваша песня: <b>{track}</b></div>}<label>Тёплые слова<textarea name="body" maxLength={2000} required={!file} placeholder="Напишите поздравление или запишите его голосом ниже…"/></label><MediaInput onFile={setFile}/><p className="guest-note">Вложения сохраняются в закрытом разделе «Материалы для эфира». Их может открыть команда эфира.</p><label className="check-line"><input name="consent" value="true" type="checkbox" required/>Разрешаю использовать сообщение и вложение в корпоративном эфире. У меня есть право поделиться материалом.</label>{error&&<p role="alert" className="form-error">{error}</p>}<button data-ui-action="accent" className="button primary" disabled={busy}>{busy?'Передаём привет…':'Передать редактору радио'}</button></form>}</div>
}
