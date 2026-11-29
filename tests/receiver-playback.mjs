import assert from 'node:assert/strict';
import {mock} from 'node:test';
import {stationUrl, alternateStationUrl, liveRadioUrl, receiverPlayback} from '../lib/receiver-playback.ts';

const settle = () => new Promise(resolve => setImmediate(resolve));
function fixture(url = stationUrl) {
  const player = Object.assign(new EventTarget(), {
    src: '', readyState:4, muted:false, paused: true, currentTime: 0, buffered: {length: 0, end: () => 0}, error: null, attempts: 0, denied: false,
    getAttribute(name) { return this[name] || null; },
    hasAttribute(name) { return Boolean(this[name]); },
    removeAttribute(name) { this[name] = ''; },
    play() {
      this.attempts++;
      if (this.denied) return Promise.reject(new DOMException('tap required','NotAllowedError'));
      this.paused = false;
      return Promise.resolve();
    },
    pause() { this.paused = true; }, load() {}
  });
  const gate = {gain: {value: 1}, connect() {}, disconnect() {}};
  const ctx = {state: 'running', resume: async () => {}, createGain: () => gate,
    createMediaElementSource: () => ({connect: () => gate, disconnect() {}})};
  const states = [];
  const radio = receiverPlayback(player,url,() => ctx,state => states.push(state));
  return {player,gate,radio,states,ctx};
}

assert.equal(liveRadioUrl('https://m1m128.hostingradio.ru:8074/invitro.m1m128.mp3'),stationUrl);
{
  const {player,gate,radio,states} = fixture();
  radio.preload();
  assert.equal(player.src,stationUrl); assert.equal(player.attempts,0);
  radio.warm(); await settle();
  assert.equal(gate.gain.value,0); assert.equal(player.paused,false); assert.deepEqual(states,[]);
  radio.start(); await settle();
  assert.equal(gate.gain.value,1); assert.equal(states.at(-1),'playing'); assert.equal(player.src,stationUrl);
  const count=player.attempts; radio.start(); assert.equal(player.attempts,count);
  radio.stop(); radio.gesture(); await settle();
  assert.equal(player.paused,true); assert.equal(states.at(-1),'idle');
  radio.dispose();
}
{
  const {player,radio,states}=fixture('https://custom.example/live');
  radio.warm(); assert.equal(player.attempts,0);
  player.denied=true; radio.start(); await settle();
  assert.equal(states.at(-1),'blocked'); assert.ok(!states.includes('playing'));
  player.denied=false; radio.gesture(); await settle();
  assert.equal(states.at(-1),'playing'); assert.equal(player.src,'https://custom.example/live');
  player.error={code:2}; player.dispatchEvent(new Event('error')); await settle();
  assert.equal(states.at(-1),'playing'); assert.equal(player.src,'https://custom.example/live');
  player.dispatchEvent(new Event('error')); assert.equal(states.at(-1),'error');
  radio.dispose();
}
{
  const {player,radio,states} = fixture();
  let delayed;
  player.play=()=>new Promise(resolve=>{delayed=resolve;});
  radio.start(); radio.stop(); delayed(); await settle(); assert.equal(states.at(-1),'idle');
  radio.dispose();
}
// Simulate a slow but healthy start, a true stall, and a delayed completion from
// the superseded source. Timers advance deterministically without network I/O.
{
  mock.timers.enable({apis:['setTimeout']});
  try {
    const {player,radio,states}=fixture();
    const pending=[];
    player.play=()=>{player.paused=false;return new Promise(resolve=>pending.push(resolve));};
    let buffered=0;
    player.buffered={length:1,end:()=>buffered};
    radio.start();
    mock.timers.tick(12001);
    assert.equal(states.at(-1),'starting'); assert.equal(player.src,stationUrl);
    buffered=3;
    mock.timers.tick(12999); // 25 seconds, audio is still arriving
    assert.equal(player.src,stationUrl);
    mock.timers.tick(25000); // 25 seconds with no progress
    assert.equal(player.src,alternateStationUrl);
    pending[0](); await settle(); assert.equal(states.at(-1),'starting');
    pending[1](); await settle(); assert.equal(states.at(-1),'playing');
    player.dispatchEvent(new Event('waiting')); mock.timers.tick(10000);
    player.dispatchEvent(new Event('waiting')); mock.timers.tick(15000);
    assert.equal(states.at(-1),'error');
    radio.start(true); assert.equal(player.src,stationUrl);
    radio.stop(); mock.timers.tick(60000); assert.equal(states.at(-1),'idle');
    radio.dispose();
  } finally {mock.timers.reset();}
}
{
  const {player,radio,states}=fixture();
  let first=true;
  player.play=()=>{if(first){first=false;return Promise.reject(new Error('network'));}player.paused=false;return Promise.resolve();};
  radio.start(true); await settle();
  assert.equal(states.at(-1),'playing'); assert.equal(player.src,alternateStationUrl);
  radio.dispose();
}
console.log('PASS: pre-roll, impact, autoplay policy, slow buffering, two-route recovery, custom station retry, cancellation, stalled playback and late completion.');

// A trusted Play starts loading immediately. The search cue owns the first
// second, then the same media element becomes audible without another click.
{
 mock.timers.enable({apis:['setTimeout']});
 try {
  const {player,radio,states}=fixture();
  radio.start(true,1100);await settle();
  assert.equal(player.attempts,1);assert.equal(player.muted,true);
  assert.equal(states.at(-1),'starting');
  mock.timers.tick(1100);
  assert.equal(player.muted,false);assert.equal(states.at(-1),'playing');
  radio.stop();radio.start(true,1100);await settle();radio.stop();
  mock.timers.tick(1100);assert.equal(states.at(-1),'idle');assert.equal(player.paused,true);
  radio.dispose();
 } finally {mock.timers.reset();}
}
console.log('PASS: Play, frequency search, audible stream and cancellation during search.');
