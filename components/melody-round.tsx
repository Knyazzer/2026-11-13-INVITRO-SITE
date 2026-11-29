'use client';

import {useRef, useState} from 'react';
import {ArrowUpRight, Play, Square} from 'lucide-react';
import type {GameRound} from '@/lib/games/types';

type Props = {
  round: GameRound;
  busy: boolean;
  playing: boolean;
  setPlaying: (value: boolean) => void;
  onAudio: () => void;
  onError: (message: string) => void;
  submit: (action: 'answer' | 'hint', values?: {title?: string; answer?: string}) => void;
};

export default function MelodyRound({round, busy, playing, setPlaying, onAudio, onError, submit}: Props) {
  const [notes, setNotes] = useState<number | null>(null);
  const [heard, setHeard] = useState(false);
  const [title, setTitle] = useState('');
  const audio = useRef<HTMLAudioElement>(null);

  function choose(count: number) {
    if (count === notes) return;
    audio.current?.pause();
    setPlaying(false);
    setNotes(count);
    setHeard(false);
  }

  async function listen() {
    const player = audio.current;
    if (!player || notes === null) return;
    if (playing) { player.pause(); return; }
    onAudio();
    player.currentTime = 0;
    try { await player.play(); }
    catch (error) {
      if ((error as Error).name !== 'AbortError') onError('Не удалось включить звук. Нажмите ещё раз.');
    }
  }

  if (round.finished) return <p className="melody-result">{round.solved ? 'Верно!' : 'Это была мелодия'} <strong>{round.answer}</strong></p>;

  return <div className="melody-round">
    <fieldset className="game-note-bid" disabled={busy}>
      <legend>Со скольких нот угадаете?</legend>
      <div>{Array.from({length: 7}, (_, i) => i + 1).map(n =>
        <button type="button" key={n} aria-label={n+' '+(n===1?'нота':n<5?'ноты':'нот')} aria-pressed={n === notes} onClick={() => choose(n)}>{n}</button>
      )}</div>
    </fieldset>
    {notes !== null && <audio key={notes} ref={audio} src={round.clips?.[notes - 1]} preload="auto"
      onPlaying={() => { setPlaying(true); setHeard(true); onError(''); }} onEnded={() => setPlaying(false)} onPause={() => setPlaying(false)}
      onError={() => onError('Фрагмент не загрузился. Попробуйте включить его ещё раз.')}/>}
    <button type="button" data-ui-action="solid" className="melody-listen" disabled={notes === null || busy} onClick={() => void listen()}>
      {playing ? <Square size={16}/> : <Play size={16}/>} {playing ? 'Стоп' : heard ? 'Послушать ещё раз' : 'Слушать мелодию'}
    </button>
    {heard && <div className="melody-answer">
      {round.choices ? <div className="game-options"><h4>Выберите название</h4>{round.choices.map((choice, i) =>
        <button type="button" data-ui-action="option" key={choice.id} disabled={busy} onClick={() => submit('answer', {answer: choice.id})}>
          <span>0{i + 1}</span>{choice.title}<b><ArrowUpRight size={18}/></b>
        </button>)}</div> : <>
        <form onSubmit={event => { event.preventDefault(); if (!busy && title.trim()) submit('answer', {title: title.trim()}); }}>
          <label>Как называется песня?<input autoComplete="off" maxLength={200} value={title} onChange={event => setTitle(event.target.value)} placeholder="Название песни" /></label>
          <button type="submit" data-ui-action="solid" disabled={busy || !title.trim()}>Ответить</button>
        </form>
        <button type="button" data-ui-action="secondary" className="melody-hint" disabled={busy} onClick={() => submit('hint')}>Показать варианты ответа</button>
      </>}
    </div>}
  </div>;
}
