// SPDX-License-Identifier: GPL-3.0-or-later
// node --test parser.test.js dashboard.test.js
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
function dashboard(){
  const nodes = new Map();
  function element() {
    return {value:'',innerHTML:'',textContent:'',style:{},classList:{toggle(){}},
      replaceChildren(...items){this.value=items[0]?.value??''},append() {},setAttribute() {}};
  }
  const context = vm.createContext({
    TextDecoder,TextEncoder,atob,setInterval(){},setTimeout,Option:class{constructor(label,value){this.value=value}},
    location:{protocol:'file:',pathname:'/test/index.html'},
    document:{createElement:element,getElementById(id){if(!nodes.has(id))nodes.set(id,element());return nodes.get(id)}}
  });
  context.window=context;
  for(const file of ['parser.js','dashboard.js']){
    vm.runInContext(fs.readFileSync(path.join(__dirname,file),'utf8'),context,{filename:file});
  }
  return {nodes,run:code=>vm.runInContext(code,context),context};
}
test('example has the two 44-report series with a selectable time and goal',()=>{
  const {nodes,run}=dashboard();
  assert.equal(run('source.rows.length'),44);
  assert.equal(run('ref.length'),44);
  assert.match(nodes.get('trend').innerHTML,/stroke-dasharray/);
  assert.doesNotMatch(nodes.get('details').innerHTML,/NaN|undefined|Infinity/);
  nodes.get('target').onchange({target:{value:'25'}});
  assert.equal(run('target'),25);
  for(let i=0;i<44;i++){
    run('choose('+i+')');
    assert.equal(+nodes.get('cursor').value,i);
  }
  nodes.get('pin').onclick();assert.equal(run('ref.length'),44);
  nodes.get('clear').onclick();assert.equal(run('ref.length'),0);
});
test('sliding snapshots deduplicate overlapping bytes and reset cleanly on rotation',()=>{
  const {run,context,nodes}=dashboard();
  const a='2026-12-14T15:03:05.000000Z  INFO host: VIctory pulse frames=14 elapsed_us=1000000 fps=14.00 ms=71.43 prep=44.1\n';
  const b='2026-12-14T15:03:05.000000Z  INFO host: 14.0 fps, 71.4 ms/frame (44.1 preparing: copies 4.0 ms 2 MB, textures 3.2 ms 4 MB) 3 draws/frame\n';
  const send=(seq,txt,from=0,reset=false)=>context.victoryFeed({t:Date.now(),seq,b64:Buffer.from(txt).toString('base64'),from,end:from+Buffer.byteLength(txt),reset,encoding:'utf-8',nv:null});
  run("feed=reader();reset('test','feed',feed.reader)");
  send(1,a+b.slice(0,47));send(2,b,a.length);send(3,b,a.length);
  assert.equal(run('source.rows.length'),1);
  assert.equal(run('source.pulse.rate'),14);
  assert.match(nodes.get('tiles').innerHTML,/Pulso del motor/);
  send(4,b,0,true);assert.equal(run('source.rows.length'),1);
  assert.equal(run('source.pulse'),null);
});
test('UTF-16 split, a missed feed packet, and an untrusted label',()=>{
  const {run,nodes}=dashboard();
  const s='2026-12-14T15:03:05.000000Z  INFO host: 15.0 fps, 66.7 ms/frame\n';
  const bytes=Buffer.from(s,'utf16le');
  run('feed=reader()');
  for(const [from,end] of [[0,19],[19,bytes.length]]){
    run("ingest(feed,new Uint8Array("+JSON.stringify([...bytes.subarray(from,end)])+"),"+from+","+end+",'utf-16le',false)");
  }
  assert.equal(run('feed.reader.rows.length'),1);
  run("ingest(feed,new TextEncoder().encode('lost\\n'+"+JSON.stringify(s)+"),500,"+(505+s.length)+",'utf-8',false)");
  assert.equal(run('feed.reader.rows.length'),1);
  run("reset('<img onerror=1>','file',feed.reader)");
  assert.equal(nodes.get('series').textContent,'<img onerror=1>');
  assert.equal(nodes.get('series').innerHTML,'');
});
test('the v9 route and boat use the recorded frame counts, weighting and worst report',()=>{
  const {nodes,run}=dashboard();
  for(const [id,count,total,mean] of [['route',1813,30,11.48355],['boat',2357,30,15.18699],['full',4170,60,13.31942]]){
    const pick=nodes.get('preset');pick.value=id;pick.onchange();
    const s=run('distribution(source.rows)');
    assert.equal(s.total,total);assert.equal(s.count,count);
    assert.ok(Math.abs(s.mean-mean)<0.00001);
    assert.equal(s.met,0);assert.equal(run('ref.length'),id==='route'?30:0);
    nodes.get('worst').onclick();
    assert.equal(+nodes.get('cursor').value,s.worst);
    nodes.get('latest').onclick();assert.equal(run('cursor'),null);
    assert.doesNotMatch(nodes.get('stats').innerHTML,/NaN|undefined|Infinity/);
  }
});
test('missing intervals and independently sampled NVIDIA counters remain distinct',()=>{
  const {run}=dashboard();
  const s=run('distribution([{rate:10,dt:1,n:10},{rate:20,dt:4,n:80},{ms:30},{}])');
  assert.equal(s.mean,18);assert.equal(s.p90,100);assert.equal(s.median,50);
  assert.equal(s.met,1);assert.equal(s.total,2);
  run('gpu={t:9000};nvHistory=[{t:3000},{t:7000},gpu]');
  assert.equal(run('deviceAt(500).t'),9000);
  assert.equal(run('deviceAt(500,true).t'),3000);
  assert.equal(run('deviceAt(499,true)'),null);
  assert.equal(run('deviceAt(5400,true).t'),7000);
  assert.equal(run("reset('blank','file');snapshot()"),undefined);
  assert.equal(run('nvHistory.length'),0);
});
