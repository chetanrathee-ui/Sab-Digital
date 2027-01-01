(()=>{
'use strict'
const data={
 journey:['Haryana Travels','journey','Private road trips · Haryana','From Bhiwani<br>to the hills.','Pick a destination and find a vehicle that fits your group, from a quick airport run to a weekend away.','Plan a trip','Your route from Bhiwani','<path d="M2 32 15 9l6 11 5-9 12 21H2Zm7-12h12m3 1h8"/>'],
 academy:['Cedar Ridge Academy','school','Admissions · 2027–28','A place<br>to grow.','From the first chapter book to the final science project, see what a day at Cedar Ridge could look like.','Explore classes','Learning at every stage','<path d="M5 5h30v16q0 10-15 16Q5 31 5 21ZM20 15q-5-4-10-3v12q6-1 10 3 4-4 10-3V12q-5-1-10 3v12"/>'],
 clinic:['Riverbend Hospital','clinic','Outpatient services','Care close<br>to home.','Find a department, check opening hours and preview a visit before you arrive.','Find a clinic','Plan your visit','<path d="M14 4h12v10h10v12H26v10H14V26H4V14h10Z"/>'],
 harvest:['Fresh Market','grocery','The neighbourhood grocer','Fresh from<br>the farm.','Fill a basket with seasonal fruit, leafy greens and everyday staples. Check your total as you shop.','Shop produce','Market picks','<path d="M20 34Q-1 20 6 7q16 0 14 27Zm0-8Q15 6 36 4q1 21-16 22ZM11 15l9 19 8-21"/>'],
 dhaba:['Mitra Da Dhaba','food','Punjabi kitchen','Straight from<br>the tandoor.','Flaky parathas, slow-cooked dal and a glass of cold lassi. Choose a few favourites to share.','See the menu','From our kitchen','<path d="M3 21h34q-3 13-17 13T3 21Zm9-5Q8 12 12 7m8 9q-5-5 0-12m8 12q-4-4 0-9M10 35h20"/>']
}
const keys=Object.keys(data),id=new URLSearchParams(location.search).get('project')
const key=keys.includes(id)?id:'journey', [name,image,tag,headline,intro,cta,section,mark]=data[key]
const $=s=>document.querySelector(s),el=document.documentElement
el.classList.add(key)
try{el.classList.toggle('still',localStorage.sdStill==='true')}catch{}
document.title=name+' · Demo | SabDigital'
$('#next').href='demo.html?project='+keys[(keys.indexOf(key)+1)%keys.length]
const items={
 harvest:[
 ['Apples','1 kg',120,'Fruit'],['Spinach','1 bunch',25,'Greens'],['Tomatoes','1 kg',40,'Vegetables'],['Bananas','6 pieces',45,'Fruit'],['Cucumber','500 g',30,'Vegetables'],['Coriander','1 bunch',15,'Greens'],['Carrots','500 g',35,'Vegetables'],['Oranges','1 kg',85,'Fruit']
 ],
 dhaba:[
 ['Aloo paratha','With curd and pickle',90,'Breakfast'],['Paneer paratha','Fresh paneer and coriander',120,'Breakfast'],['Masala chai','Ginger and cardamom',30,'Breakfast'],['Dal makhani','Black lentils and cream',190,'Mains'],['Kadhai paneer','Capsicum and crushed spices',240,'Mains'],['Butter naan','From the clay oven',50,'Mains'],['Sweet lassi','Chilled, lightly churned',70,'Drinks'],['Fresh lime soda','Sweet or salted',60,'Drinks'],['Masala chaas','Roasted cumin and mint',45,'Drinks']
 ]
}[key]
const routes={
 journey:[
 ['Manali','A mountain break','Follow the road through Chandigarh and Kullu. Break the drive overnight for shorter days on the road.',['Bhiwani departure','Chandigarh stop','Kullu valley','Manali arrival']],
 ['Jaipur','A weekend in the Pink City','Start early for Amber Fort and leave the afternoon free for the old markets.',['Bhiwani departure','Amber Fort','City Palace','Johari Bazaar']],
 ['Delhi airport','A direct airport transfer','Check your terminal and leave room in the schedule for traffic.',['Confirm pickup point','Check luggage space','Confirm departure terminal']]
 ],
 academy:[
 ['Primary','Classes 1–5','Reading, numeracy and discovery through stories and games.',['Morning story circle','Hands-on maths','Garden projects']],
 ['Middle','Classes 6–8','Students practise working independently and in teams.',['Science lab','Creative writing workshop','Team sports']],
 ['Senior','Classes 9–12','Students choose subjects and plan their next step.',['Subject electives','Examination workshops','University counselling']]
 ],
 clinic:[
 ['General medicine','Main building','Ground floor · Monday to Saturday · 9 am to 1 pm',['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],['9:00 am','10:30 am','12:15 pm']],
 ['Paediatrics','Children’s wing','First floor · Monday to Friday · 2 pm to 5 pm',['Monday','Tuesday','Wednesday','Thursday','Friday'],['2:00 pm','3:30 pm','4:15 pm']],
 ['Dental care','Outpatient block','Room 12 · Tuesday and Thursday · 10 am to 3 pm',['Tuesday','Thursday'],['10:00 am','11:30 am','2:30 pm']]
 ]
}[key]
const faq={
 journey:[['Can we plan extra stops?','Yes. Include your preferred stops and overnight stays when asking for an itinerary.'],['What details go into a quote?','A travel date, pickup location, route, passenger count and luggage estimate help the operator suggest a vehicle and price.']],
 academy:[['What can we see on a campus visit?','Explore the library, visit a classroom and meet the admissions team.'],['How can we prepare?','Select a school stage above and work through the visit checklist together.']],
 clinic:[['Where do I check in?','This fictional hospital uses a central reception desk for visitors. Select a department above to preview directions.'],['Is my appointment confirmed?','No. This demonstration displays fictional appointments and does not collect patient information.']],
 harvest:[['How do I change quantities?','Use the plus and minus controls beside any item. Your basket remains in view as you filter the market.'],['Can I place an order?','This is a sample basket. No orders or payments are processed.']],
 dhaba:[['Can I mix dishes from different sections?','Yes. Shortlist a main, then browse breads or drinks. Switch categories without losing your selections.'],['Will this send an order?','No. This sample menu lets you estimate the cost of a meal without ordering.']]
}[key]
const topLink=key==='journey'?'<a class="pill" href="#explore">Find a vehicle ↓</a>':items?'<a class="pill" href="#list" id="counter"></a>':'<a class="pill" href="#explore">'+(key==='academy'?'Admissions':'Visit planner')+' ↓</a>'
$('#demo').innerHTML=`
<header><div class="brand"><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.5" aria-hidden="true">${mark}</svg>${name}</div>
<nav aria-label="Demo navigation"><a href="#explore">${cta}</a><a href="#faq">FAQs</a>${topLink}</nav></header>
<div class="hero"><article><div class="eyebrow">${tag}</div><h1>${headline}</h1><p>${intro}</p><a class="pill" href="#explore">${cta} <span aria-hidden="true">↓</span></a></article><picture><img src="${image}.webp" alt="" fetchpriority="high"></picture></div>
<section id="explore"><small>Interactive demo</small><div class="row"><h2>${section}</h2>${items?'<input type="search" aria-label="Search items" placeholder="Search by name">':''}</div>
<div class="tabs"></div><div id="content"></div></section>
<section class="faq" id="faq"><h2>Common questions</h2>${faq.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')}</section>`
function tabs(labels,show){
 const row=$('.tabs')
 row.innerHTML=labels.map(l=>'<button>'+l+'</button>').join('')
 Array.from(row.children).forEach((b,i)=>b.onclick=()=>{
  for(const other of row.children)other.setAttribute('aria-pressed',other===b)
  show(i)
 })
 row.firstElementChild.click()
}
const select=(label,options)=>'<label>'+label+'<select>'+options.map(o=>'<option>'+o+'</option>').join('')+'</select></label>'
if(routes){
 const plans={journey:'Choose a vehicle',academy:'Campus visit checklist',clinic:'Sample appointment'}
 const completed=new Set()
 tabs(routes.map(d=>d[0]),i=>{
  const [label,title,copy,steps,times]=routes[i]
  const checklist=['Review '+label.toLowerCase()+' classes','List questions for the teachers','Plan a campus tour']
  let controls=''
  if(key==='academy')controls=checklist.map((s,j)=>'<label class="task"><input type="checkbox" '+(completed.has(i+'-'+j)?'checked':'')+'>'+s+'</label>').join('')
  if(key==='journey')controls=select('Passengers',Array.from({length:18},(_,i)=>i+1))+select('Baggage',['Day bags','Large suitcases'])
  if(key==='clinic')controls=select('Day',steps)+select('Time',times)
  $('#content').innerHTML=`<div class="panel enter"><article><h3>${title}</h3><p>${copy}</p>${times?'<b>Available days</b><p>'+steps.join(' · ')+'</p>':'<ul>'+steps.map(s=>'<li>'+s+'</li>').join('')+'</ul>'}</article><aside><h3>${plans[key]}</h3>${controls}<output aria-live="polite"></output></aside></div>`
  const result=$('aside output')
  function update(){
   const [a,b]=$('aside').querySelectorAll('select')
   if(key==='academy'){
    const tasks=[...$('aside').querySelectorAll('input')]
    tasks.forEach((t,j)=>t.checked?completed.add(i+'-'+j):completed.delete(i+'-'+j))
    const n=tasks.filter(t=>t.checked).length
    result.textContent=n===3?'Ready for your visit.':n+' of 3 tasks complete'
   }else if(key==='clinic')result.textContent=label+' · '+a.value+' at '+b.value+'. Preview only. No slot reserved.'
   else{
    const seats=Number(a.value)+(b.selectedIndex?2:0)
    const type=seats<=4?'Sedan':seats<=6?'SUV':seats<=12?'Traveller':'Mini coach'
    result.textContent='Suggested for '+label+' · '+type+'. Confirm seats and luggage space before booking.'
   }
  }
  $('aside').onchange=update
  update()
 })
}else{
 const list=key==='harvest'?'Basket':'Shortlist',qty=items.map(()=>0),search=$('input[type=search]')
 $('#content').innerHTML='<div class="shop"><div id="products"></div><aside id="list" class="order"><h3>Your '+list.toLowerCase()+'</h3><div aria-live="polite"></div><small>Sample prices · Preview only</small><button class="pill">Clear '+list.toLowerCase()+'</button></aside></div>'
 let category='All'
 const labels=['All',...new Set(items.map(t=>t[3]))]
 function update(){
  let total=0,count=0,lines=''
  qty.forEach((n,i)=>{
   const row=$('#product'+i)
   if(row){row.querySelector('output').textContent=n;row.querySelector('button').disabled=!n;row.querySelector('button:last-child').disabled=n===99}
   if(!n)return
   const [name,,price]=items[i]
   total+=n*price;count+=n
   lines+='<p><span>'+name+' × '+n+'</span><b>₹'+n*price+'</b></p>'
  })
  $('#counter').textContent=list+' ('+count+')'
  $('.order button').disabled=!count
  $('.order [aria-live]').innerHTML=(lines||'<p>Use + to add an item.</p>')+'<strong>Total ₹'+total+'</strong>'
 }
 function draw(){
  const q=search.value.toLowerCase().trim()
  let html=''
  items.forEach(([name,desc,price,group],i)=>{
   if((category!=='All'&&group!==category)||!name.toLowerCase().includes(q))return
   html+=`<div class="item enter" id="product${i}"><div><b>${name}</b><span>₹${price} · ${desc}</span></div><div class="steps"><button aria-label="Remove ${name}" data-i="${i}" data-n="-1">−</button><output>0</output><button aria-label="Add ${name}" data-i="${i}" data-n="1">+</button></div></div>`
  })
  $('#products').innerHTML=html||'<p>No matches. Try another name or category.</p>'
  update()
 }
 $('#products').onclick=e=>{
  if(!e.target.matches('button'))return
  const {i,n}=e.target.dataset
  qty[i]+=Number(n)
  update()
  if(e.target.disabled)e.target.parentElement.querySelector('button:not(:disabled)').focus()
 }
 $('.order button').onclick=()=>{qty.fill(0);update()}
 search.oninput=draw
 tabs(labels,i=>{category=labels[i];draw()})
}
})()
