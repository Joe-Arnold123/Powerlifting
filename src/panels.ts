function recordLinks(){
 return '<div class="cardlink down">'+Object.entries({
 BPrc:'BP',dfrec:'BDFPA',abrec:'A/BPU',wrrec:'WRPF UK',iplrec:'UKIPL',gpcrec:'GPC-GB',gpcsrec:'GPC Scotland',bpfrec:'BPF / WPU',
 nationsEN:'England',nationsNI:'Northern Ireland',nationsSC:'Scotland',nationsWA:'Wales'
 }).map(([key,title])=>link(key,title)).join('')+'</div>'
}
function records(p:Profile){
 $('#view').innerHTML=box(head('Record comparisons')+profile(p)+
 note('Choose a published column to compare with your lifts. Columns include listed standards. Matching a mark does not establish an age entitlement or a record.')+
 pick('recordFed','Federation',{BP:names.BP,BDFPA:'BDFPA · GBR full power'},p.source==='BDFPA'?'BDFPA':'BP')+
 '<div id="columns"></div><div id="recordList" aria-live="polite"></div>')+
 '<div class="down">'+box(head('Official record lists')+mes('Check current marks and claim rules with the federation.')+recordLinks())+'</div>'
 function columns(){
  const fed=ui('recordFed'),bp=fed==='BP'
  const {wc,groups}=benchmarks(p,fed,standards.records)
  const age=bp?p.yearAge:p.age
  const preferred=bp?(age<=16&&p.gear==='Raw'?'U16':age<=18?'U18':age<=23?'U23':age<40?'Open':'M'+(Math.floor(age/10)-3)):
    (age<16?'T1':age<18?'T2':age<20?'T3':age<24?'Junior':age<40?'Open':'M'+Math.floor((age-35)/5))
  const date=bp?(p.gear==='Raw'?'21 Dec 2026':'23 Nov 2026'):'1 Aug 2026'
  const keys=Object.keys(groups)
  $('#recordList').innerHTML=''
  if(!keys.length){
   $('#columns').innerHTML=note('No verified row for this selection. Both tables cover raw and single-ply from age 14. BDFPA covers selected full-power rows only.')
   return
  }
  $('#columns').innerHTML=mes((p.gear==='Raw'?'Classic / unequipped':'Equipped')+' · '+date+' · '+link(bp?'BPrc':'dfrec','View sheets'))+
   pick('recordDiv','Reference column · '+wc+' kg',{'':'Choose column',...options(keys)},preferred)
  const values=[p.s,p.b,p.d,score(p),p.b]
  function fill(){
   const row=groups[ui('recordDiv')]
   $('#recordList').innerHTML=row?['Squat','Bench in full power','Deadlift','Total','Bench (A/C)'].map((key,i)=>{
    if(p.event!=='SBD'&&i!==({S:0,D:2,B:4} as Record<string,number>)[p.event])return ''
    const goal=row[i],v=values[i]
    if(!goal||!v)return ''
    return '<div class="record"><div class="spread"><b>'+key+'</b><strong>'+kilo(goal)+'</strong></div><div class="rail"><i style="width:'+Math.min(100,100*v/goal)+'%"></i></div>'+mes(kilo(v)+' · '+(v<goal?kilo(goal-v)+' to match':'At or above the listed mark'))+'</div>'
   }).join('')||mes('No comparable mark in this column.'):mes('No automatic match. Choose another column for reference only.')
  }
  $('#recordDiv').onchange=fill;fill()
 }
 $('#recordFed').onchange=columns;columns()
}
function norm(s:string){return s.toLowerCase().normalize('NFD').replace(/[^\p{L}\p{N}]/gu,'')}
function shard(key:string){
 let n=0
 for(const ch of Array.from(norm(key)).slice(0,3))n=(n*31+ch.codePointAt(0)!)%384
 return n
}
let cacheId=-1,cache:Result[]=[],matches:Result[]=[],request=0
async function search(){
 const name=norm(ui('query')),id=shard(name),ticket=++request
 if(Array.from(name).length<3){$('#found').textContent='Enter at least three letters.';return}
 $('#found').textContent='Looking up meet results…'
 try{
 if(id!==cacheId){
 const content=await new Promise<string>((resolve,reject)=>{
   const tag=document.createElement('script')
   ;(window as any).iqShard=(k:number,s:string)=>{if(k===id)resolve(s)}
   tag.src='./data/'+id+'.js';tag.onerror=()=>reject(new Error('data unavailable'))
   tag.onload=()=>{tag.remove();reject(new Error('invalid index'))}
   document.head.append(tag)
 })
 const bytes=Uint8Array.from(atob(content),x=>x.charCodeAt(0))
 const json=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json()
 if(request!==ticket)return
 cache=json;cacheId=id
 }
 if(!$('#found'))return
 matches=cache.filter(r=>norm(r[0]).startsWith(name)).sort((a,b)=>b[1].localeCompare(a[1]))
 $('#found').innerHTML=mes(matches.length?(matches.length+' meet results · newest first · showing up to 50'):'No match. Try the first few letters of your full name.')+matches.slice(0,50).map((r,i)=>'<button class="person" data-result="'+i+'">'+esc(r[0])+' · '+kilo(r[12])+'<small>'+esc([r[1],r[2],r[5],r[4],kilo(r[7])+' BW'].join(' · '))+'</small></button>').join('')
 if(!matches.length)$('#found').insertAdjacentHTML('beforeend','<button class="link down" data-manual>Enter lifts manually</button>')
 }catch{if($('#found')&&ticket===request)$('#found').textContent='Could not load results. Check your connection or enter your lifts manually.'}
}
function openSearch(query=''){
 ++request
 modal('Find a lifter',mes('Search by given name first. Select one result to review before saving. Results come from the '+dateText(meta.snapshot)+' OpenPowerlifting snapshot.')+'<form id="lookup" class="bar down"><label>Full name<input id="query" required minlength="3" placeholder="First name and surname" autocomplete="off"></label><button class="black">Search</button></form><div id="found" aria-live="polite"></div>')
 $('#lookup').onsubmit=e=>{e.preventDefault();search()};$('#query').focus()
 if(query){($('#query') as HTMLInputElement).value=query;search()}
}
function useResult(r:Result){
 const [,date,fed,sex,gear,event,age,weight,s,b,d,tested]=r
 const source=Object.prototype.hasOwnProperty.call(names,fed)?fed:'other'
 const actual=Math.floor(age)
 if(!equipment.includes(gear)){$('#found').textContent='Unsupported equipment. Enter a different result.';return}
 edit({name:r[0],date,source,sex,gear,event:event==='BD'?'D':event,age:actual||0,yearAge:0,weight,s,b,d,tested:tested?'yes':'na'})
 $('#yearAge').value=''
 if(!actual)$('#age').value=''
 $('#form').insertAdjacentHTML('beforebegin',note('Imported from '+esc(fed)+'. Verify age, division and any federation recognition. Enter age at the end of 2027. '+(event==='BD'?'Push-pull imported in deadlift view. ':'')+'Check single-lift rules separately.'))
}
function sources(){
 return box(head('Data & coverage')+mes('Rules and event listings checked 28 December 2026. Recheck the original page before paying an entry fee. Results refresh separately from rules.')+
 note(meta.results.toLocaleString('en-GB')+' placed results indexed worldwide · '+dateText(meta.snapshot)+' · '+meta.podiums.toLocaleString('en-GB')+' UK and Isle of Man podium results from 2021 onwards.')+
 mes('Search includes placed lifters with a listed bodyweight and total in supported disciplines. Some ages are estimates. Tested BPU entries are grouped under ABPU for browsing. Confirm the original division.')+
 '<div class="cardlink down"><a class="go" href="https://openpowerlifting.gitlab.io/opl-csv/bulk-csv.html">OpenPowerlifting data ↗</a>'+link('BPreg','Home nations')+link('BPrc','BP records')+link('waCal','Wales')+link('niCal','Northern Ireland')+link('scCal','Scotland')+link('scot','Scottish qualification')+link('BPsub','BP sub-juniors')+link('BPbench','BP bench')+link('routes','A/BPU recognition')+link('arnold','Arnold')+link('iplqt','UKIPL standards')+link('combined','Combined finals')+'</div>')+
 '<div class="cards down">'+(p?compare(p,standards.tables):Object.keys(names).map(fed=>({fed,note:'See the organiser for entry requirements.'}))).map(r=>box(head(names[r.fed])+mes(({BP:'Classic sub-junior totals, classic and equipped bench across age classes. Classic and equipped records are dated comparisons.',ABPU:'Tested British full power, bench and deadlift tables. Single lifts combine single-ply, multi-ply and unlimited. The inconsistent M3/M4 single-lift header is excluded.',BPU:'Untested British full power, bench and deadlift tables. Single lifts combine single-ply, multi-ply and unlimited. The inconsistent M3/M4 single-lift header is excluded.',BDFPA:'Individual minimum openers for unequipped and equipped categories. Selected full-power records from 1 August 2026. Ambiguous entries excluded.','WRPF-UK':'Qualification dates and routes only. Check class totals with WRPF.'} as Record<string,string>)[r.fed]||r.note)+'<div class="cardlink">'+link(r.fed,'Listings')+(r.url!==r.fed?link(r.url,'Rules'):'')+'</div>')).join('')+'</div>'
}
function podiums(p:Profile){
 $('#view').innerHTML=box(head('Historical podiums')+mes('Match the sex, discipline and equipment in your profile. Select the exact class and division used at the meet. Only recorded places appear.')+profile(p)+'<div id="pod" class="down">Loading results…</div>')
 function start(){
  if(!$('#pod'))return
  const all=((window as any).iqPodiums as any[][]).filter(r=>r[2]===p.sex&&r[3]===p.gear&&r[4]===p.event)
  const vals=(r:any[][],i:number)=>Array.from(new Set<string>(r.map(a=>a[i]))).sort()
  if(!all.length){$('#pod').textContent='No matching results. Change the profile to try another division.';return}
  const feds=vals(all,1)
  $('#pod').innerHTML='<div class="filters">'+pick('pf','Federation',options(feds),feds.includes(p.source)?p.source:'ABPU')+'<div id="wc"></div><div id="dv"></div><label>Meet name<input id="meetFilter" placeholder="All meets"></label></div><div id="marks"></div>'
  function show(){
   const rows=all.filter(r=>r[1]===ui('pf')&&r[5]===ui('pw')&&r[6]===ui('pd')&&r[7].toLowerCase().includes(ui('meetFilter').toLowerCase()))
   const grouped=new Map<string,number[]>()
   for(const r of rows){const key=r[0]+' · '+r[7]+(r[10]?' · Tested':'');const a=grouped.get(key)||[];a[r[8]-1]=Math.max(a[r[8]-1]||0,r[9]);grouped.set(key,a)}
   $('#marks').innerHTML=mes(grouped.size+' meets · up to 40 most recent · gaps compare with third place')+Array.from(grouped.entries()).slice(0,40).map(([k,a])=>'<div class="record"><b>'+esc(k)+'</b>'+mes([0,1,2].map(i=>['Gold','Silver','Bronze'][i]+' '+(a[i]?kilo(a[i]):'—')).join(' · '))+(a[2]?mes(kilo(Math.abs(score(p)-a[2]))+(score(p)<a[2]?' below':' above or equal to')+' bronze'):'')+'</div>').join('')
  }
  function divs(){if(!ui('pw')){$('#dv').innerHTML='';$('#marks').innerHTML=mes('Select the original weight class. Classes vary by federation and year.');return}
   const v=vals(all.filter(r=>r[1]===ui('pf')&&r[5]===ui('pw')),6);$('#dv').innerHTML=pick('pd','Division',options(v));$('#pd').onchange=show;show()}
  function classes(){const v=vals(all.filter(r=>r[1]===ui('pf')),5);$('#wc').innerHTML=pick('pw','Class (kg)',{'':'Choose class',...options(v)});$('#pw').onchange=divs;divs()}
  $('#pf').onchange=classes;$('#meetFilter').oninput=()=>{if(ui('pw'))show()};classes()
 }
 if((window as any).iqPodiums){start();return}
 const script=document.createElement('script');script.src='./data/podiums.js';script.onload=start;script.onerror=()=>{if($('#pod'))$('#pod').textContent='Could not load the podium file.'};document.head.append(script)
}
function render(){
 const k=location.hash.slice(1),page=Object.prototype.hasOwnProperty.call(pages,k)?k:'overview'
 $('nav').innerHTML=Object.entries(pages).map(([x,label])=>'<a '+(page===x?'aria-current="page" class="on"':'')+' href="#'+x+'">'+icon(x)+label+'</a>').join('')
 $('h1').textContent=pages[page];document.title=pages[page]+' · PlatformIQ'
 const current=p
 const needsProfile=!current&&!['meets','sources'].includes(page)
 const headerActions=$('header .row')
 headerActions.style.display=needsProfile?'none':'flex'
 $('#edit').textContent=current?'Edit profile':'Create profile'
 if(page==='meets'){
  $('#view').innerHTML=finder();$('#view .filters').oninput=fillMeets;fillMeets()
 }else if(page==='sources')$('#view').innerHTML=sources()
 else if(!current){
  $('#view').innerHTML=startProfile()+(page==='overview'?'<div class="down upcoming">'+upcoming()+'</div>':'')
  $('#starter').onsubmit=e=>{e.preventDefault();openSearch(ui('firstQuery').trim())}
 }else if(page==='records')records(current)
 else if(page==='podiums')podiums(current)
 else if(page==='qualify'){
  $('#view').innerHTML=qualify(current)
  $('#which').onchange=()=>fillRules(current);fillRules(current)
 }else $('#view').innerHTML=overview(current)
 if(storageWarning)$('#view').insertAdjacentHTML('afterbegin',note(storageWarning))
 window.scrollTo(0,0)
}
document.addEventListener('click',e=>{
 const btn=(e.target as Element).closest('button')
 if(!btn)return
 if(btn.hasAttribute('data-edit'))edit()
 if(btn.hasAttribute('data-manual'))edit({})
 if(btn.hasAttribute('data-close'))dialog.close()
 if(btn.hasAttribute('data-find'))openSearch()
 if(btn.dataset.result)useResult(matches[Number(btn.dataset.result)])
 if(btn.hasAttribute('data-reset')){
  storageWarning=''
  try{localStorage.removeItem('piq-v1')}catch{storageWarning='Your browser blocked clearing saved data. Check your site settings.'}
  p=null;dialog.close();render()
 }
})
window.onhashchange=()=>{dialog.close();render();$('h1').focus()}
$('#snapshot').textContent=dateText(meta.snapshot)
$('#find').insertAdjacentHTML('afterbegin',icon('search'))
$('#edit').insertAdjacentHTML('afterbegin',icon('edit'))
render()
