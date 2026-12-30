const icons={
Dashboard:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
Papers:'M5 2h9l5 5v15H5z M14 2v6h5 M9 12h6 M9 16h5',
Practice:'M14 2 4 14h7l-1 8 10-13h-7z',
'Mock tests':'M9 2h6 M12 2v3 M18 7l2-2 M12 9v5l3 1 M21 14a9 9 0 1 1-18 0 9 9 0 1 1 18 0',
'My study':'M12 6Q7 2 2 5v15q5-3 10 0 5-3 10 0V5q-5-3-10 1v14',
Physics:'M13 2 4 14h7l-1 8 10-13h-7z', Chemistry:'M8 2h8 M10 2v8L4 20q0 2 2 2h12q2 0 2-2L14 10V2 M8 14h8',
Biology:'M3 21 15 9 M6 18C-1 4 16 6 21 2c0 16-7 19-15 16Z',Mathematics:'M2 12h4l4 9 5-18h7 M16 12l5 5m0-5-5 5',
moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0 M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1 1m14 14 1 1M4 20l1-1M19 5l1-1',
Correct:'M4 12l5 5L20 6',Incorrect:'M6 6l12 12M18 6 6 18',Accuracy:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 12h.1',Attempted:'M5 20V10m7 10V4m7 16v-7'}
function icon(k){return '<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[k]+'"/></svg>'}
function theme(change=false){
 if(change)d.dark=!d.dark
 document.documentElement.dataset.mode=d.dark?'dark':'light'
 $('theme').innerHTML=icon(d.dark?'sun':'moon')
 if(change)save()
}
theme()
function clean(v){return String(v||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')}
function dated(i){return new Date((day(dateKey())+i)*86400000).toISOString().slice(0,10)}
function rewards(days,right,streak,mocks,solved,goal){
 let xp=right*10+Object.keys(days).length*5,level=Math.floor(xp/500)+1
 let best=Math.max(0,...Object.values(days)),week=Array.from({length:7},(_,i)=>dated(i-6)),peak=Math.max(1,...week.map(k=>days[k]||0))
 let high=mocks.filter(l=>l.max).map(l=>Math.round(l.total/l.max*100))
 let badges=[['First correct',right>0],['3-day streak',streak>=3],['100 mastered',solved>=100],['Mock finisher',mocks.length>0],['Goal reached',best>=goal]]
 let month=Array.from({length:28},(_,i)=>dated(i-27))
 return '<div class="pair"><article><div class=line><h3>Weekly activity</h3><small>Questions answered</small></div><div class=chart>'+week.map(k=>'<div><b>'+(days[k]||0)+'</b><i style="height:'+Math.max(3,(days[k]||0)/peak*92)+'px"></i>'+new Date(k+'T12:00').toLocaleDateString('en',{weekday:'short'})+'</div>').join('')+'</div><p>Personal best · '+best+' answers in a day'+(high.length?' · '+Math.max(...high)+'% best mock':'')+'</p></article><article><div class=line><h3>Level '+level+'</h3><strong>'+xp+' XP</strong></div><progress max=500 value="'+xp%500+'"></progress><small>10 XP per correct answer · 5 per active day</small><div class=badges>'+badges.map(([t,b])=>'<span class="'+(b?'earned':'')+'">'+(b?'★ ':'◇ ')+t+'</span>').join('')+'</div></article></div><article><div class=line><h3>Study calendar</h3><small>Last 28 days · '+month.filter(k=>days[k]).length+' active</small></div><div class=cal>'+month.map(k=>'<span title="'+k+' · '+(days[k]||0)+' answers" class="'+(days[k]?'earned':'')+'">'+Number(k.slice(-2))+'</span>').join('')+'</div></article>'
}
function available(){let h=done();return [...new Map(pool.filter(q=>(!e||examOf(q)==e)&&(e!==1||q[0]<0||!isAipmt(papers[q[0]]))&&ready(q[0])&&!h[q[4]]&&!['?','skip','nonnegative'].includes(q[3])).map(q=>[q[4],q])).values()]}
function quick(revise=false){
 let set=available(),miss=set.filter(q=>d.errors[q[4]]),chap=new Set(miss.map(q=>q[6]))
 let qs=revise?[...draw(miss,5),...draw(set.filter(q=>!d.errors[q[4]]&&chap.has(q[6])),5)].slice(0,5):draw(set,5)
 if(qs.length<5)qs.push(...draw(set.filter(q=>!qs.includes(q)),5-qs.length))
 if(!qs.length)return notice('All available questions mastered.')
 startPractice(qs,true)
}
function notice(text,action,accept){
 const panel=$('actionPanel')
 panel.innerHTML='<h3>'+text+'</h3><div class=bar><button id=cancelAction>'+(accept?'Cancel':'Close')+'</button>'+(accept?'<button class=go id=acceptAction>'+action+'</button>':'')+'</div>'
 $('cancelAction').onclick=()=>panel.close()
 if(accept)$('acceptAction').onclick=()=>{panel.close();accept()}
 panel.showModal()
}
function startPractice(qs,fromHome=false){
 const start=()=>{if(fromHome)show(2);begin(qs,false)}
 if(localStorage.leafDraft)return notice('Replace your paused practice set?', 'Replace and start',start)
 start()
}
const sheets={Physics:['Motion at constant acceleration · v² = u² + 2as','Kinetic energy · K = mv²/2','Ohm’s law · V = IR','Photon energy · E = hf','Wave speed · v = fλ'],Chemistry:['Amount in moles · n = mass / molar mass','Ideal gas · PV = nRT','Cell reaction · ΔG = −nFE','First-order half-life · t½ = ln(2) / k','Osmotic pressure · π = iCRT'],Mathematics:['Quadratic roots · (−b ± √(b² − 4ac)) / (2a), a ≠ 0','Arithmetic series · Sₙ = n[2a + (n − 1)d] / 2','Identity · sin²x + cos²x = 1','Power rule · d(xⁿ)/dx = nxⁿ⁻¹','Conditional probability · P(A|B) = P(A∩B) / P(B), P(B) > 0'],Biology:['Hardy–Weinberg · p² + 2pq + q² = 1','Population density · N / area','Cardiac output · heart rate × stroke volume','Net primary productivity · GPP − respiration','Exponential growth · dN/dt = rN']}
function revision(){
 let list=pool.filter(q=>!e||examOf(q)==e),err=list.filter(q=>d.errors[q[4]])
 function group(t,arr){let set=[...new Map(arr.map(q=>[q[4],q])).values()];return '<details><summary>'+t+' · '+set.length+'</summary>'+set.map(q=>{let id=pool.indexOf(q);return '<details ontoggle="if(this.open)loadCard(this,'+id+')"><summary>'+nameOf(q)+' · '+q[6]+'</summary><p>'+clean(d['issue'+q[4]])+'</p><img class=paperpic alt="Question"><details><summary>Reveal answer</summary>'+q[3]+explain(q)+'</details>'+sourceLink(q)+' <button onclick="bookmark('+id+',this)">'+markLabel(q)+'</button></details>'}).join('')+'</details>'}
 return '<article><div class=line><h3>Revision centre</h3><button class=go onclick="quick(true)">Daily revision →</button></div><p>Five questions, starting with outstanding mistakes and related chapters when available.</p>'+group('Mistake notebook',err)+group('Bookmarked questions',list.filter(q=>d['mark'+q[4]]))+group('Locally reported questions',list.filter(q=>d['issue'+q[4]]))+'<details><summary>Weak chapters</summary>'+uniq(err.map(q=>q[6])).map(k=>'<p>'+k+' · '+err.filter(q=>q[6]==k).length+' to review</p>').join('')+(!err.length?'No outstanding mistakes.':'')+'</details><details><summary>Formula sheets</summary>'+Object.entries(sheets).filter(([s])=>!e||s!=(e==1?'Mathematics':'Biology')).map(([s,v])=>'<h4>'+s+'</h4>'+v.map(t=>'<p>'+t+'</p>').join('')).join('')+'</details></article>'
}
function loadCard(node,id){let img=node.querySelector('img');if(img&&!img.src)picture(pool[id],img).catch(()=>img.alt='Open the source to review this question.')}
function markLabel(q){return d['mark'+q[4]]?'★ Bookmarked':'☆ Bookmark'}
function bookmark(id,b){toggle('mark'+pool[id][4]);b.textContent=markLabel(pool[id])}
function issue(id){
 const q=pool[id],key='issue'+q[4],panel=$('actionPanel')
 panel.innerHTML='<label>Report this question<textarea id=issueText maxlength=1000 rows=4></textarea></label><p>Saved on this device in My study. Clear the text and save to remove the report.</p><div class=bar><button id=cancelAction>Cancel</button><button class=go id=acceptAction>Save report</button></div>'
 $('issueText').value=d[key]||''
 $('cancelAction').onclick=()=>panel.close()
 $('acceptAction').onclick=()=>{
  d[key]=$('issueText').value.trim();save()
  if(active?.qs[active.index]===q)$('report').textContent=d[key]?'Edit report':'Report'
  panel.close()
 }
 panel.showModal()
}
function explain(q){
 const pos=[166,139,179,174,102,69,11,28].indexOf(q[1])
 return q[0]===84&&pos>=0?'<p>'+bank[pos][4]+'</p>':''
}
function accrual(){
 if(!active||!active.since)return
 let a=active,i=a.index,t=Date.now();a.spent[i]=(a.spent[i]||0)+Math.max(0,Math.min(t,a.until)-a.since);a.since=t
}
function toolsFor(q){
 let id=pool.indexOf(q),level=d.errors[q[4]]?'Challenging for you':multi(q)||examOf(q)==3?'Advanced':q[0]<0?'Foundation':'Standard'
 $('tools').innerHTML='<small>Estimated · '+level+'</small><button onclick="bookmark('+id+',this)">'+markLabel(q)+'</button><button id=report onclick="issue('+id+')">'+(d['issue'+q[4]]?'Edit report':'Report')+'</button>'
 $('progress').value=Object.values(active.answers).filter(Boolean).length
 $('progress').max=active.qs.length
}
function analysisPanel(qs,answers,spent){
 let neg=0,skip=0,by={}
 qs.forEach((q,i)=>{let [s,m]=points(q,answers[i]);neg+=Math.min(0,s);if(!answers[i])skip++
 let a=by[q[2]]??=[0,0,0,0];a[0]+=s;a[1]+=m;a[2]+=spent[i]||0;a[3]+=Math.min(0,s)})
 return '<p>'+skip+' skipped · '+neg+' negative marks · '+Math.round(Object.values(spent).reduce((a,b)=>a+b,0)/1000)+'s total</p>'+Object.entries(by).map(([k,[s,m,t,n]])=>'<div class=line><b>'+k+'</b><span>'+s+'/'+m+' · '+n+' penalty · '+Math.round(t/1000)+'s</span></div>').join('')
}
function feedback(){
 if(active.mock)return
 let {index:i,checked,answers,qs}=active,q=qs[i],v=answers[i],locked=!!checked[i]
 $('answers').querySelectorAll('input,button').forEach(node=>node.disabled=locked)
 $('clear').disabled=locked
 if(!locked){
 $('instant').innerHTML='<button '+(v?'':'disabled')+' onclick="checkNow()">Check & lock answer</button>'
 return
 }
 let [s,m]=points(q,v)
 $('instant').innerHTML='<article><strong>'+(s===m?'Correct':s>0?'Partial credit':'Incorrect')+' · '+s+' marks</strong><p>Answer · '+q[3].replaceAll('|',' or ')+'</p>'+explain(q)+'</article>'
}
function checkNow(){
 if(!active||active.mock)return
 let i=active.index,q=active.qs[i],v=active.answers[i]
 if(!v)return
 active.checked[i]=true
 let [s,m]=points(q,v)
 if(s===m&&m){retire(q);save()}
 palette()
}
