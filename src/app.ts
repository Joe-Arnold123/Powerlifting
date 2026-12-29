type Result = [string,string,string,string,string,string,number,number,number,number,number,boolean,number]
const $=(s:string)=>document.querySelector(s) as HTMLElement
const ui=(id:string)=>(document.getElementById(id) as HTMLInputElement).value
const esc=(s:any)=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,"&#39;")
const kilo=(v:number)=>Number(v.toFixed(2))+' kg'
const dateText=(v:string)=>new Date(v+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
const meta=(window as any).iqMeta,dialog=$('dialog') as HTMLDialogElement
let p:Profile|null=null
let storageWarning=''
const equipment=['Raw','Wraps','Single-ply','Multi-ply','Unlimited']
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/London'}).format(new Date())
try{
 const v=JSON.parse(localStorage.getItem('piq-v1')||'null')
 if(v&&equipment.includes(v.gear)&&Object.keys(disciplines).includes(v.event)&&['M','F'].includes(v.sex)&&
    [v.age,v.yearAge,v.weight,v.s,v.b,v.d].every(Number.isFinite)&&v.age>=13&&v.yearAge>=13&&v.weight>0&&score(v)>0&&
    (v.source==='gym'||validDate(v.date)&&v.date<=today())){p={...v,name:typeof v.name==='string'?v.name:''}}
}catch{}
const paths:Record<string,string>={
 overview:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 qualify:'M3 20V9h4v11z M10 20V4h4v16z M17 20v-7h4v7z',
 meets:'M3 5h18v16H3z M7 3v4m10-4v4M3 10h18m-14 5h3m4 0h3',
 podiums:'M6 3h12v6a6 6 0 0 1-12 0z M6 5H2q0 7 5 7m11-7h4q0 7-5 7M12 15v5m-5 1h10',
 records:'M13 2 4 14h7l-1 8 10-13h-8z',
 sources:'M4 4h16v16H4z M8 9h8m-8 5h5',
 edit:'M4 16 17 3l4 4L8 20l-5 1z M14 6l4 4',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6',
 next:'M4 12h16m-6-6 6 6-6 6',out:'M6 18 18 6M7 6h11v11',close:'M5 5l14 14M19 5 5 19'}
function icon(k:string){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="'+paths[k]+'"/></svg>'}
const pages:Record<string,string>={overview:'Overview',qualify:'Qualification',meets:'Meet finder',podiums:'Podiums',records:'Records',sources:'Sources'}
const link=(k:string,label:string)=>'<a class="go" href="'+links[k]+'" target="_blank" rel="noopener">'+label+icon('out')+'</a>'
const go=(k:string,label:string)=>'<a class="go" href="#'+k+'">'+label+icon('next')+'</a>'
const head=(title:string,after='')=>'<div class="heading"><h2>'+esc(title)+'</h2>'+after+'</div>'
const item=(key:string,val:string)=>'<div><small>'+key+'</small><b>'+val+'</b></div>'
const box=(s:string)=>'<section class="box">'+s+'</section>'
const mes=(s:string)=>'<p class="muted">'+s+'</p>'
const note=(s:string)=>'<div class="note">'+s+'</div>'
const pick=(id:string,title:string,list:Record<string,string>,sel='')=>'<label>'+title+'<select id="'+id+'">'+Object.entries(list).sort(([a],[b])=>!a?-1:!b?1:id==='month'?Number(a)-Number(b):id==='pw'?parseFloat(a)-parseFloat(b)||a.length-b.length:0).map(([k,s])=>'<option value="'+esc(k)+'" '+(k===sel?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select></label>'
const field=(key:string,title:string,v:number|undefined,min=0,max=700,step='0.01')=>'<label>'+title+'<input required type="number" inputmode="decimal" id="'+key+'" value="'+(v??'')+'" min="'+min+'" max="'+max+'" step="'+step+'"></label>'
const options=(ls:string[])=>Object.fromEntries(ls.map(x=>[x,x]))
let openerButton:HTMLElement|null=null
dialog.addEventListener("close",()=>{if(!dialog.open)openerButton?.focus()})
function modal(title:string,body:string){
 if(!dialog.open)openerButton=document.activeElement as HTMLElement
 $('#modal').innerHTML=head(title,'<button aria-label="Close" data-close>'+icon('close')+'</button>')+body
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 $('#modal h2').id='dialog-title'
 $('#modal button').focus()
}
function edit(v:Partial<Profile>=p||{}){
 const creating=!p
 modal('Lifter profile',mes('Save one meet result or your gym lifts as the default for this browser.')+
 '<form id="form"><div class="fields">'+
 '<label class="full-field">Name (optional)<input id="lifterName" maxlength="100" autocomplete="off" value="'+esc(v.name||'')+'"></label>'+
 pick('event','Discipline',disciplines,v.event)+pick('sex','Category',{M:'Men',F:'Women'},v.sex)+
 field('weight','Bodyweight (kg)',v.weight,20,400)+pick('gear','Equipment',options(equipment),v.gear)+
 field('age','Age at qualifier',v.age,13,100,'1')+field('yearAge','Age on 31 Dec 2027',v.yearAge,13,100,'1')+
 field('s','Squat (kg)',v.s)+field('b','Bench (kg)',v.b)+field('d','Deadlift (kg)',v.d)+
 pick('source','Result type',{gym:'Gym lifts',...names,other:'Other meet'},v.source)+
 '<label>Meet date<input type="date" id="date" value="'+esc(v.date||'')+'"></label>'+
 pick('tested','Meet division',{na:'Unconfirmed',yes:'Tested',no:'Untested'},v.tested)+'</div><p id="invalid" role="alert"></p><div class="spread">'+(creating?'<button type="button" class="link small" data-close>Cancel</button>':'<button type="button" data-reset class="link small">Clear saved profile</button>')+'<button class="black" type="submit">Save profile</button></div></form>')
 const updateEvent=()=>{
  const ev=ui('event')
  for(const id of ['s','b','d']){
   const input=document.getElementById(id) as HTMLInputElement
   input.disabled=ev!=='SBD'&&ev!==id.toUpperCase()
   input.parentElement!.hidden=input.disabled
   input.parentElement!.style.display=input.disabled?'none':''
  }
 }
 $('#event').onchange=updateEvent;updateEvent()
 const updateSource=()=>{
   const gym=ui('source')==='gym'
   for(const k of ['date','tested'])(document.getElementById(k) as HTMLInputElement).disabled=gym
   const day=document.getElementById('date') as HTMLInputElement
   day.required=!gym;day.max=today()
 }
 $('#source').onchange=updateSource;updateSource()
 $('#form').onsubmit=e=>{
  e.preventDefault()
  const q:Profile={name:ui('lifterName').trim(),age:+ui('age'),yearAge:+ui('yearAge'),weight:+ui('weight'),s:+ui('s'),b:+ui('b'),d:+ui('d'),source:ui('source'),event:ui('event'),sex:ui('sex'),gear:ui('gear'),tested:ui('tested'),date:ui('date')}
  if(!score(q)||(q.event==='SBD'&&!(q.s&&q.b&&q.d))){$('#invalid').textContent='Enter a positive weight for each lift in the selected discipline.';return}
  if(q.source==='gym'){q.date='';q.tested='na'}
  else if(!validDate(q.date)||q.date>today()){$('#invalid').textContent='Use a completed meet date or select gym lifts.';return}
  else if(!ageConsistent(q.age,q.yearAge,q.date)){$('#invalid').textContent='Check both ages against the meet date. Use your age on the day and on 31 December 2027.';return}
  p=q;storageWarning=''
  try{localStorage.setItem('piq-v1',JSON.stringify(p))}catch{storageWarning='Your browser blocked saving. This profile is only available on the current page.'}
  dialog.close();render()
 }
}
const testLabel=(fed:string)=>['BP','ABPU','BDFPA'].includes(fed)?'Tested':fed==='BPU'?'Untested':'Check division'
function rule(r:ReturnType<typeof compare>[number],full=false){
 const val=r.parts[0],multi=r.parts.length>1
 const goal=r.known?(multi?'Individual minima':kilo(val.v)):'Check rules'
 const tag=r.known?[r.div,r.wc+' kg'].filter(Boolean).join(' · '):'No matched table'
 const caption=r.known?(r.gap===0?(multi?'At opening minima or above':'At target or above'):(multi?'Check individual lifts':kilo(r.gap!)+' short')):r.title
 let s='<div class="pair"><h3>'+names[r.fed]+'</h3><span class="metric">'+goal+'</span><small>'+tag+'</small><small class="'+(r.gap===0?'good':'')+'">'+caption+'</small></div>'
 if(r.known||multi)for(const part of r.parts){
  if(!part.v){s+=mes(disciplines[part.e]+' · unavailable');continue}
  let pct=Math.min(100,part.actual*100/part.v)
  if(multi)s+='<div class="spread"><small>'+disciplines[part.e]+' · '+kilo(part.actual)+' / '+kilo(part.v)+'</small><small>'+(part.actual>=part.v?'Met':kilo(part.v-part.actual)+' short')+'</small></div>'
  s+='<div class="rail"><i class="'+(pct===100?'done':'')+'" style="width:'+pct+'%"></i></div>'
 }
 if(full){
  s+=mes('<b>'+r.title+' · '+testLabel(r.fed)+'</b>')+mes(r.note)
  if(r.to)s+=mes('Qualifying '+(r.from?dateText(r.from)+' – ':'until ')+dateText(r.to))
  if(r.deadline)s+=mes((today()>r.deadline?'Registration closed ':'Register by ')+dateText(r.deadline))
  s+=mes(r.check)+'<div class="cardlink">'+link(r.url,'Source')+(r.url==='qt'?link('routes','Other routes')+(p.event!=='SBD'?link('BPU','Calendar'):''):'')+(r.fed==='UKIPL'?link('iplqt','Calculator')+link('combined','British finals'):'')+(r.url==='qt'?link(p.event==='SBD'?'BPU':'arnold','Event rules'):'')+'</div>'
 }
 return full?box(s):'<div class="rule">'+s+'</div>'
}
function showMeet(m:string[],full=false){
 const [dt,title,place,feds,ev,url,end,extra]=m
 const info=meetInfo(m)
 const day=dateText('2027-'+dt).split(' ')
 const caption=feds.replace(/WRPF-UK/g,'WRPF UK').replace('ABPU BPU','A/BPU').replace('UKIPL GPC-GB','UKIPL + GPC')
 return '<a class="meet" href="'+links[url]+'" target="_blank" rel="noopener"><div class="cal"><span>'+day[1]+'</span>'+day[0]+'</div><div><b>'+title+'</b><small>'+place+' · '+caption+'</small>'+(full?'<small>'+(end?'Through '+dateText('2027-'+end)+' · ':'')+(ev==='All'?'Full & single lifts':ev==='Check'?'Check disciplines':ev.split(' ').map(x=>disciplines[x]).join(' / '))+(info.testing?' · '+info.testing.replace(' ',' / '):'')+(info.gear?' · '+info.gear.replace(/ /g,' / '):'')+(extra?' · '+extra:'')+'</small>':'')+'</div>'+icon('out')+'</a>'
}
const profile=(p:Profile)=>'<div class="spread down"><b>'+esc(p.name||'Your profile')+' · '+kilo(p.weight)+' · '+p.gear+' · '+disciplines[p.event]+'</b><button class="go" data-edit>Change lifts '+icon('edit')+'</button></div>'
function startProfile(){
 return `<section class="hero welcome">
  <div class="intro">
   <div class="eyebrow">OpenPowerlifting · ${dateText(meta.snapshot)}</div>
   <h2>Find your lifts</h2>
   <p>Search for your name and choose a meet result to save as your profile in this browser.</p>
   <form id="starter"><input aria-label="Full name" id="firstQuery" placeholder="First name and surname" required minlength="3" autocomplete="off"><button type="submit">Search ${icon('next')}</button></form>
   <button class="manual" data-edit>Enter lifts manually</button>
  </div>
  <svg aria-hidden="true" class="discs" viewBox="0 0 360 250">
   <defs><g id="disc"><circle r="109" stroke="#101918" stroke-width="4"/><circle r="102" fill="none" stroke="white" stroke-opacity=".26" stroke-width="2"/><circle r="86" fill="none" stroke="#101918" stroke-opacity=".2" stroke-width="5"/><circle r="36" fill="#a9b7be" stroke="#162323" stroke-opacity=".28" stroke-width="6"/><circle r="24" fill="#142323" stroke="#e2e9ec" stroke-width="3"/></g></defs>
   <use href="#disc" x="242" y="113" fill="#f7bf37"/><use href="#disc" x="181" y="124" fill="#307ce1"/>
   <g transform="translate(120 136) rotate(-13)" fill="#f04540"><use href="#disc"/>
    <g fill="#fff" font-weight="800" text-anchor="middle"><text y="-52" font-size="16" letter-spacing="1">PLATFORM IQ</text><text x="-60" y="8" font-size="24">25</text><text x="60" y="8" font-size="24">25</text><text y="65" font-size="18" letter-spacing="3">KG</text></g>
   </g>
  </svg>
 </section>`
}
function upcoming(event?:string){
 const list=meets.filter(m=>(!event||m[4]==='All'||m[4].split(' ').includes(event))&&(!event||!m[7]?.startsWith('Full'))&&'2027-'+(m[6]||m[0])>=today()).slice(0,4)
 return box(head('Upcoming meets',go('meets','View all'))+(list.length?list.map(m=>showMeet(m)).join(''):mes('Check the official calendar for new dates.')))
}
function overview(p:Profile){
 const rules=compare(p,standards.tables).filter(x=>x.known)
 const lift=p.event==='S'?'Squat':p.event==='B'?'Bench':'Deadlift'
 const hero='<section class="hero summary"><div class="stats"><div class="eyebrow">'+esc(p.name||'Your profile')+' · '+(p.event==='SBD'?'Powerlifting total':disciplines[p.event])+'</div><div class="mass">'+score(p)+'<i>kg</i></div><p>'+kilo(p.weight)+' · '+p.gear+' · '+(p.source==='gym'?'Gym lifts':'Meet result')+'</p><div class="lifts">'+['Squat','Bench','Deadlift'].map((s,i)=>item(s,p.event==='SBD'||p.event==='SBD'[i]?[p.s,p.b,p.d][i]+' <span>kg</span>':'—')).join('')+'</div></div>'+barDiagram(p.event==='SBD'?p.d:score(p),lift)+'</section>'
 return hero+'<div class="split">'+box(head('Qualification gaps',go('qualify','Compare all'))+
 (rules.length?rules.slice(0,3).map(x=>rule(x)).join(''):note('No verified table matches these settings. Check the federation sources.'))+mes('Strength comparison only. A result, invitation and confirmed entry are separate steps.'))+upcoming(p.event)+'</div>'
}
function qualify(p:Profile){
 return box(head('2027 standards')+profile(p)+note('Compare strength, then check the entry route. A result, invitation and confirmed entry are separate. A strength target alone never confirms eligibility. All dates and rules are snapshots.')+pick('which','Show',{all:'All divisions',yes:'Tested routes',no:'Untested routes',match:'Matched tables'}))+'<div class="cards down" id="rules"></div>'
}
function fillRules(p:Profile){
 const t=ui('which')
 $('#rules').innerHTML=compare(p,standards.tables).filter(x=>t==='all'||(t==='match'?x.known:testLabel(x.fed)===(t==='yes'?'Tested':'Untested'))).map(r=>rule(r,true)).join('')||note('No table matched. Try all divisions.')
}
function finder(){
 return box(head('2027 calendar')+mes('Selected UK federation events, including the Isle of Man. Specific filters hide unconfirmed options. Check the organiser’s entry form for permitted equipment and divisions.')+'<div class="filters"><label>Location or meet<input id="town" placeholder="Search town or name"></label>'+pick('fed','Federation',{'':'All federations',...names})+pick('month','Month',{'':'All months',...Object.fromEntries(Array.from({length:12},(_,i)=>[String(i+1).padStart(2,'0'),new Date(2027,i,1).toLocaleString('en',{month:'long'})]))})+pick('lift','Discipline',{'':'All disciplines',...disciplines})+pick('testing','Division',{'':'Any division',Tested:'Tested',Untested:'Untested'})+pick('meetGear','Equipment',{'':'Any equipment',...options(equipment)})+'</div><div aria-live="polite" id="list"></div>')
}
function fillMeets(){
 const list=meets.filter(m=>matchMeet(m,ui('fed'),ui('month'),ui('lift'),ui('town'),ui('testing'),ui('meetGear')))
 $('#list').innerHTML=mes(list.length+' listings · checked 28 Dec 2026')+list.map(m=>showMeet(m,true)).join('')+(ui('fed')?link(ui('fed'),'Federation information'):go('sources','All federation links'))
}
