const root=document.documentElement,menuBtn=document.querySelector('.menu'),navBar=document.querySelector('.nav'),switcher=document.querySelector('#theme'),motionBtn=document.querySelector('#motion');
function updatePrefs(){
 switcher.setAttribute('aria-pressed',root.dataset.theme==='dark');
 motionBtn.textContent=root.classList.contains('still')?'Use system motion':'Reduce motion';
 try{localStorage.setItem('sdTheme',root.dataset.theme);localStorage.setItem('sdStill',root.classList.contains('still'))}catch{}
}
updatePrefs()
switcher.onclick=()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';updatePrefs()}
motionBtn.onclick=()=>{root.classList.toggle('still');updatePrefs()}
navBar.addEventListener('click',e=>{if(e.target.closest('a')&&navBar.classList.contains('open'))menuBtn.click()})
matchMedia('(max-width:960px)').addEventListener?.('change',()=>{if(navBar.classList.contains('open'))menuBtn.click()})
menuBtn.onclick=()=>menuBtn.setAttribute('aria-expanded',navBar.classList.toggle('open'))
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&navBar.classList.contains('open')){menuBtn.click();menuBtn.focus()}})
document.addEventListener('click',e=>{if(!e.target.closest('.bar')&&navBar.classList.contains('open'))menuBtn.click()})
const art=document.querySelector('.art')
if(art)art.onpointermove=e=>{if(!root.classList.contains('still')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){let r=art.getBoundingClientRect();art.style.setProperty('--rx',(0.5-(e.clientY-r.top)/r.height)*22+'deg');art.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*24+'deg')}}
const form=document.querySelector('#enquiry')
if(form){
 const pack=new URLSearchParams(location.search).get('package')
 if([...form.service.options].some(o=>o.value===pack))form.service.value=pack
 for(const input of [form.person,form.brief])input.oninput=()=>input.setCustomValidity('')
 form.onsubmit=e=>{e.preventDefault();if(!form.brief.value.trim()){form.brief.setCustomValidity('Please describe the project.');form.brief.reportValidity();return}let message='Hi SabDigital, I’m '+form.person.value.trim()+'. Please quote for '+form.service.value+'.\n'+form.brief.value.trim();location.href='https://wa.me/918278072001?text='+encodeURIComponent(message)}
}
if(form)form.querySelector('fieldset').disabled=false
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const motionOK=()=>!root.classList.contains('still')&&!reduced.matches
const animateSD=(el,frames,options)=>motionOK()&&el.animate?.(frames,{duration:500,easing:'cubic-bezier(.2,.75,.25,1)',...options})
function clearMotion(){
 if(!motionOK()){
  document.querySelectorAll('#spot-view>div:not(:last-child)').forEach(el=>el.remove())
  document.getAnimations().forEach(a=>{if(!a.animationName)a.cancel()})
  document.querySelectorAll('.art,.tile,.box').forEach(el=>['--rx','--ry','--tiltX','--tiltY'].forEach(v=>el.style.removeProperty(v)))
 }
}
motionBtn.addEventListener('click',clearMotion)
reduced.addEventListener?.('change',clearMotion)
if(art)art.onpointerleave=()=>{art.style.removeProperty('--rx');art.style.removeProperty('--ry')}
if('IntersectionObserver'in window){
 const observe=new IntersectionObserver(items=>{
  let index=0
  for(const entry of items)if(entry.isIntersecting){
   const el=entry.target
   observe.unobserve(el)
   animateSD(el,[{opacity:0,translate:'0 22px'},{opacity:1,translate:'0 0'}],{delay:Math.min(index++,4)*64,duration:630,fill:'backwards'})
  }
 },{rootMargin:'0px 0px -2% 0px'})
 document.querySelectorAll('.brand-plate,.client-work,.box,.tile,.spot,.compare,.services .service,.sc-preview,.photo,.faq details,.lead h1,.lead .copy').forEach(el=>observe.observe(el))
}
document.querySelectorAll('.tile,.box').forEach(el=>{
 el.onpointermove=e=>{
  if(!motionOK()||e.pointerType==='touch')return
  const rect=el.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height
  el.style.setProperty('--x',100*x+'%');el.style.setProperty('--y',100*y+'%')
  el.style.setProperty('--tiltX',(0.5-y)*14+'deg');el.style.setProperty('--tiltY',(x-.5)*15+'deg')
 }
})
const preview=document.querySelector('#spot-view')
if(preview){
 const slides=[
 ['journey','Travel demo','Haryana Travels','journey','Plan a trip from Bhiwani and find a vehicle that fits your group.'],
 ['academy','Education','Cedar Ridge Academy','school','Explore classes and see how parents can plan a campus visit.'],
 ['clinic','Healthcare','Riverbend Hospital','clinic','Find a department, check clinic hours and try choosing a visit time.'],
 ['harvest','Groceries','Fresh Market','grocery','Build a basket, change quantities and watch the total update.'],
 ['dhaba','Dining','Mitra Da Dhaba','food','Browse the menu and find something to share at the table.']]
 const controls=document.querySelector('.spot-controls'),dots=controls.querySelector('.dots'),desc=document.querySelector('#spot-desc')
 let active=0,gesture=null,swiped=false
 const buttons=slides.map((slide,i)=>{
  const btn=document.createElement('button')
  btn.setAttribute('aria-label','Show '+slide[2]);btn.onclick=()=>show(i,i<active?-1:1)
  dots.append(btn);return btn
 })
 function show(i,dir){
  active=(i+slides.length)%slides.length
  const [key,sector,name,img,line]=slides[active]
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===active))
  const card=document.createElement('div')
  card.innerHTML='<img alt="" loading="lazy" src="'+img+'.webp"><small>0'+(active+1)+' / 05　 '+sector+'</small><strong>'+name+' ↗</strong>'
  preview.href='demo.html?project='+key
  document.querySelector('#spot-link').href=preview.getAttribute('href')
  preview.setAttribute('aria-label','Try '+name)
  desc.textContent=line
  const last=preview.lastElementChild
  last?.getAnimations().forEach(a=>a.cancel())
  desc.getAnimations().forEach(a=>a.cancel())
  preview.replaceChildren(...(last&&motionOK()?[last]:[]),card)
  if(last&&motionOK()){
   last.style.pointerEvents='none'
   const leaving=animateSD(last,[{transform:'translateX(0)'},{transform:'translateX('+(-100*dir)+'%)'}],{fill:'forwards'})
   if(leaving)leaving.onfinish=()=>last.remove();else last.remove()
   animateSD(card,[{transform:'translateX('+(100*dir)+'%)'},{transform:'translateX(0)'}])
   animateSD(desc,[{opacity:.1,translate:'0 9px'},{opacity:1,translate:'0 0'}])
  }
 }
 const step=dir=>show(active+dir,dir)
 controls.firstElementChild.onclick=()=>step(-1)
 controls.lastElementChild.onclick=()=>step(1)
 document.querySelector('.spot').onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}}
 preview.ondragstart=e=>e.preventDefault()
 preview.onpointerdown=e=>{swiped=false;gesture=[e.clientX,e.clientY];preview.setPointerCapture(e.pointerId)}
 preview.onpointercancel=()=>gesture=null
 preview.onpointerup=e=>{if(!gesture)return;const dx=e.clientX-gesture[0],dy=e.clientY-gesture[1];if(Math.abs(dx)>38&&Math.abs(dx)>Math.abs(dy)){swiped=true;step(dx<0?1:-1)}gesture=null}
 preview.onclick=e=>{if(swiped&&e.detail)e.preventDefault();swiped=false}
 show(0,1)
}
const swatches=document.querySelector('.sc-swatches')
if(swatches)swatches.addEventListener('click',event=>{
 if(!event.target.closest('button'))return
 animateSD(document.querySelector('.sc-card'),[{scale:1},{scale:.96,offset:.35},{scale:1}],{duration:440})
})
const heroMotion=document.querySelector('.hero')
if(heroMotion&&'IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
 heroMotion.querySelectorAll('.art img,.orbit,.plus').forEach(item=>item.style.animationPlayState=entry.isIntersecting?'running':'paused')
}).observe(heroMotion)
