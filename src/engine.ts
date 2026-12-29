export type Profile = {name?:string,age:number, yearAge:number, weight:number, sex:string, gear:string, event:string,
  s:number,b:number,d:number, source:string,date:string, tested:string}
type Tables = Record<string,Record<string,number>>
export const names:Record<string,string>={BP:'British Powerlifting',ABPU:'ABPU',BPU:'BPU',BDFPA:'BDFPA','WRPF-UK':'WRPF UK','GPC-GB':'GPC-GB',UKIPL:'UKIPL',BPF:'BPF / WPU','GPC-Scotland':'GPC Scotland',UKPU:'UKPU'}
export const links:Record<string,string>={
  nationsEN:'https://www.englishpowerlifting.co.uk/records',
  nationsNI:'https://www.nipowerlifting.co.uk/records-results/',
  nationsSC:'https://www.scottishpowerlifting.com/records/',
  nationsWA:'https://www.welshpowerlifting.co.uk/results',
  scot:'https://www.scottishpowerlifting.com/qualifying-procedures/',
  scCal:'https://www.scottishpowerlifting.com/calendar/',
  waCal:'https://www.welshpowerlifting.co.uk/calendar',
  niCal:'https://www.nipowerlifting.co.uk/event-calendar/',
  abrec:'https://britishpowerliftingunion.co.uk/a-bpu-records/',
  dfrec:'https://www.bdfpa.co.uk/records/',
  wrrec:'https://records.wrpf.uk/',
  gpcrec:'https://www.gpcgb.com/records',
  gpcsrec:'https://gpcscotland.com/records/',
  iplrec:'https://powerliftingukipl.org/ukipl-records/',
  bpfrec:'https://www.bplf.co.uk/results',
  combined:'https://powerliftingukipl.org/event/the-british-ipl-the-ultimate-powerlifting-showdown/',
  mansfield:'https://powerliftingukipl.org/event/old-tyme-strength-showcase-may-29th-british-powerlifting-qualifier/',
  portland:'https://powerliftingukipl.org/event/south-coast-challenge-june-5th-british-powerlifting-qualifier-for-ukipl-gpc-combined/',
  rhylPro:'https://powerliftingukipl.org/event/masters-july-11th-british-euros-qualifier-for-ukipl-gpc-combined-copy/',
  northLincs:'https://powerliftingukipl.org/event/north-lincolnshire-power-challenge-february-20th/',
  northern:'https://powerliftingukipl.org/event/northern-strength-challenge-april-17th/',
  iplqt:'https://powerliftingukipl.org/classification-standards-calculator/',
  routes:'https://britishpowerliftingunion.co.uk/abpu-qualification/',
  BP:'https://www.britishpowerlifting.org/competitions-events/2027-championships/',
  BPsub:'https://tools.britishpowerlifting.org/competitions/sub-junior-classic-nationals-2027',
  BPbench:'https://tools.britishpowerlifting.org/competitions/british-classic-equipped-bench',
  BPreg:'https://www.britishpowerlifting.org/home-countries/',
  BPrc:'https://www.britishpowerlifting.org/records/',
  BPU:'https://britishpowerliftingunion.co.uk/competitions/',
  ABPU:'https://britishpowerliftingunion.co.uk/competitions/',
  qt:'https://britishpowerliftingunion.co.uk/qualifying-totals-2026-2027/',
  arnold:'https://britishpowerliftingunion.co.uk/a-bpu_single_lifts_british_championships_2027/',
  BDFPA:'https://www.bdfpa.co.uk/events/',df:'https://www.bdfpa.co.uk/qualifications/',
  'WRPF-UK':'https://wrpf.uk/events/',wr:'https://wrpf.uk/nationals',
  BPF:'https://www.bplf.co.uk/events',UKIPL:'https://powerliftingukipl.org/events/',
  'GPC-GB':'https://www.gpcgb.com/', 'GPC-Scotland':'https://gpcscotland.com/entry-forms/',
  UKPU:'https://www.openpowerlifting.org/mlist/ukpu',
  rhyl:'https://powerliftingukipl.org/event/dl-fitness/',
  bris:'https://powerliftingukipl.org/event/bristol-power-challenge-april-19th-british-powerlifting-qualifier-for-ukipl-gpc-combined/',
  welsh:'https://powerliftingukipl.org/event/welsh-showdown-may-9th/'
}
export const disciplines:Record<string,string>={SBD:'Full power',D:'Deadlift',B:'Bench press',S:'Squat'}
export const score=(p:Profile)=>p.event==='SBD'?Math.round((p.s+p.b+p.d)*100)/100:p.event==='B'?p.b:p.event==='S'?p.s:p.d
export function weightClass(w:number,classes:string[]){
  if(!Number.isFinite(w)||w<=0)return ''
  return [...classes].sort((a,b)=>parseFloat(a)-parseFloat(b)||a.length-b.length).find(c=>c.endsWith('+')?w>parseFloat(c):w<=+c)||''
}
// Class boundaries are independent of the available cells in a table.
export function classesFor(fed:string,sex:string,young=false){
 const men=sex==='M'
 if(fed==='BP')return (men?'53 59 66 74 83 93 105 120 120+':'43 47 52 57 63 69 76 84 84+').split(' ').slice(young?0:1)
 if(fed==='BDFPA')return (men?'52 56 60 67.5 75 82.5 90 100 110 125 145 145+':'44 47.5 50.5 53 55.5 58.5 63 70 80 90 110 110+').split(' ')
 if(fed==='ABPU'||fed==='BPU')return (men?'52 56 60 67.5 75 82.5 90 100 110 125 140 140+':'44 48 52 56 60 67.5 75 82.5 90 100 110 110+').split(' ')
 return []
}
export function validDate(d:string){
 return /^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d
}
export function bpAge(a:number){
 return !Number.isInteger(a)||a<14?'':a<=18?'Sub-Junior':a<=23?'Junior':a<40?'Open':'Masters '+Math.min(4,Math.floor(a/10)-3)
}
export function wpcAge(a:number,single:boolean){
 if(!Number.isInteger(a)||a<13)return ''
 if(a<16)return 'T1'
 if(a<18)return 'T2'
 if(a<20)return 'T3'
 if(a<24)return 'JUNIOR'
 if(a<40)return 'OPEN'
 if(single && a>=60)return 'M5'
 return a<80?'M'+(Math.floor(a/10)*2-7):''
}
export function ageConsistent(age:number,yearAge:number,date:string){
 if(!validDate(date))return false
 const min=age+2027-Number(date.slice(0,4))
 return yearAge===min||(yearAge===min+1&&!date.endsWith('-12-31'))
}
export function windowCheck(p:Profile,fed:string,from='',to=''){
 if(p.source==='gym')return 'Gym or projected lifts only.'
 if(p.source==='UKIPL'&&['BPU','ABPU'].includes(fed)&&p.event==='SBD')return 'Different federation. The published UKIPL route references 2026. Confirm 2027 recognition, qualifying event, A/BPU membership at weigh-in and invitation. Finals and standalone events excluded.'
 if(p.source!==fed)return 'Different federation. Check any recognised transfer route.'
 if(!p.date)return 'Meet date missing.'
 if(!validDate(p.date))return 'Invalid meet date.'
 if((fed==='ABPU'||fed==='BPU')&&p.event!=='SBD'&&p.date>='2027-02-28')return 'Check timing. The Arnold pages disagree on the entry deadline. Do not assume a late result counts.'
 if((fed==='ABPU'||fed==='BPU')&&p.event==='SBD'&&(p.date<'2026-07-01'||p.date>'2027-05-31'))return 'Outside the published season for the usual qualifying route.'
 if((from&&p.date<from)||(to&&p.date>to))return 'Outside the listed window.'
 if(['BP','ABPU','BDFPA'].includes(fed) && p.tested!=='yes')return 'Tested division required.'
 if(fed==='BPU' && p.tested==='yes')return 'Check the ABPU route for tested results.'
 if(fed==='BPU'&&p.tested!=='no')return 'Confirm the untested division.'
 if(to&&!from)return 'Within the end cut-off only. Verify the start date and meet.'
 return from&&to?'Date in range. Check the meet and category.':'Check the qualifying meet and window.'
}
export function compare(p:Profile,tables:Tables){
 return Object.keys(names).map(fed=>{
  let div='',label='',url=fed,note='',title='',from='',to='',deadline='',gear=p.gear
  const full=p.event==='SBD', a=p.age, single=!full
  let keys=[p.event]
  if(fed==='BP'){
    div=bpAge(p.yearAge)
    title=p.event==='B'?'British Bench':full?(gear==='Single-ply'?'British Equipped':gear==='Raw'?'British Classic · '+(div||'Check age'):'Check equipment'):'Check discipline'
    if(p.event==='B'&&['Raw','Single-ply'].includes(gear)){url='BPbench';deadline='2027-01-16'}
    else if(full&&div==='Sub-Junior'&&gear==='Raw'){url='BPsub';to='2026-12-27';deadline='2027-01-03'}
    if(gear==='Single-ply')gear='Ply'
    note='IPF-sanctioned meet required. Registration and a place offer are separate steps. Age uses the 2027 calendar year. Minimum age 14 on the day.'
    if(url==='BPbench')note+=' Offers from 17 Jan. Special Olympics classes use registration and classification instead of these totals.'
    if(url==='BPsub')note+=' Offers from 4 Jan. The panel can consider dispensation requests.'
    if(url==='BPbench'||url==='BPsub')note+=' Places depend on verified results in class. Follow the acceptance and payment deadlines in your offer.'
    if(single&&p.event!=='B')note='No standalone British Powerlifting championship verified for this lift. Check the calendar.'
  }else if(fed==='BPU'||fed==='ABPU'){
    div=wpcAge(a,single);url='qt';deadline=full?'2027-06-20':''
    title=full?'British Championships':p.event==='S'?'No squat table':'Arnold UK'
    if(['Single-ply','Multi-ply'].includes(gear))gear='Ply'
    if(single&&gear==='Unlimited')gear='Ply'
    note='Use a recognised 2026–27 qualifier. Confirm class and invitation.'+(single?' A qualifying bench or deadlift from full power can count. ':' Check membership before relying on associate events.')
    if(single&&div==='M3')note+=' The 50–59 header is inconsistent. No number shown.'
    if(single&&gear==='Wraps')note+=' Single-lift tables do not list wraps separately.'
    if(single)note+=' 2026 class winners at the UK Games, defending British champions and applicable WPC/AWPC world champions have alternate routes. Entry dates conflict (28 Feb on event page, 1 Mar on calendar). Check your invitation before 28 Feb.'
    else note+=' Season runs after the July 2026 British finals through May 2027. Confirm exact cut-offs.'
    note+=' Check any age or weight change with the organiser.'
    if(p.event==='S'){url='BPU';note='No standalone squat route verified.'}
    if(single&&div==='M5')label='M5+'
    else if(div.startsWith('M'))label=div+' / M'+(+div.slice(1)+1)
  }else if(fed==='BDFPA'){
    const i=[15,17,19,23,39,44,49,54,59,64,69,74,79,84,89].findIndex(v=>a<=v)
    div=i<0||a<14?'':String(i)
    label=div?(['T1','T2','T3','Junior','Open'][i]||'M'+(i-4)):''
    if(gear==='Single-ply')gear='Ply'
    url='df';title='National openers';keys=full?['S','B','D']:keys
    note='Minimum opening weights apply to each lift separately. Divisional events have no minimum. After the relevant national event, divisional results count towards next year. A full-power lift can support a single lift. Separate singles cannot form a total. Confirm equipment and actual openers.'
  }else if(fed==='WRPF-UK'){
    url='wr';title='National Series';from='2026-09-01';to=full?'2027-08-31':'2027-04-30'
    note='UK and international WRPF platforms count, excluding National and Pro Series. Qualify in the age group on the day. Moving up in weight or equipment requires the higher standard. Moving down in weight requires a result in that class. A title defence requires the original age, weight and equipment class. Verify invitation separately.'
    if(p.event==='S'){from=to='';note='No standalone squat route verified.'}
  }else{
    title='Check with organiser'
    note=({UKIPL:'Combined British Championships are 2–3 October in Manchester. Rhyl, Bristol and Swansea list different tested and untested classification requirements. Use the UKIPL calculator and confirm the class with the organiser. A combined meet does not guarantee recognition by either federation.',BPF:'Full power and single lifts. Check the tested or untested division for each meet.','GPC-GB':'Combined qualifiers are listed under UKIPL. Check the GPC entry conditions.','GPC-Scotland':'Use the Scottish entry forms to confirm dates and classes.',UKPU:'Historical results only. No verified 2027 calendar linked.'} as Record<string,string>)[fed]
  }
  const parts=keys.map(e=>{
    const row=tables[[fed,e,p.sex,gear,div].join('/')]||{}
    const wc=weightClass(p.weight,classesFor(fed,p.sex,p.yearAge<=23))
    return {e,wc,v:row[wc],actual:score({...p,event:e})}
  })
  const known=!!div&&parts.every(t=>Number.isFinite(t.v)&&t.v>0&&Number.isFinite(t.actual)&&t.actual>0)
  const gap=known?Math.round(parts.reduce((n,t)=>n+Math.max(0,t.v-t.actual),0)*100)/100:null
  return {fed,url,title,note,parts,known,gap,div:label||div,wc:known?parts[0].wc:'',deadline,from,to,check:!known&&!to?'No verified qualification check for this selection.':windowCheck(p,fed,from,to)}
 })
}

type Records = {
 Raw:Record<string,number[][]>, 'Single-ply':Record<string,number[][]>,
 df:Record<string,Record<string,number[]>>
}
export function benchmarks(p:Profile,fed:string,data:Records){
 const bp=fed==='BP',age=bp?p.yearAge:p.age
 const wc=weightClass(p.weight,classesFor(fed,p.sex,bp&&age<=23))
 const groups:Record<string,number[]>={}
 if(age<14||!wc||!['Raw','Single-ply'].includes(p.gear))return {wc,groups}
 if(bp){
  const rows=data[p.gear as 'Raw'|'Single-ply'][p.sex+wc]
  if(rows){
   const labels=['U16','U18','U23','Open','M1','M2','M3','M4','M5','M6'].slice(p.gear==='Raw'?0:1)
   labels.forEach((key,i)=>{if(rows.some(row=>row[i]>0))groups[key]=rows.map(row=>row[i])})
  }
 }else if(fed==='BDFPA'&&p.event==='SBD'){
  Object.assign(groups,data.df[p.gear+'/'+p.sex+wc]||{})
 }
 return {wc,groups}
}
