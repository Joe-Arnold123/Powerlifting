import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {weightClass,compare,windowCheck,wpcAge,bpAge} from '../src/engine.ts'
const {tables}=JSON.parse(readFileSync('src/standards.json','utf8'))
const profile={event:'SBD',s:195,b:125,d:240,gear:'Raw',sex:'M',weight:96,age:26,yearAge:27,source:'gym',date:'',tested:'na'}
const row=(fed,overrides={})=>compare({...profile,...overrides},tables).find(r=>r.fed===fed)
test('class boundaries and superheavy',()=>{
 assert.equal(weightClass(82.5,['90','82.5','90+']),'82.5')
 assert.equal(weightClass(82.51,['90','82.5','90+']),'90')
 assert.equal(weightClass(90.1,['90','82.5','90+']),'90+')
})
test('different age cutoffs',()=>{
 assert.equal(wpcAge(17,true),'T2')
 assert.equal(wpcAge(18,true),'T3')
 assert.equal(bpAge(18),'Sub-Junior')
 assert.equal(bpAge(19),'Junior')
})
test('separate tested and untested tables',()=>{
 assert.equal(row('BPU').gap,0)
 assert.equal(row('ABPU').gap,27.5)
 assert.equal(row('ABPU',{event:'D',age:17}).parts[0].v,145)
 assert.match(row('ABPU',{source:'BPU'}).check,/Different/)
 assert.match(row('BPU').check,/Gym/)
})
test('qualifying window inclusive, different for singles',()=>{
 const m={source:'WRPF-UK',date:'2027-04-30',event:'D'}
 assert.match(row('WRPF-UK',m).check,/in range/)
 assert.match(row('WRPF-UK',{...m,date:'2027-05-01'}).check,/Outside/)
 assert.match(row('WRPF-UK',{...m,event:'SBD',date:'2027-05-01'}).check,/in range/)
 assert.match(row('WRPF-UK',{...m,date:'2026-08-31'}).check,/Outside/)
})
test('no made-up totals or missing classes',()=>{
 assert.equal(row('BP').gap,null)
 assert.equal(row('BP',{yearAge:17,weight:93}).parts[0].v,505)
 assert.equal(row('BP',{yearAge:17,weight:93.1}).parts[0].v,522.5)
 assert.equal(row('BDFPA').parts.length,3)
 assert.equal(row('BDFPA',{age:76}).gap,null)
 assert.equal(row('ABPU',{age:51,event:'D'}).gap,null)
})

