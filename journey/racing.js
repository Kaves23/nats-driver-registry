/* Each cut maps a section of scroll to a range of original frames. */
const cuts = [
  [.59,'garage',34,42,48],
  [.736,'mechanic',0,0,65],
  [.792,'wheel',0,0,44],
  [.817,'helmet',1,48,41],
  [.87,'visor',0,0,52],
  [.904,'grid',0,0,50],
  [.958,'grid',8,8,50],
  [.961,'grid',8,32,50],
  [1.022,'chase',1,46,51],
  [1.093,'outside',1,48,52],
  [1.175,'race',1,48,50],
  [1.239,'duel',9,46,50],
  [1.276,'autumn-pack',0,0,40],
  [1.305,'battle',1,25,51],
  [1.377,'turn38',0,0,50],
  [1.414,'straight',1,18,50],
  [1.447,'straight',18,18,50],
  [1.53,'turn38',0,0,50]
]
const cache=new Map()
function fileFor(index,frame){
 const name=cuts[index][1]
 if(name==='mechanic' && mobile)return 'tyre-prep.webp'
 return frame ? name+'/'+String(frame).padStart(2,'0')+'.webp' : name+'.webp'
}
function warm(url){
 if(!cache.has(url)){
   const im=new Image()
   im.decoding='async'
   im.src=url
   cache.set(url,im)
   if(cache.size>30)cache.delete(cache.keys().next().value)
 }
 return cache.get(url)
}
const truck=$('rig').cloneNode(true)
truck.querySelector('#lift').remove()
truck.querySelector('#lamp').remove()
for(const part of [truck,...truck.querySelectorAll('[id]')]){
 part.classList.add('second-'+part.id)
 part.removeAttribute('id')
}
$('returnRig').appendChild(truck)
let previous=.59,target='',direction=1,activeCut=-1,lastDisplayed=-1,targetFrame=0
// Keep notes between chapter headlines and tied to the footage in either scroll direction.
const raceNotes = [
  [.752, .817, 'In the paddock', 'Mini U10 and Mini 60 both use the Mini ROK engine.'],
  [.817, .892, 'In the paddock', 'Junior ROK and Senior ROK both use the ROK SV engine.'],
  [.914, .958, '2027 National Series', 'Four race weekends at iDube, Killarney, Vereeniging and Formula K.'],
  [1.034, 1.174, 'Your ROK pathway', 'Drivers can move from Mini U10 or Mini 60 to Junior ROK and then Senior ROK.'],
  [1.285, 1.411, 'Beyond the grid', 'Selected drivers can represent South Africa at the ROK Superfinal.']
]
function renderRaceBand(p,t,ease){
 const band=$('raceBand')
 const note=raceNotes.find(([from,to])=>p>=from && p<to)
 const label=note ? note[2] : p>=1.447?'TROPHIES':p>=1.411?'FINISH':'LAUNCH'
 const captionKey=note ? note[3] : label
 if(band.dataset.caption!==captionKey){
   band.dataset.caption=captionKey
   band.textContent=label
   band.classList.toggle('withNote',!!note)
   if(note){
     const line=document.createElement('span')
     line.textContent=note[3]
     band.append(line)
   }
 }
 const fade=(a,b)=>ease(t(a,a+.014))*(1-ease(t(b-.014,b)))
 band.style.opacity=note ? fade(note[0],note[1]) : fade(.965,1.034)+fade(1.411,1.488)
}
function showRace(p,t,ease){
 const k=Math.max(0,cuts.findLastIndex(c=>p>=c[0]))
 const [a,name,first,last,focus]=cuts[k]
 const u=t(a,cuts[k+1][0])
 const frame=first+Math.round((last-first)*(name==="battle" ? u+.09*Math.sin(2*Math.PI*u) : u))
 if(p!==previous)direction=Math.sign(p-previous)
 previous=p
 const url=fileFor(k,frame)
 const view=$('reel')
 if(url!==target){
   target=url
   targetFrame=frame
   if(activeCut!==k){activeCut=k;lastDisplayed=-1}
   const img=warm(url)
   const display=()=>{
     // While swiping, allow an intermediate frame that has finished decoding,
     // but never let a late load reverse the action or replace a newer cut.
     if(activeCut!==k)return
     if(target!==url && (!touchScreen.matches ||
       (lastDisplayed>=0 && (frame-lastDisplayed)*direction<=0) || (targetFrame-frame)*direction<0))return
     lastDisplayed=frame
     view.src=url
     $('film').dataset.cut=name
   }
   if(touchScreen.matches && img.decode) img.decode().then(display,()=>{if(img.naturalWidth)display()})
   else if(img.complete&&img.naturalWidth)display()
   else img.onload=display
   const ahead=touchScreen.matches ? 3 : 6
   for(let j=1;j<=ahead;j++){
     const n=frame+j*direction
     if(n>=first&&n<=last&&first)warm(fileFor(k,n))
     else{
       const next=cuts[k+direction]
       if(next)warm(fileFor(k+direction,next[direction>0?2:3]))
       break
     }
   }
 }
 const close=ease(t(.884,.901)),open=ease(t(.906,.919))
 const blink=close-open
 view.style.clipPath='inset('+blink*58+'% 0 '+blink*45+'%)'
 const cutLight=reduce.matches?1:1-.16*(1-ease(Math.min(1,Math.min(u,1-u)*12)))
 view.style.filter='brightness('+((1-blink*.83)*cutLight)+')'
 view.style.objectPosition=mobile?(name==='helmet'&&frame>27?52:focus)+'% 50%':'50% '+(name==='mechanic'?40:name==='visor'?41:name==='autumn-pack'?78:68)+'%'
 const move=ease(u)
 const push=name==='visor' ? .45+.5*move : name==='wheel' ? (mobile ? .08 : .18)+.12*move : name==='helmet' ? .32*move : !first ? .115*move : name==='grid'&&p>=.961 ? .09*move : 0
 const drift=name==='wheel' ? (mobile?0:-7-5*move) : name==='mechanic' ? (mobile?-1:2)*move : !first ? (k%2?1:-1)*move*2.3 : 0
 view.style.transform=reduce.matches?'none':'translateX('+drift+'%) scale('+(1+push)+')'
 // Follow the truck to a stop, then wipe directly into the pit crew.
 const travel=t(.545,.603)
 const arrive=1-(1-travel)**2.6
 const pushIn=ease(t(.586,.657))
 const reveal=ease(t(.605,.654))
 const macro=ease(t(.65,.739))
 $('pits').firstElementChild.style.transform='scale('+(1.07+.12*pushIn)+') translateX('+(2-4*arrive)+'%)'
 $('returnRig').style.transform='translateX('+(-115*(1-arrive))+'%) scale('+(1+pushIn*.31)+')'
 $('bench').style.clipPath='polygon(0 0,'+(126*reveal)+'% 0,'+(126*reveal-26)+'% 100%,0 100%)'
 $('tech').style.transform='scale('+(1+.055*macro)+')'
 $('detail').style.transform='scale('+(1.15-.15*macro)+')'
 const split=mobile?130-160*ease(t(.677,.712)):70-26*macro
 $('bench').style.setProperty('--split',split+'%')
 const slant=9.72*innerHeight/innerWidth
 const left=mobile?0:32
 const clip=x=>100*(x-left)/(100-left)/(1.15-.15*macro)+100*(1-1/(1.15-.15*macro))
 $('detail').style.clipPath='polygon('+clip(split+slant)+'% 0,100% 0,100% 100%,'+clip(split-slant)+'% 100%)'
 $('bench').style.setProperty('--ink',mobile ? .33 : .68)
 // Three silent excerpts from the Nationals reel, scrubbed in either direction.
 const awards=$('awards')
 awards.style.visibility=p>=1.447?'visible':'hidden'
 if(p>=1.42){
   const part=p<1.462?0:p<1.477?1:2
   const ranges=[[3,18],[35,51],[57,73]]
   ranges.forEach(([first,last],j)=>{
     const img=awards.children[j]
     const startShot=mobile?1.45+.015*j:1.45+.004*j
     const progress=t(startShot,startShot+(mobile ? .012 : .032))
     const frame=first+Math.round((last-first)*progress)
     img.hidden=mobile&&part!==j
     if(img.dataset.frame!==String(frame)){
       img.dataset.frame=frame
       img.src='trophies/'+String(frame).padStart(2,'0')+'.webp'
       if(!img.hidden)for(let n=1;n<=4;n++){
         const next=frame+n*direction
         if(next>=first&&next<=last)warm('trophies/'+String(next).padStart(2,'0')+'.webp')
       }
     }
   })
 }
 $('flag').style.transform='translateX('+(-125+250*ease(t(1.432,1.462)))+'%) skewX(-14deg)'
 renderRaceBand(p,t,ease)
}
