function drive(p,t,ease){
 const w=innerWidth,h=innerHeight
 const progress=t(.357,.55)
 const distance=1000+progress*(lengthPx-1960)+110*t(.55,.58)
 const at=d=>$('road').getPointAtLength(d)
 const a=at(distance),b=at(distance+1)
 const angle=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI
 const rise=ease(t(.355,.445)),dive=ease(t(.504,.565))
 const zoom=(1-rise)*Math.min(w*.007,h*.012)+rise*(mobile?1:1.25)*Math.min(h/800,w/430)+dive*Math.min(w/210,h/130)
 const x=w*((mobile ? .5 : .55)+.13*rise-.31*dive)
 const y=h*(.73-.12*rise+.07*dive)
 $('world').setAttribute('transform',`translate(${x} ${y}) scale(${zoom}) rotate(${-angle*.48}) translate(${-a.x} ${-a.y})`)
 $('lorry').setAttribute('transform',`translate(${a.x} ${a.y}) rotate(${angle})`)
 $('lorry').style.opacity=1-ease(t(.543,.562))
 $('kerb').style.opacity=t(.467,.527)
 $('lane').style.opacity=1-t(.467,.527)
}
