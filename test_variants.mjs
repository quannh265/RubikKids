// Regression tests for local previews, depth-buffer material and asynchronous loader.
// Network/WebGL are mocked here; real cubing.js rendering needs a browser and the CDN.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const helper=read('./variant-view.js'),app=read('./app.js');
const api=new Function('n',helper+'\nreturn {variantPreview,variantSupports,glossySticker};')(3);
for(const id of ['pyraminx','skewb','megaminx','square1','clock','fto','kilominx','gigaminx']){
 const svg=api.variantPreview(id);
 assert(svg.startsWith('<svg')&&svg.endsWith('</svg>')&&!/NaN|undefined/.test(svg),id);
 assert((svg.match(/<(polygon|circle|rect)/g)||[]).length>8,id);
}
assert(!api.variantSupports('ghost')&&!api.variantPreview('ghost'));
const q=[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],p={points:q.map(v=>v.slice()),inner:q,color:'#24b76b',light:.7,active:true};
for(const unit of [1,255]){
 const draws=[];
 api.glossySticker(p,(points,c,bias)=>draws.push({points,c,bias}),s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)*unit/255),unit,unit===1?-.00015:.002);
 assert.equal(draws.length,12);
 assert(draws.every(d=>d.points.length===4&&d.c.every(x=>Number.isFinite(x)&&x>=0&&x<=unit)));
}
const start=app.indexOf('async function loadSpecial(){'),end=app.indexOf('\n}',start)+2;
assert(start>=0&&end>start);
const load=app.slice(start,end);
const harness="let specialId=0,puzzle=scenario.id||'pyraminx',kind='special',specialPlayer=null,specialModule=null,specialApplied=true,specialScramble='R',special=[['pyraminx','Pyraminx'],['clock','Clock'],['ghost','Ghost']];let fallback={hidden:false},stage={players:[],insertBefore(p){this.players.push(p);}},previews=[],formats=[];const $=id=>id==='stage'?stage:fallback;const variantSupports=id=>id!=='ghost';const variantRemovePlayers=stage=>{stage.players.forEach(p=>p.remove());stage.players=[]};const updateCapability=()=>{};const showVariantPreview=(el,id,name,msg,retry)=>{el.hidden=false;previews.push({id,msg,retry})};const notice=()=>{};const variantHasWebGL=()=>scenario.webgl!==false;class Player{constructor(opts){this.opts=opts;this.classList={add(){}};this.removed=false;}pause(){}remove(){this.removed=true;}}const modules={TwistyPlayer:Player,puzzles:{pyraminx:{kpuzzle:()=>Promise.resolve({})},clock:{kpuzzle:()=>Promise.resolve({})}}};const variantModules=()=>scenario.reject?Promise.reject(Error('offline')):scenario.defer?new Promise(r=>scenario.resolve=()=>r(modules)):Promise.resolve(modules);const variantTimeout=p=>p;const variantWaitForSurface=(player,format,current)=>{formats.push(format);if(scenario.reject3D&&format==='3D'||scenario.rejectAll)return Promise.reject(Error('empty'));return Promise.resolve()};const console={warn(){}};";
const simulate=new Function('scenario',harness+'\n'+load+"\nreturn {loadSpecial,switchPuzzle(){puzzle='3';kind='cube';specialId++},result:()=>({ready:!!specialPlayer,hidden:fallback.hidden,formats,previews,players:stage.players})};");
for(const c of [
 {s:{},format:['3D'],ready:true},
 {s:{reject3D:true},format:['3D','2D'],ready:true},
 {s:{webgl:false},format:['2D'],ready:true},
 {s:{id:'clock'},format:['2D'],ready:true},
 {s:{reject:true},format:[],ready:false,retry:true},
 {s:{rejectAll:true},format:['3D','2D'],ready:false,retry:true},
 {s:{id:'ghost'},format:[],ready:false}
]){
 const x=simulate(c.s);await x.loadSpecial();const r=x.result();
 assert.equal(r.ready,c.ready);assert.equal(r.hidden,c.ready);assert.deepEqual(r.formats,c.format);
 if(c.retry)assert.equal(typeof r.previews.at(-1).retry,'function');
}
let scenario={defer:true},x=simulate(scenario),pLoad=x.loadSpecial();x.switchPuzzle();scenario.resolve();await pLoad;
assert(!x.result().ready&&!x.result().players.length);
console.log('PASS: 8 local previews, GPU/CPU gloss, 7 loader paths, stale load cancellation (mock).');
