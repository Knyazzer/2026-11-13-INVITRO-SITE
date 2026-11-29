import assert from 'node:assert/strict';
import {cabinetEntry} from '../components/cabinet-flight.ts';
for(const w of [320,390,820,1440,2048]){
 for(const direction of [-1,1]){
 const start={x:w*(direction<0?.84:.16),y:450},rim={x:w*(direction<0?.28:.72),y:570},r=Math.min(29,w*.031);
 assert.deepEqual(cabinetEntry(start,rim,r,0,'x'),{...start,hidden:0});
 let prev={...start,hidden:0},partial=false;
 for(let i=1;i<=300;i++){
  const q=cabinetEntry(start,rim,r,i/300,'x');
  assert.ok((q.x-prev.x)*direction>0&&q.y>prev.y);
  assert.ok(Math.abs((q.x-start.x)*(rim.y-start.y)-(q.y-start.y)*(rim.x-start.x))<1e-7);
  assert.ok(q.hidden>=prev.hidden);
  if((q.x-rim.x)*direction+r<0)assert.equal(q.hidden,0);
  partial ||= q.hidden>0&&q.hidden<1;prev=q;
 }
 assert.ok(partial);assert.equal(prev.hidden,1);
 assert.ok(Math.abs(prev.x-rim.x)<=r+1.001,'No sideways overshoot on a shallow diagonal');
 }
}
for(const w of [320,390,600,760]){
 const from={x:w*.74,y:340},rim={x:w*.4,y:500},r=13;
 let previous={...from,hidden:0};
 for(let i=1;i<=300;i++){
  const q=cabinetEntry(from,rim,r,i/300,'y');
  assert.ok(q.x<previous.x&&q.y>previous.y);
  assert.ok(q.hidden>=previous.hidden);
  assert.ok(Math.abs((q.x-from.x)*(rim.y-from.y)-(q.y-from.y)*(rim.x-from.x))<1e-7);
  previous=q;
 }
 assert.equal(previous.hidden,1);
 assert.ok(Math.abs(previous.y-rim.y)<=r+1.001);
}
console.log('PASS: uninterrupted diagonal and exact side-wall occlusion at five widths, both directions');
console.log('PASS: mobile diagonal enters the top of the cabinet at four widths');
