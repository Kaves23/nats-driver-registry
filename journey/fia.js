// Approximate venue positions for the map. Links search by circuit name.
const venues=[
 ['Zuera','Spain','1–4 Apr',-.76,41.85,'Circuito Internacional de Zuera',true],
 ['Kristianstad','Sweden','22–25 Apr',14.1,56.0,'Asum Ring Kristianstad'],
 ['Genk','Belgium','10–13 Jun',5.56,50.99,'Karting Genk'],
 ['Wackersdorf','Germany','1–4 Jul',12.21,49.32,'Prokart Raceland Wackersdorf',true],
 ['Třinec','Czechia','29 Jul–1 Aug',18.66,49.67,'Steel Ring Trinec'],
 ['Sarno–Napoli','Italy','2–5 Sep',14.57,40.85,'Circuito Internazionale Napoli Sarno',true],
]
const academyRounds=[[1,3,5],[0,2,4]]
const switches=Array.from($('series').children)
const seriesPoint=i=>2.485+.14*i
const academyIndex=p=>Number(p>=2.555)
switches.forEach((button,i)=>button.onclick=()=>goToPoint(seriesPoint(i)))
$('academyJump').onclick=()=>goToPoint(seriesPoint(0))
let lastGroup=-1
function renderFia(p){
 if(p<2.38)return
 const group=academyIndex(p)
 if(group!==lastGroup){
  lastGroup=group
  switches.forEach((button,i)=>button.setAttribute('aria-pressed',i===group))
  const ids=academyRounds[group]
  const [x,y,w,h]=[336,60,72,54]
  $('fiaMap').setAttribute('viewBox',[x,y,w,h].join(' '))
  $('markers').replaceChildren()
  $('venues').replaceChildren()
  const coords=[]
  ids.forEach((idx,j)=>{
   const [name,country,date,lon,lat,query,provisional]=venues[idx]
   const X=360+2*lon,Y=180-2*lat
   coords.push(X+','+Y)
   const link=document.createElement('a')
   link.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query+', '+country)
   link.target='_blank'
   link.rel='noopener'
   link.ariaLabel=name+' '+country+', '+date+' 2027. Open in Google Maps'
   const pin=link.cloneNode()
   pin.style.left=100*(X-x)/w+'%'
   pin.style.top=100*(Y-y)/h+'%'
   pin.textContent=j+1
   link.innerHTML='<b>0'+(j+1)+'</b><strong>'+name+(provisional?'*':'')+'<sub>'+country+'</sub></strong><span>'+date+' ↗</span>'
   link.title=pin.title=name+', '+country+' · '+date+' 2027'
   for(const el of [link,pin]){
    const mark=active=>[link,pin].forEach(node=>node.classList.toggle('hot',active))
    el.onmouseenter=el.onfocus=()=>mark(true)
    el.onmouseleave=el.onblur=()=>mark(false)
   }
   $('markers').append(pin)
   $('venues').append(link)
  })
  $('tour').setAttribute('d','M'+coords.join(' L'))
  $('fineprint').firstChild.textContent=ids.some(idx=>venues[idx][6])?'* Subject to circuit homologation':'Open a venue in Google Maps'
 }
 $('tour').style.strokeDashoffset=reduce.matches?0:1-clamp((p-seriesPoint(group)+.064)/.063)
}