const classes2027=[
 ['Mini U10','Mini ROK'],['Mini 60','Mini ROK'],
 ['Junior ROK','Vortex ROK SV'],['Senior ROK','Vortex ROK SV']
]
const rounds2027=[
 ['iDube','26–27 Mar'],['Killarney','30 Apr–1 May'],
 ['Vereeniging','25–26 Jun'],['Formula K','10–11 Sep']
]
function goToPoint(point){
 scrollTo({top:Math.round(limit()*scrollFraction(point)),behavior:reduce.matches?'instant':'smooth'})
}
function makeChoices(id,rows,base){
 return rows.map(([label,value],idx)=>{
   const button=document.createElement('button')
   button.innerHTML=(id==='dates'?'0'+(idx+1)+' &nbsp; ':'')+label+'<span>'+value+'</span>'
   button.onclick=()=>goToPoint(base+.08*idx)
   $(id).appendChild(button)
   return button
 })
}
const classButtons=makeChoices('classRows',classes2027,1.53)
const roundButtons=makeChoices('dates',rounds2027,1.86)
function updateSeason(p,t,i){
 if(p<1.44)return
 const selected=(base)=>Math.max(0,Math.min(3,Math.floor((p-base+.04)/.08)))
 const level=selected(1.53),round=selected(1.86)
 showSeasonDetails(p,level,round,t)
 classButtons.forEach((b,j)=>b.setAttribute('aria-pressed',j===level))
 roundButtons.forEach((b,j)=>b.setAttribute('aria-pressed',j===round))
 const note=level<2?'International opportunity · ROK Superfinal':'International opportunities · ROK Superfinal, ROK Vegas and FIA Karting Academy'
 if($('classNote').textContent!==note)$('classNote').textContent=note
 Array.from($('legs').children).forEach((path,j)=>{
    const from=1.864+j*.08
    path.style.strokeDashoffset=1-(reduce.matches?Number(j<round):t(from,from+.075))
 })
 Array.from($('pins').children).forEach((pin,j)=>pin.classList.toggle('active',round===j))
 Array.from($('arcs').children).forEach((path,j)=>{
    path.style.strokeDashoffset=reduce.matches?0:1-t(2.18+j*.068,2.29+j*.068)
 })
}
// Schematic centre lines following the published event diagrams.
const outlines=[
 'M94 41 Q104 37 125 31 C149 25 162 6 190 6 Q208 5 221 19 Q242 38 222 50 Q184 74 149 77 C133 78 133 74 145 72 Q173 68 210 41 C224 30 202 21 180 26 Q131 40 51 71 C14 85 50 96 67 89 C77 85 60 76 76 70 Q146 47 162 43 C176 39 183 47 169 52 Q145 64 126 66 C110 68 102 70 100 82 Q97 101 68 101 H36 C-2 101 -4 89 18 78 Q61 55 94 41 Z',
 'M151 32 L197 13 C214 7 230 16 212 20 C202 22 206 28 197 32 L165 48 C151 52 147 45 158 43 C181 38 172 28 142 42 C128 48 152 53 139 59 L126 63 L50 99 Q46 101 13 98 Q2 97 21 90 C32 85 33 100 49 94 Q54 93 58 85 C60 79 71 80 79 73 C87 68 94 76 113 64 C120 59 98 55 114 48 Z',
 'M70 49 L97 41 C110 38 143 47 151 35 Q155 23 168 21 L196 14 Q211 10 205 25 L194 70 C192 83 163 81 168 69 L173 55 Q176 48 163 48 L112 45 Q103 45 79 59 L91 75 C100 86 126 60 138 68 L155 78 Q161 82 146 85 L84 97 C63 100 84 88 68 84 L17 70 Q7 66 20 62 Z',
 'M141 78 L197 78 Q204 78 204 71 L216 42 Q218 36 207 36 Q198 36 203 29 Q208 25 199 25 H181 Q175 25 175 31 V65 Q174 70 168 64 L134 39 Q131 36 123 36 H36 Q25 36 33 42 L70 57 Q76 59 73 68 L57 68 Q51 68 54 61 Q54 57 46 57 H22 Q15 57 15 62 V95 Q15 102 27 98 L51 81 Q55 78 66 78 H128 V67 H118 L82 49 Q73 43 85 43 H110 Q117 43 121 47 L141 69 Z'
]
const venuePhotos=['idube','turn74','autumn-pack','fk']
let shownClass=-1,shownRound=-1
function showSeasonDetails(p,level,round,t){
 if(level!==shownClass){
  shownClass=level
  const photo=new Image()
  photo.src='class'+level+'.jpg'
  photo.alt=classes2027[level][0]+' racing'
  photo.style.setProperty('--crop',['-61%','-48%','-43%','-43%'][level])
  $('classPhoto').replaceChildren(photo)
  $('spec').textContent=level<2?'60 cc  /  Two-stroke':'125 cc  /  Two-stroke'
 }
 if(round!==shownRound){
  shownRound=round
  $('venueShot').style.backgroundImage='url('+venuePhotos[round]+'.webp)'
  $('circuitPath').setAttribute('d',outlines[round])
 }
 const progress=t(1.82+.08*round,1.86+.08*round)
 $('circuitPath').style.strokeDashoffset=reduce.matches?0:1-progress
 $('venueShot').style.transform='scale('+(reduce.matches?1:1.09-.09*progress)+')'
 $('national').style.transform='scale('+(reduce.matches?1:1-.68*t(2.09,2.18))+')'
 const reveal=t(2.675,2.81)
 $('sunset').style.transform=reduce.matches?'none':'scale('+(1+.075*(1-reveal)**2)+')'
}

const quiz = $('classQuiz')
const ageRanges = [[7,10],[10,13],[11,14],[14,Infinity]]
$('findClass').onclick = () => {
  quiz.showModal()
  const choices = $('ageChoices')
  const selected = choices.querySelector('[aria-pressed=true]')
  const targetChoice = selected || choices.firstElementChild
  targetChoice.focus()
}
for (const [label,age] of [['6 or younger',6],['7–9',7],['10',10],['11–13',11],['14',14],['15+',15]]) {
  const choice = document.createElement('button')
  choice.textContent = label
  choice.setAttribute('aria-pressed','false')
  $('ageChoices').append(choice)
  choice.onclick = () => {
    for (const item of $('ageChoices').children) item.setAttribute('aria-pressed',item===choice)
    const matches = $('matches')
    matches.replaceChildren()
    classes2027.forEach(([name,engine],index) => {
      const [min,max] = ageRanges[index]
      if (age<min || age>max) return
      const card = document.createElement('button')
      const band = max===Infinity ? min+'+' : min+'–'+max
      card.innerHTML = '<img alt="" src="class'+index+'.jpg"><span>'+name+'<strong>Ages '+band+' · '+engine+'</strong></span><b aria-hidden="true">→</b>'
      card.onclick = () => {
        quiz.close()
        classButtons[index].click()
      }
      matches.append(card)
    })
    if (!matches.children.length) matches.textContent = 'The youngest class here is Mini U10, starting at age 7. Contact ROK Cup SA about getting started earlier.'
    else matches.prepend(matches.children.length===1 ? 'Explore your match' : 'Two classes match your age. Choose one to explore.')
  }
}
