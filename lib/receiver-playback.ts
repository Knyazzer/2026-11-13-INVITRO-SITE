export const stationUrl = 'https://m1m128.hostingradio.ru/invitro.m1m128.mp3';
export const alternateStationUrl = 'https://m1m128.hostingradio.ru:8074/invitro.m1m128.mp3';

export function liveRadioUrl(configured: string) {
  return !configured || configured === alternateStationUrl ? stationUrl : configured;
}

export type ReceiverState = 'idle' | 'starting' | 'playing' | 'blocked' | 'error';

export function receiverPlayback(player: HTMLAudioElement, url: string, getContext: () => AudioContext | null,
                                 report: (state: ReceiverState) => void) {
  let context: AudioContext | null = null;
  let gain: GainNode | null = null;
  let source: MediaElementAudioSourceNode | null = null;
  let state: ReceiverState = 'idle', generation = 0, warming = false, wanted = false;
  let retry = false, selected = url;
  let timeout: ReturnType<typeof setTimeout> | undefined;
  let prelude: ReturnType<typeof setTimeout> | undefined;

  function update(next: ReceiverState) {
    if (state !== next) { state = next; report(next); }
  }

  function clearWatch() {
    clearTimeout(timeout);
    timeout = undefined;
  }

  function setSource() {
    if (player.getAttribute('src') === selected && !player.error) return;
    player.src = selected;
  }

  function preload() {
    if (state === 'idle') { player.preload = 'auto'; setSource(); }
  }

  function warm() {
    if (wanted || warming || state !== 'idle' || url !== stationUrl) return;
    if (!gain) {
      const ctx = getContext();
      if (!ctx) return;
      const gate = ctx.createGain();
      gate.gain.value = 0;
      player.crossOrigin = 'anonymous';
      setSource();
      try { source = ctx.createMediaElementSource(player); }
      catch { gate.disconnect(); return; }
      source.connect(gate).connect(ctx.destination);
      context = ctx; gain = gate;
    }
    setSource();
    warming = true;
    const id = generation;
    void Promise.all([context!.resume(), player.play()]).catch(() => {
      if (generation === id) warming = false;
    });
  }

  function stop(next: ReceiverState = 'idle') {
    generation++;
    clearTimeout(prelude); prelude=undefined; player.muted=false;
    clearWatch();
    warming = false;
    wanted = next === 'blocked';
    if (gain) gain.gain.value = 0;
    update(next);
    player.pause();
    player.removeAttribute('src');
    player.load();
  }

  function recover() {
    if (!wanted || state === 'blocked') return;
    if (retry) { stop('error'); return; }
    retry = true;
    selected = url === stationUrl ? alternateStationUrl : url;
    // Reopen even when reconnecting to the same custom station.
    player.src = selected;
    play();
  }

  function bufferedEnd() {
    const spans = player.buffered;
    return spans.length ? spans.end(spans.length - 1) : 0;
  }

  // Allow a slow live stream to buffer for as long as it makes progress.
  // A connection without any new audio gets one fresh route, then a real error.
  function watch(id: number) {
    clearWatch();
    const end = bufferedEnd(), position = player.currentTime;
    timeout = setTimeout(() => {
      timeout = undefined;
      if (id !== generation || !wanted) return;
      if (context && context.state !== 'running') { stop('blocked'); return; }
      if (player.currentTime > position || bufferedEnd() > end) watch(id);
      else recover();
    }, 25000);
  }

  function play() {
    const id = ++generation;
    warming = false;
    setSource();
    update('starting');
    if (gain) gain.gain.value = 1;
    watch(id);
    const resume = context && context.state !== 'running' ? context.resume() : Promise.resolve();
    void Promise.all([resume, player.play()]).then(() => {
      if (generation !== id) return;
      clearWatch();
      if (!player.paused) { if(prelude===undefined) update('playing'); }
      else stop('blocked');
    }).catch((error: Error) => {
      if (generation !== id) return;
      if (error.name === 'NotAllowedError' || (context && context.state !== 'running')) stop('blocked');
      else recover();
    });
  }

  function start(gesture = false, leadInMs = 0) {
    if (state === 'playing' || (state === 'starting' && !(gesture && context && context.state !== 'running'))) return;
    if (state !== 'starting' && state !== 'blocked') { retry = false; selected = url; }
    wanted = true;
    if(leadInMs>0){
      clearTimeout(prelude);player.muted=true;
      prelude=setTimeout(()=>{
        prelude=undefined;player.muted=false;
        if(wanted&&!player.paused&&player.readyState>=2)update('playing');
      },leadInMs);
    }
    play();
  }

  function mediaError() { if (player.error && player.hasAttribute('src')) recover(); }
  function paused() { if (player.paused && state === 'playing') stop('idle'); }
  function ended() { if (player.ended) recover(); }
  function waiting() { if (wanted && state === 'playing' && timeout === undefined) watch(generation); }
  function flowing() { if (state === 'playing') clearWatch(); }

  player.addEventListener('ended', ended);
  player.addEventListener('error', mediaError);
  player.addEventListener('pause', paused);
  player.addEventListener('waiting', waiting);
  player.addEventListener('playing', flowing);
  return {
    preload, warm, start, stop,
    gesture() { if (state === 'blocked' || (state === 'starting' && context && context.state !== 'running')) start(true); },
    background() { if (!wanted && player.hasAttribute('src')) stop(); },
    dispose() {
      player.removeEventListener('ended', ended);
      player.removeEventListener('error', mediaError);
      player.removeEventListener('pause', paused);
      player.removeEventListener('waiting', waiting);
      player.removeEventListener('playing', flowing);
      stop(); source?.disconnect(); gain?.disconnect();
    }
  };
}
