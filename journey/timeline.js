const start=-.42,end=2.81
const chapters=[
[start,'OTK Kart Group   /   Prevalle, Italy','Born in<br><em>Italy.</em>','ROK Cup South Africa   /   2027'],
[-.16,'Italy   /   Dispatch','Bound for<br>South Africa.',''],
[0,'Italy   /   South Africa','From<br>factory<br>to <em>grid.</em>','ROK Cup South Africa   ·   2027'],
[.297,'Cape Town   /   South Africa','Landfall.',''],
[.47,'Road to the grid','Open engine<br>platform.','Own and prepare your engine'],
[.704,'South Africa   /   Paddock','Race<br>prep.',''],
[1.21,'Trackside   /   South Africa','Race<br>locally.',''],
[1.53,'Racing classes'],[1.86,'National calendar'],[2.36,'International opportunities'],
[2.485,'FIA Academy rounds'],[end,'ROK Cup   /   2027','Dream<br><em>globally.</em>','South African karting']]
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=x=>Math.min(1,Math.max(0,x))
const touchScreen=matchMedia('(pointer: coarse)')
let scrollRange=1,screenWidth=0,screenHeight=0
const limit=()=>scrollRange
// Match scroll distance to shot length in both directions, including chapter jumps.
const pacing=[[start,0],[.54,.96],[.805,1.49],[.97,1.96],[1.27,2.34],[1.414,2.73],[1.447,2.814],[1.5,3.09],[2.704,4.294],[end,4.54]]
function convertPoint(value,column){
 const other=1-column
 for(let n=1;n<pacing.length;n++){
  const a=pacing[n-1],b=pacing[n]
  if(value<=b[column])return a[other]+(b[other]-a[other])*clamp((value-a[column])/(b[column]-a[column]))
 }
 return pacing.at(-1)[other]
}
function scrollFraction(p){return convertPoint(p,0)/pacing.at(-1)[1]}
function playhead(y=scrollY){return convertPoint(clamp(y/limit())*pacing.at(-1)[1],1)}
function jump(i){goToPoint(chapters[i%chapters.length][0])}
const bars=chapters.map(([p,label],i)=>{let b=document.createElement('button');b.ariaLabel=label;b.title=label;b.onclick=()=>jump(i);document.querySelector('nav').append(b);return b})
let mobile,lengthPx,current=-1
// Keep the animation distance independent of the phone's collapsing toolbar.
let frameId=0,lastTime=0,shownY=0
function layout(){
 const touch=touchScreen.matches
 if(touch && screenWidth===innerWidth && Math.abs(innerHeight-screenHeight)<screenHeight*.3){
   if(!CSS.supports('height','100dvh')) document.body.style.height=(scrollRange+innerHeight)+'px'
   return
 }
 const fraction=screenWidth ? clamp(scrollY/scrollRange) : null
 screenWidth=innerWidth
 screenHeight=innerHeight
 mobile=matchMedia('(max-aspect-ratio:4/5)').matches
 document.body.style.height=''
 scrollRange=Math.max(1,document.documentElement.scrollHeight-innerHeight)
 if(touch){
   const viewport=CSS.supports('height','100dvh')?'100dvh':innerHeight+'px'
   document.body.style.height='calc('+scrollRange+'px + '+viewport+')'
   if(fraction!==null)scrollTo(0,Math.round(fraction*scrollRange))
 }
 lengthPx=$('road').getTotalLength()
 shownY=scrollY
 render(shownY)
}
function scheduleFrame(){
 if(!frameId)frameId=requestAnimationFrame(paint)
}
function paint(now){
 frameId=0
 const target=Math.max(0,Math.min(scrollRange,scrollY))
 const elapsed=lastTime ? Math.min(now-lastTime,50) : 16
 const delta=target-shownY
 // Ease the visuals only. Native touch momentum, keyboard and chapter links stay intact.
 if(touchScreen.matches && !reduce.matches && Math.abs(delta)>.5 && Math.abs(delta)<screenHeight){
   shownY+=delta*(1-Math.exp(-elapsed/48))
   lastTime=now
   scheduleFrame()
 }else{
   shownY=target
   lastTime=0
 }
 render(shownY)
}
// Fixed-position scenes all appear in the viewport to native lazy loading.
// Load the visible scene and its immediate neighbours, even on a chapter jump.
const mediaGroups = Array.from(scenes, scene => [...scene.querySelectorAll('[data-src]')])
function prepareScenes(index){
 for(const group of mediaGroups.slice(Math.max(0,index-1),index+2)){
   for(const image of group){
     image.setAttribute(image.localName==='image' ? 'href' : 'src',image.dataset.src)
   }
   group.length=0
 }
}
function render(y){
 let p=playhead(y),i=[-.294,-.037,.155,.4,.633,.901,1.496,1.814,2.155,2.41,2.704].filter(v=>p>=v).length
 if(i!==current){
 prepareScenes(i)
 scenes.forEach((scene,j)=>{scene.inert=j!==i})
 current=i;copy.dataset.scene=i;let [,label,title,sub]=chapters[i]
 copy.hidden=i>=7;copy.children[0].textContent=label;copy.children[1].innerHTML=title||"";copy.children[2].textContent=sub||""
 $('count').textContent=String(i+1).padStart(2,'0')+' / '+chapters.length
 $('next').textContent=['Scroll ↓','Set sail ↓','Landfall ↓','Onward ↓','Paddock ↓','To track ↓','Classes \u2193','Calendar \u2193','World \u2193','FIA rounds \u2193','Register \u2193','Replay ↑'][i]
 }
 if(reduce.matches)p=i===10?seriesPoint(academyIndex(p)):i===7||i===8?chapters[i][0]+.08*Math.max(0,Math.min(3,Math.round((p-chapters[i][0])/.08))):chapters[i][0]
 const t=(a,b)=>clamp((p-a)/(b-a))
 const ease=x=>x*x*(3-2*x)
 if(p<0){
   const push=ease(t(start,-.26)),load=ease(t(-.29,-.157))
   $('origin').style.objectPosition=mobile?'35% 50%':'50% 44%'
   $('origin').style.transformOrigin='38% 49%'
   $('origin').style.transform='scale('+(1+push*.48)+')'
   $('bay').style.objectPosition=mobile?(19+54*ease(t(-.247,-.143)))+'% 50%':'50% 50%'
   $('bay').style.transform='scale('+(1+.07*load)+')'
   for(const [name,direction,from,to] of [['leftDoor',-1,-.141,-.088],['rightDoor',1,-.112,-.064]]){
     const closed=ease(t(from,to))
     const door=$(name)
     door.style.transform='rotateY('+direction*91*(1-closed)+'deg)'
     door.style.setProperty('--shade',.65*(1-closed))
   }
   $('seal').style.setProperty('--clip',(100-100*ease(t(-.063,-.049)))+'%')
   $('loading').style.filter='brightness('+(1-.91*ease(t(-.043,-.012)))+')'
 }
 const fades=[1,t(-.33,-.258),t(-.033,0),t(.12,.19),t(.356,.398),ease(t(.535,.56)),ease(t(.736,.753)),ease(t(1.483,1.508)),t(1.79,1.833),t(2.13,2.18),t(2.384,2.431),t(2.675,2.728)]
 scenes.forEach((s,j)=>{s.style.opacity=fades[j];s.style.visibility=fades[j]===0||fades[j+1]===1?'hidden':'visible'
 bars[j].style.setProperty('--p',(j===chapters.length-1?(p>end-.001?100:0):100*t(chapters[j][0],chapters[j+1][0]))+'%')})
 if(i<7){
 copy.style.top=(mobile?[67,23,69,24,22,24,70,68]:[54,24,49,26,40,35,54,51])[i]+'%'
 copy.style.opacity=reduce.matches?1:[1-t(-.367,-.313),t(-.288,-.242)*(1-t(-.145,-.099)),t(-.037,0)*(1-t(.055,.137)),t(.249,.283)*(1-t(.315,.37)),t(.4,.45)*(1-t(.494,.535)),t(.637,.663)*(1-t(.713,.749)),t(1.179,1.197)*(1-t(1.246,1.274)),t(1.46,1.505)][i]
 }
 updateSeason(p,t,i)
 renderFia(p)
 if(!reduce.matches&&p>2.06){
   const flight=ease(t(2.35,2.433))
   $('global').style.transform='scale('+(1+flight*2.3)+')'
   $('atlas').style.transform='translateY(-50%) scale('+(.72+.28*ease(t(2.38,2.454)))+')'
   if(mobile)$('atlas').style.transform='translate(50%,-50%) scale('+(.72+.28*ease(t(2.38,2.454)))+')'
 }
 if(p>=-.033&&p<.398){
   $('sea').style.transform='translateX('+(mobile?0:17)+'%) scale('+(mobile?1.06:1.36)*(1+t(0,.19)*1.3)+')'
   $('sea').style.transformOrigin=mobile?'50% 30%':'50% 48%'
   const lowered=ease(t(.171,.282)),release=ease(t(.293,.339)),exit=t(.329,.401)**2
   const impact=t(.282,.305)
   const settle=.023*Math.sin(impact*Math.PI*2)*Math.exp(-impact*3)+.009*ease(impact)
   $('port').style.transform='scale(1.14) translateX('+(5-4*lowered-7*exit)+'%)'
   $('rig').style.transform='translateX('+(exit*32-5*(1-lowered))+'%) scaleY('+(1-settle)+')'
   $('box').style.transform='translate('+(-4*(1-lowered))+'%,'+(-74*(1-lowered))+'vh) rotate('+(1-lowered)*Math.sin(lowered*7)+'deg)'
   $('lift').style.transform='translateY('+(-85*release)+'vh)'
   $('lamp').style.opacity=ease(t(.303,.322))
 }
 if(p>=.35&&p<=.68)drive(p,t,ease)
 if(p>.518&&p<1.51)showRace(p,t,ease)
}
$('next').onclick=()=>jump(current+1)
addEventListener('resize',layout)
addEventListener('scroll',scheduleFrame,{passive:true})
addEventListener('pageshow',scheduleFrame)
layout()
