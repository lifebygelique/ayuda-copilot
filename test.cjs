// Run with node test.cjs. No dependencies.
const {score,presets}=require('./rules.js');
const assert=require('node:assert/strict');
const cases=[[0,20,20,35,100],[85,95,65,60,10],[70,80,40,60,45]];
Object.values(presets).forEach((s,i)=>assert.deepEqual(score(s).values,cases[i]));
const hits={};
for(let n=0;n<64;n++){
 const s=n.toString(2).padStart(6,'0').split('').map(Number);
 const [desk,ai,link,review,appeal,live]=s;
 const expected=[
  50+(desk?15:-15)+(ai?-10:5)+(link?-5:5)+(review?5:-5)+5*appeal-10*ai*link-5*ai*(1-review),
  50+(ai?-5:10)+(review?10:-10)+(appeal?15:-10)-5*(1-desk)*appeal+10*review*appeal-5*ai*(1-review),
  50-5*ai+(link?-5:5)+(live?-10:10)-10*link*live,
  50-5*desk+(link?-15:15),
  50+(desk?-5:5)+(ai?10:-5)+(link?10:-5)+(review?-10:10)+(appeal?-5:5)+(live?10:-10)
 ];
 const r=score(s);
 assert.deepEqual(r.raw,expected);
 assert.deepEqual(r.values,expected.map(x=>Math.max(0,Math.min(100,x))));
 assert.deepEqual(score(s).values,r.values);
 for(const [key] of r.active)hits[key]=(hits[key]||0)+1;
}
assert.equal(Object.keys(hits).length,17);
for(const [k,v] of Object.entries(hits))assert.equal(v,k.startsWith('I')?16:32);
console.log('Passed 64 configurations, 17 rule coverage checks and 3 presets.');