import {validDate,classesFor,benchmarks,links,names} from '../src/engine.ts'
import {meets,matchMeet} from '../src/meets.ts'
const {records}=JSON.parse(readFileSync('src/standards.json','utf8'))
test('dates, registration and lift cut-offs are distinct',()=>{
 assert(!validDate('2027-02-29'));assert(validDate('2028-02-29'));assert(!validDate('2027-1-1'))
 const meet={source:'BP',tested:'yes',date:'2026-12-27',yearAge:18}
 assert.match(row('BP',meet).check,/end cut-off/)
 assert.match(row('BP',{...meet,date:'2026-12-28'}).check,/Outside/)
 assert.equal(row('BP',meet).deadline,'2027-01-03')
 assert.equal(row('BP',{event:'B'}).deadline,'2027-01-16')
 assert.equal(row('ABPU').deadline,'2027-06-20')
 assert.equal(row('ABPU',{event:'D'}).deadline,'')
 assert.match(row('ABPU',{event:'D'}).note,/28 Feb.*1 Mar/)
 assert.equal(row('WRPF-UK',{event:'S'}).from,'')
})
test('age bands including masters and missing single-lift headers',()=>{
 assert.deepEqual([12,13,15,16,17,18,19,20,23,24,39,40,49,50,59,60,69,70,79,80].map(a=>wpcAge(a,false)),
 ['','T1','T1','T2','T2','T3','T3','JUNIOR','JUNIOR','OPEN','OPEN','M1','M1','M3','M3','M5','M5','M7','M7',''])
 assert.deepEqual([13,14,18,19,23,24,40,50,60,70,80].map(bpAge),['','Sub-Junior','Sub-Junior','Junior','Junior','Open','Masters 1','Masters 2','Masters 3','Masters 4','Masters 4'])
 for(const age of [50,55,59])assert.equal(row('BPU',{event:'B',age}).gap,null)
 assert.equal(row('ABPU',{age:60,event:'D'}).div,'M5+')
 assert.equal(row('BDFPA',{age:13}).gap,null)
 assert.equal(row('BDFPA',{age:14}).div,'T1')
 assert.equal(row('BDFPA',{age:89}).div,'M10')
 assert.equal(row('BDFPA',{age:90}).gap,null)
})
test('missing cells never move a comparison into the next class',()=>{
 const t=structuredClone(tables)
 delete t['ABPU/SBD/M/Raw/OPEN']['100']
 const r=compare(profile,t).find(v=>v.fed==='ABPU')
 assert.equal(r.parts[0].wc,'100');assert.equal(r.gap,null)
 assert.equal(row('BDFPA',{age:77}).parts[0].wc,'100')
 assert.equal(row('BDFPA',{age:77}).gap,null)
 assert.equal(weightClass(120,['120+']),'')
 assert.equal(weightClass(140.01,classesFor('ABPU','M')),'140+')
 assert.equal(weightClass(145.01,classesFor('BDFPA','M')),'145+')
 assert.equal(weightClass(43,classesFor('BP','F',true)),'43')
 assert.equal(weightClass(43,classesFor('BP','F')),'47')
})
test('separate division, route, equipment and result checks',()=>{
 const m={source:'ABPU',date:'2026-12-01',tested:'no'}
 assert.match(row('ABPU',m).check,/Tested division/)
 assert.match(row('BPU',m).check,/Different/)
 assert.match(row('ABPU',{...m,source:'UKIPL'}).check,/membership/)
 assert.match(row('ABPU',{...m,event:'D',source:'UKIPL'}).check,/Different/)
 assert.equal(row('BDFPA',{gear:'Multi-ply'}).gap,null)
 assert.equal(row('ABPU',{gear:'Wraps',event:'D'}).gap,null)
 assert.equal(row('ABPU',{gear:'Unlimited'}).gap,null)
 assert.equal(row('ABPU',{gear:'Unlimited',event:'B'}).known,true)
 assert.equal(row('BDFPA',{s:300,b:100,d:300}).gap,40)
 assert.equal(row('BPF').gap,null)
})
test('record columns and equipment stay aligned',()=>{
 const bp=opts=>benchmarks({...profile,...opts},'BP',records).groups
 assert.equal(bp({weight:53,yearAge:16}).U16[0],115)
 assert.equal(bp({weight:53,yearAge:16,gear:'Single-ply'}).U18[0],135)
 assert.equal(bp({weight:53,yearAge:16,gear:'Single-ply'}).U16,undefined)
 assert.equal(bp({weight:59}).M6[0],60)
 assert.equal(bp({sex:'F',weight:84.1,gear:'Single-ply'}).Open[3],670)
 assert.deepEqual(bp({gear:'Wraps'}),{})
 assert.deepEqual(benchmarks({...profile,event:'D'},'BDFPA',records).groups,{})
 assert.deepEqual(benchmarks(profile,'BDFPA',records).groups.Open,[273,215,325,762.5])
})
test('calendar validity, filters and cross-month dates',()=>{
 let last=''
 for(const [day,title,,feds,,url,end] of meets){
  assert(validDate('2027-'+day)&&day>=last,title)
  assert(!end||validDate('2027-'+end)&&end>=day,title)
  assert(feds.split(' ').every(f=>names[f]),title)
  assert(links[url]?.startsWith('https://'),title);last=day
 }
 const select=(...args)=>meets.filter(m=>matchMeet(m,...args))
 assert.equal(select('BP','02','B','','Tested','Single-ply').length,1)
 assert.equal(select('BP','','','','Untested','').length,0)
 assert.equal(select('BDFPA','08','SBD','Brandon','','').length,1)
 assert.equal(select('BPU','','S','','','').length,0)
 assert.equal(select('GPC-GB','04','','Bristol','','').length,1)
})
test('every indexed standard belongs to a recognised class',()=>{
 let n=0
 for(const [key,values] of Object.entries(tables)){
  const [fed,,sex,,age]=key.split('/')
  for(const [wc,v] of Object.entries(values)){
   assert(classesFor(fed,sex,['Sub-Junior','Junior'].includes(age)).includes(wc),key)
   assert(v>0&&Number.isFinite(v));n++
  }
 }
 assert.equal(n,5049)
})
import {ageConsistent} from '../src/engine.ts'
test('qualifier age accounts for birthdays before year end',()=>{
 assert(ageConsistent(17,18,'2026-12-28'))
 assert(ageConsistent(17,19,'2026-12-28'))
 assert(!ageConsistent(17,19,'2026-12-31'))
 assert(!ageConsistent(17,17,'2026-12-28'))
 assert(!ageConsistent(17,19,'2027-01-01'))
 assert(!matchMeet(meets[0],'BPU','','','','Tested',''))
 assert(!matchMeet(meets[0],'ABPU','','','','Untested',''))
})

import {loadBar,barDiagram} from '../src/plates.ts'
test('plate counts per side include the 20 kg bar',()=>{
 assert.deepEqual(loadBar(20).plates,[])
 assert.deepEqual(loadBar(210).plates.map(x=>[x.kg,x.count]),[[25,3],[20,1]])
 assert.equal(barDiagram(210,'Deadlift').match(/data-kg="25"/g).length,6)
 assert.equal(barDiagram(210,'Deadlift').match(/data-kg="20"/g).length,2)
 assert.match(barDiagram(211,'Deadlift'),/Nearest load/)
 assert.equal(loadBar(19),null)
 assert.equal(loadBar(NaN),null)
 assert.equal(loadBar(701),null)
})
test('every supported bar load matches both plate stacks',()=>{
 for(let w=20;w<=700;w+=2.5){
  const {total,plates}=loadBar(w)
  assert.equal(total,w)
  assert.equal(20+2*plates.reduce((acc,p)=>acc+p.count*p.kg,0),w)
  assert.equal(barDiagram(w,'Deadlift').split('data-kg=').length-1,2*plates.reduce((acc,p)=>acc+p.count,0))
 }
})
