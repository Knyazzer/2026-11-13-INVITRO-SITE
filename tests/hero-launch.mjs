import assert from 'node:assert/strict';
import {downChute,line,promoFlightProgress} from '../components/hero-launch.ts';
const mouth={x:220,y:150},lip={x:204,y:195},face={x:112,y:550};
assert.deepEqual(downChute(mouth,lip,0),mouth);
assert.deepEqual(downChute(mouth,lip,1),lip);
assert.deepEqual(line(lip,face,0),lip);
assert.deepEqual(line(lip,face,1),face);
for(let i=0;i<=100;i++){
 const q=line(lip,face,i/100);
 assert.ok(Math.abs((q.x-lip.x)*(face.y-lip.y)-(q.y-lip.y)*(face.x-lip.x))<1e-8);
}
for(const fullMotion of [true,false]){
 const start=promoFlightProgress(0,fullMotion);
 assert.equal(start.chute,0);assert.equal(start.flight,0);
 let previous=0;
 for(let elapsed=0;elapsed<=700;elapsed+=10){
  const pose=promoFlightProgress(elapsed,fullMotion);
  assert.ok(pose.flight>=previous);previous=pose.flight;
  if(pose.flight>0)assert.equal(pose.chute,1);
 }
 assert.equal(previous,1);
}
console.log('PASS: chute, straight flight and complete TV arrival within 700ms, including a stopped swipe.');
