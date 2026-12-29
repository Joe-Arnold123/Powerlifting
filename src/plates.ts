// Plate weights are in kg. Work in half steps of 1.25 kg per side.
const plateSpecs = [
 [25, '#f24745', 128, 20], [20, '#348af6', 128, 18],
 [15, '#ffce3f', 116, 16], [10, '#28ba7f', 104, 14],
 [5, '#f3f7f6', 85, 12], [2.5, '#687781', 69, 10], [1.25, '#bcc7cb', 56, 8]
] as const
export function loadBar(target:number) {
 if(!Number.isFinite(target) || target<20 || target>700)return null
 let units=Math.round((target-20)/2.5)
 const total=20+units*2.5
 const plates=plateSpecs.map(([kg,colour,height,width])=>{
  const count=Math.floor(units/(kg/1.25))
  units-=count*(kg/1.25)
  return {kg,colour,height,width,count}
 }).filter(plate=>plate.count)
 return {total,plates}
}
export function barDiagram(target:number,lift:string) {
 const load=loadBar(target)
 if(!load)return '<div class="loadout"><b>'+lift+' · '+target+' kg</b><small>Outside the 20–700 kg bar range</small></div>'
 const {total,plates}=load
 const details=plates.map(({kg,colour,count})=>'<span><i style="background:'+colour+'"></i>'+count+' × '+kg+' kg</span>').join('')
 const width=plates.reduce((sum,p)=>sum+(p.width+2)*p.count,0)
 const factor=Math.min(1,126/width)
 let x=151
 const stack=plates.map(({kg,colour,count,height,width})=>Array.from({length:count},()=>{
  const w=width*factor
  const shape=`<g transform="translate(${x} ${-height/2})" data-kg="${kg}">
   <rect width="${w}" height="${height}" rx="${Math.min(4,w/3)}" fill="${colour}"/>
   <rect width="${w}" height="${height}" rx="${Math.min(4,w/3)}" fill="url(#rim)"/>
   <path d="M2 6v${height-12}" stroke="#fff" stroke-opacity=".24" stroke-width="1.4"/>
  </g>`
  x+=w+2*factor
  return shape
 }).join('')).join('')
 const end=`<rect x="146" y="-9" width="145" height="18" rx="2" fill="url(#steel)"/>
  <rect x="137" y="-15" width="12" height="30" rx="2" fill="url(#steel)"/>
  <path d="M142 -14v28M286 -9v18" stroke="#14242b" stroke-width="2"/>
  <rect x="20" y="-5" width="115" height="10" fill="url(#grip)"/>
  <path d="M88 -5v10" stroke="#edf5fa" stroke-width="4"/>
  ${stack}`
 return `<figure class="loadout" aria-label="${lift} plate loading">
  <div class="load-title"><strong>${lift} · ${total} kg</strong><span>20 kg bar</span></div>
  <svg aria-hidden="true" class="loaded-bar" viewBox="-300 -74 600 148">
   <defs>
    <linearGradient id="steel" x2="0" y2="1"><stop stop-color="#83959f"/><stop offset=".24" stop-color="#f6fcff"/><stop offset=".5" stop-color="#b9c6cb"/><stop offset=".8" stop-color="#697980"/><stop offset="1" stop-color="#b3c1c7"/></linearGradient>
    <linearGradient id="rim" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".38"/><stop offset=".08" stop-color="#fff" stop-opacity=".06"/><stop offset=".54" stop-opacity="0"/><stop offset="1" stop-opacity=".23"/></linearGradient>
    <pattern id="grip" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 0l5 5M0 5l5-5" stroke="#18242a" opacity=".38" stroke-width=".85"/></pattern>
   </defs>
   <rect x="-140" y="-5" width="280" height="10" fill="url(#steel)"/>
   <rect x="-13" y="-5" width="26" height="10" fill="url(#grip)"/>
   <g>${end}</g><g transform="scale(-1 1)">${end}</g>
  </svg>
  <figcaption>${plates.length?'Per side'+details:'Empty bar'}</figcaption>
  ${total!==target?'<small>Nearest load in 2.5 kg steps</small>':''}
 </figure>`
}
