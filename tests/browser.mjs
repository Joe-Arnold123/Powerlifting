import fs from 'node:fs'
import assert from 'node:assert/strict'
const base='http://127.0.0.1:8131/Powerlifting/'
const tab=(await (await fetch('http://127.0.0.1:'+(process.env.TEST_PORT||9444)+'/json')).json()).find(t=>t.url===base)
assert(tab,'Open the preview in a disposable Chromium test profile')
let failures=[]
const ws=new WebSocket(tab.webSocketDebuggerUrl)
await new Promise(r=>ws.onopen=r)
let id=0, calls=new Map()
ws.onmessage=({data})=>{const a=JSON.parse(data);if(a.id)calls.get(a.id)(a);else if(a.method==='Runtime.exceptionThrown'||a.method==='Log.entryAdded')failures.push(data.slice(0,400))}
const send=(method,params={})=>new Promise((r,j)=>{calls.set(++id,a=>a.error?j(a.error):r(a.result));ws.send(JSON.stringify({id,method,params}))})
const js=async expression=>{let a=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(a.exceptionDetails)throw Error(a.exceptionDetails.exception?.description);return a.result.value}
const pause=ms=>new Promise(r=>setTimeout(r,ms))
await send('Runtime.enable');await send('Log.enable')
const size=async(width,mobile)=>{await send('Emulation.setDeviceMetricsOverride',{width,height:860,mobile,deviceScaleFactor:1});await pause(250)}
const shot=async name=>process.env.SHOTS&&fs.writeFileSync(name+'.png',Buffer.from((await send('Page.captureScreenshot')).data,'base64'))
console.log(await js('[navigator.userAgent,typeof DecompressionStream,document.title]'))
const wait=async expr=>{
 for(let i=0;i<120;i++){
  try{if(await js(expr))return}catch{}
  await pause(50)
 }
 throw Error(expr+' timed out '+await js('document.body.innerText.slice(-400)')+JSON.stringify(failures))
}
const check=async expr=>assert.ok(await js(expr),expr)
const click=sel=>js('document.querySelector('+JSON.stringify(sel)+').click()')
const set=(id,v)=>js("(()=>{const el=document.getElementById('"+id+"');el.value="+JSON.stringify(v)+";for(const ev of ['input','change']) el.dispatchEvent(new Event(ev,{bubbles:true}))})()")
const key=async(key,n)=>{if(process.env.QT_KEYS){fs.writeFileSync('key',key);return}for(let type of ['rawKeyDown','keyUp'])await send('Input.dispatchKeyEvent',{type,key,code:key,windowsVirtualKeyCode:n,nativeVirtualKeyCode:n})}
const layout=async()=>check("document.documentElement.scrollWidth<=innerWidth+1 && (!dialog.open||dialog.scrollWidth<=dialog.clientWidth+1)")
const reload=async()=>{
 const before=await js('performance.timeOrigin')
 await send('Page.reload',{ignoreCache:true})
 await wait("performance.timeOrigin!=="+before+"&&document.readyState==='complete'&&document.querySelector('nav .on')")
}
await wait("document.querySelector('nav .on')")
await js("localStorage.removeItem('piq-v1')")
await reload()
for(const width of [1366,390,320]){
 await size(width,width<500)
 await send('Emulation.setTouchEmulationEnabled',{enabled:width<500})
 await wait("document.querySelector('#starter')")
 await check("!document.querySelector('.mass') && !document.querySelector('.loaded-bar')")
 await layout();await shot('welcome'+width)
 await click('nav a[href="#qualify"]');await wait("location.hash==='#qualify'");await reload()
 await check("!!document.querySelector('#starter') && !document.querySelector('#rules')")
 await click('nav a[href="#meets"]');await wait("document.querySelector('#list .meet')")
 await click('nav a[href="#sources"]');await wait("document.querySelector('.cards')")
 await click('nav a[href="#overview"]');await wait("document.querySelector('#starter')")
 await set('firstQuery','zzzzzzzz');await click('#starter button')
 await wait("document.querySelector('[data-manual]')");await click('[data-manual]')
 await check("['s','b','d','age','weight','yearAge'].every(k=>!ui(k))")
 await set('event','D');await set('d','210');await set('age','26');await set('yearAge','27');await set('weight','96')
 await click('#form .black');await wait("document.querySelector('.loaded-bar')")
 await check("document.querySelectorAll('[data-kg]').length===8 && $('.mass').textContent==='210kg'")
 await click('#edit');await set('event','SBD');await set('s','195');await set('b','125');await set('d','240');await click('#form .black')
 await reload();await check("p.d===240 && $('.mass').textContent==='560kg'")
 for(const page of ['overview' ,'qualify','meets','podiums','records','sources']){
  await click('nav a[href="#'+page+'"]')
  await wait("document.querySelector('nav .on').hash==='#"+page+"'")
  await reload()
  await check("document.querySelector('nav .on').hash==='#"+page+"'")
  if(page==='podiums'){
   await wait("document.querySelector('#pw')")
   await set('pf','ABPU');await set('pw','100')
   await wait("document.querySelector('#marks .record')")
   await set('meetFilter','nonsensezzz');await check("$('#marks').innerText.includes('0 meets')")
   await set('meetFilter','')
  }
  if(page==='qualify'){
   await set('which','yes');await check("$('#rules').innerText.includes('ABPU')&& ![...document.querySelectorAll('#rules h3')].some(h=>h.innerText==='BPU')")
   await set('which','no');await check("document.querySelectorAll('#rules h3').length===1")
  }
  if(page==='meets'){
   await set('fed','ABPU');await set('month','03');await set('lift','D');await set('town','Birmingham')
   await check("document.querySelectorAll('#list .meet').length===1&&$('#list').innerText.includes('Arnold')")
   await set('lift','S');await check("!$('#list .meet')")
  }
  if(page==='records'){
   await check("document.querySelectorAll('.record').length===5")
   await set('recordFed','BDFPA');await check("$('#recordList').innerText.includes('762.5')")
   await set('recordDiv','T2');await check("$('#recordList').innerText.includes('675')")
  }
  await layout();await shot(page+width)
 }
 console.log('key test');await js("$('#find').focus()");await key('Enter',13);await wait("document.activeElement.id==='query'")
 await key('Escape',27);await wait("!dialog.open");await wait("document.activeElement.id==='find'")
 await click('#edit');await layout();await set('s','0');await click('#form .black');await check("$('#invalid').innerText.includes('positive')")
 await set('s','200');await set('source','BP');await check("!$('#date').checkValidity()")
 await set('date','2099-01-01');await check("!$('#form').checkValidity()")
 await set('source','gym');await set('gear','Single-ply');await click('#form .black')
 await click('nav a[href="#records"]');await wait("document.querySelector('#recordDiv')")
 await reload();await check("p.s===200&&document.querySelectorAll('.record').length===5")
 await click('nav a[href="#overview"]');await wait("document.querySelector('.hero')")
 await click('#edit');await click('[data-reset]');await reload()
 await set('firstQuery','Ray Williams');await click('#starter button')
 await wait("document.querySelector('[data-result]')")
 await set('query','zzzzzzzzz');await click('#lookup button')
 await wait("$('#found').innerText.includes('No match')")
 await set('query','Ray Williams');await click('#lookup button')
 await wait("document.querySelector('[data-result]')");await layout();await shot('search'+width)
 await click('[data-result]');await check("!$('#yearAge').checkValidity()&&!!$('#date').value")
 await set('yearAge','18');await click('#form .black');await check("dialog.open&&$('#invalid').innerText.includes('both ages')");await set('yearAge','41');await click('#form .black');await wait("!dialog.open")
 await reload();await check("p.source!=='gym'&&p.yearAge===41")
 await check("p.name.startsWith('Ray Williams') && $('.eyebrow').textContent.includes(p.name) && $('.load-title').textContent.includes(p.d+' kg')")
 await layout();await shot('saved'+width)
 await click('#edit');await click('[data-reset]');await reload();await check("!p && !localStorage.getItem('piq-v1') && !!$('#starter')")
 await click('nav a[href="#overview"]');await wait("document.querySelector('.hero')")
 console.log('PASS',width)
}
assert.deepEqual(failures,[])
ws.close()
