const $=id=>document.getElementById(id), pdfs=new Map(), ready=i=>i<128||i>=139&&i<papers.length
let active=null, candidates=[],renderId=0
function switchExam(x){let prev=e;e=x.selectedIndex;show(active?6:p);if(active){x.selectedIndex=e=prev}}
function done(){return JSON.parse(localStorage.paperleafSolved||'{}')}
function retire(q){let h=done();h[q[4]]=1;localStorage.paperleafSolved=JSON.stringify(h);delete d.errors[q[4]]}
d.errors=d.errors||{}
for(let i=0;i<8;i++)if(d['pyqMiss'+i]===false)retire(pool.find(q=>q[0]===84&&q[1]===[166,139,179,174,102,69,11,28][i]))
function examOf(q){return q[0]<0?-q[0]:papers[q[0]][0]+1}
function titleOf(i){if(i>=139)return mainTitle(papers[i])+" · ExamGOAL";let [x,y,t]=papers[i];return x?names[x]+' '+y+' · '+t:t+' · ExamGOAL'}
function nameOf(q){if(q[0]<0)return 'Original exercise · '+q[2]+' #'+q[1];return titleOf(q[0])+' · '+q[2]+' Q'+q[1]}
function missed(){let l=pool.filter(q=>d.errors[q[4]]&&(!e||examOf(q)==e));return l.length?'<details><summary>Missed questions ('+l.length+')</summary>'+l.map(q=>'<p>'+nameOf(q)+' · '+q[6]+'<br>'+(q[0]<0?exerciseHTML(q):a(papers[q[0]][3],'Source'))+' Key '+q[3]+'</p>').join('')+'</details>':''}
const uniq=v=>[...new Set(v)]
function opts(id,v,any){let old=$(id).value;$(id).innerHTML=(any?'<option value="">'+any+'</option>':'')+v.map(t=>'<option>'+t+'</option>').join('');if(v.map(String).includes(old))$(id).value=old}
function builder(mock){
$('bodybox').innerHTML=medicalTabs()+'<article><h3>'+(mock?'Choose a complete paper':'Build a practice set')+'</h3><div class=opts>'+(mock?'<label>Paper<select id=paper></select></label>':'<label>Subject<select id=subject></select></label><label>Chapter<select id=chapter></select></label><label>Source<select id=kind><option value="">All questions</option><option value="pyq">Past papers only</option>'+(e===1&&legacyMedical?'':'<option value="new">Original exercises</option>')+'</select></label><label>Year<select id=year></select></label><label>Questions<select id=count></select></label>')+'</div><p id=info></p><button id=go class=go>'+(mock?'Begin mock':'Start random practice')+'</button><p id=feedback></p><small>'+(mock?'Practice scoring. Full papers include previously solved questions. Your timer runs while you review.':'1 min per question. Submit to record correct answers. Leave and resume from Dashboard. Your practice timer pauses when you leave. Automatically tagged chapters may contain errors. Difficulty estimates use question type, exam and past mistakes.')+'</small></article>'+((e<=1)?'<article><h3>Medical papers</h3><p>'+(e===1?'Switch between NEET UG and AIPMT above.':'Select NEET UG to browse NEET and AIPMT separately.')+'</p><small>ExamGOAL editions and answer keys. QR-only answers are excluded from random practice and unscored in mocks. Older papers use a standard practice timer and scoring.</small></article>':'')
let base=()=>pool.filter(q=>(!mock||q[0]>=0)&&ready(q[0])&&(q[0]>=0?inCollection(papers[q[0]]):(!e||examOf(q)==e)&&!(e===1&&legacyMedical)))
function refresh(){
if(mock){let ids=uniq(base().filter(q=>!$('mockYear')?.value||papers[q[0]][1]==$('mockYear').value).map(q=>q[0])).sort((i,j)=>papers[j][1]-papers[i][1]||i-j),old=$('paper').value;$('paper').innerHTML=ids.map(i=>'<option value="'+i+'">'+titleOf(i)+'</option>').join('');if(old&&ids.includes(+old))$('paper').value=old;candidates=base().filter(q=>q[0]==+$('paper').value);let i=+$('paper').value;$('info').textContent=candidates.length+' questions · 180 min · '+(i>=139?'ExamGOAL edition · Practice scoring +4 / −1. All sections included. Bonus and QR-only answers are unscored.':papers[i][0]==2?'Section scoring with partial credit.':'+4 correct / −1 incorrect / 0 blank.'+(i==2?' One dropped item is unscored.':''))}
else{
let h=done(),arr=base().filter(q=>!['skip','?','nonnegative'].includes(q[3]))
opts('subject',uniq(arr.map(q=>q[2])).sort(),'All subjects')
arr=arr.filter(q=>!$('subject').value||q[2]==$('subject').value)
opts('chapter',uniq(arr.map(q=>q[6])).filter(t=>t!='Other / unclassified').sort(),'All chapters')
arr=arr.filter(q=>!$('chapter').value||q[6]==$('chapter').value)
const kind=$('kind').value
arr=arr.filter(q=>!kind||(kind=='new'?q[0]<0:q[0]>=0))
opts('year',uniq(arr.filter(q=>q[0]>=0).map(q=>papers[q[0]][1])).sort((a,b)=>b-a),'All years')
$('year').disabled=kind=='new'
arr=arr.filter(q=>!$('year').value||(q[0]>=0&&papers[q[0]][1]==$('year').value))
let ids=new Map(arr.map(q=>[q[4],q]));candidates=[...ids.values()].filter(q=>!h[q[4]])
let n=candidates.length,fresh=candidates.filter(q=>q[0]<0).length;opts('count',uniq([5,10,20,30,50,100,1,Math.min(n,100)].filter(x=>x&&x<=n)))
$('info').textContent=n?n+' available · '+(n-fresh)+' past-paper · '+fresh+' original · '+(ids.size-n)+' already correct':'All done for these filters. Change chapter or year to continue.'
}
$('go').disabled=!candidates.length
}
const requestedPaper=mock?window.pickPaper:null;delete window.pickPaper
if(mock&&e!==3){
 const year=document.createElement('select')
 year.id='mockYear'
 year.innerHTML='<option value="">All years</option>'+uniq(base().map(q=>papers[q[0]][1])).sort((a,b)=>b-a).map(v=>'<option>'+v+'</option>').join('')
 const label=document.createElement('label')
 label.textContent='Exam year'
 label.append(year)
 $('paper').parentElement.before(label)
}
refresh();if(requestedPaper!=null){$('paper').value=String(requestedPaper);refresh()}document.querySelectorAll('.opts select').forEach(x=>x.onchange=refresh)

$('go').onclick=()=>{refresh();if(!candidates.length)return;if(mock)return begin(candidates.slice(),true);startPractice(draw(candidates,+$('count').value))}
}
function begin(qs,mock,resume){
document.body.classList.add('examMode');active=resume||{qs,mock,index:0,answers:{},flags:{},until:Date.now()+60000*(mock?180:qs.length)}
active.checked??={};active.spent??={};active.since=Date.now()
$('bodybox').innerHTML='<article><div class=bar><button type="button" id="leaveSession" onclick="show(6)">'+(mock?'Exit mock':'Pause')+'</button><b id=pos></b><b id=time></b></div><div id="exitPrompt" hidden role="group" aria-labelledby="exitTitle"><h3 id="exitTitle">Leave this mock test?</h3><p>Your answers will be discarded. No score will be recorded. The timer keeps running until you exit.</p><div class=bar><button type="button" id="stayMock">Keep taking test</button><button type="button" id="discardMock">Exit without submitting</button></div></div><progress id=progress></progress><div class=bar id=tools></div><small id=meta></small><div id=screen></div><div id=answers></div><div id=instant></div><div class=bar><button id=prev>Back</button><button id=flag>Flag</button><button id=next class=go>Next</button></div><details><summary id=status></summary><p class=legend>Green · Answered &nbsp; Orange · Visited &nbsp; Purple · Flagged &nbsp; Grey · Unseen</p><div class=grid id=grid></div></details><div class=bar><button id=clear>Clear answer</button><button class=go id=finish>Submit</button></div><div id=confirmbox></div></article><dialog id=zoom><button onclick="this.parentElement.close()">Close</button><img id=big alt="Enlarged question"></dialog>'
$('prev').onclick=()=>display(active.index-1);$('next').onclick=()=>display(active.index+1)
$('flag').onclick=()=>{active.flags[active.index]=!active.flags[active.index];palette()}
$('clear').onclick=()=>{delete active.answers[active.index];choices();palette()}
$('finish').onclick=()=>{if(!mock)return finish();$('confirmbox').innerHTML='<button class=go onclick="finish()">Confirm final submission</button>';$('confirmbox').scrollIntoView({block:'nearest'})}
function tick(){if(!active)return;let s=Math.ceil((active.until-Date.now())/1000);if(s<=0)return finish();if(!active.mock&&s%10===0)stash();$('time').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
clock=setInterval(tick,1000);tick();if(active)display(active.index);$('bodybox').scrollIntoView()
}
async function picture(q,el){
if(q[0]<0){if(el.id=='pic')$('screen').innerHTML=exerciseHTML(q);else el.outerHTML=exerciseHTML(q);return}
if(q[0]>=139){
 const [pack,offset,length]=q[7],url='main/'+pack+'.bin'
 const response=await fetch(url,{headers:{Range:'bytes='+offset+'-'+(offset+length-1)}})
 if(!response.ok)throw Error('Question image unavailable')
 let buffer=await response.arrayBuffer()
 if(response.status===200)buffer=buffer.slice(offset,offset+length)
 if(buffer.byteLength!==length)throw Error('Incomplete image')
 const blob=new Blob([buffer],{type:'image/webp'})
 const reader=new FileReader()
 reader.onload=()=>{el.src=reader.result}
 reader.onerror=()=>{el.alt='Open the source paper to see this question.'}
 reader.readAsDataURL(blob)
 return
}
if(q[0]===84||q[0]===91){
 const key=q[4],group=key[1]
 try{
 const data=await (await fetch('q/m'+group+'.json')).json()
 if(data[key]){el.src='data:image/webp;base64,'+data[key];return}
 }catch{}
}
if(q[0]<77){el.src='q/'+q[4]+'.webp';return}
let id=q[0]
if(!pdfs.has(id)){
 if(pdfs.size>=3){
 const first=pdfs.keys().next().value,old=pdfs.get(first)
 pdfs.delete(first);old.evicted=true
 if(!old.busy)old.then(doc=>doc.destroy()).catch(()=>{})
 }
 const task=(async()=>{let lib=await import('./pdf.mjs');lib.GlobalWorkerOptions.workerSrc='./pdf.worker.mjs';return lib.getDocument({url:'neet/'+id+'.pdf',isEvalSupported:false,disableAutoFetch:true,disableStream:true,rangeChunkSize:262144}).promise})()
 pdfs.set(id,task)
 task.catch(()=>{if(pdfs.get(id)===task)pdfs.delete(id)})
}else{let doc=pdfs.get(id);pdfs.delete(id);pdfs.set(id,doc)}
const current=pdfs.get(id);current.busy=(current.busy||0)+1
try{let doc=await current,page=await doc.getPage(q[5]),v=page.getViewport({scale:2}),canvas=document.createElement('canvas');canvas.width=962;canvas.height=(q[7][1]-q[7][0]+2)*2
await page.render({canvasContext:canvas.getContext('2d'),viewport:v,transform:[1,0,0,1,-58,-2*q[7][0]+2]}).promise;el.src=canvas.toDataURL()
}finally{if(!--current.busy&&current.evicted)current.then(doc=>doc.destroy()).catch(()=>{})}
}
function display(i){
let a=active;if(i<0||i>=a.qs.length)return;accrual();a.index=i;(a.seen??={})[i]=true;scrollTo(0,0);let q=a.qs[i],seq=++renderId
$('pos').textContent='Question '+(i+1)+' / '+a.qs.length;$('meta').textContent=nameOf(q)+' · '+q[6]+(q[0]>=0&&q[0]<9?' · ID '+q[7]:'');$('screen').innerHTML='<p id=wait>Loading question…</p><img class=paperpic id=pic alt="Question and options">'
let img=$('pic');img.onload=()=>{if(seq===renderId&&$('wait'))$('wait').remove()};img.onclick=()=>{$('big').src=img.src;$('zoom').showModal()}
img.onerror=()=>{if(seq==renderId&&$('wait'))$('wait').innerHTML='Unable to render. See page '+q[5]+' '+window.sourceLink(q)}
picture(q,img).catch(()=>img.onerror());$('prev').disabled=!i;$('next').disabled=i==a.qs.length-1;$('confirmbox').innerHTML='';toolsFor(q);choices();palette()
}
function multi(q){return q[0]==9&&q[1]>=5&&q[1]<=8||q[0]==11&&q[1]>=5&&q[1]<=9}
function choices(){
let {qs,index:i,answers:r}=active,q=qs[i],k=q[3],node=$('answers')
if(k=='skip'){node.textContent='Dropped or bonus · unscored';return}
if(/^[A-D|?]+$/.test(k)){let m=multi(q);node.innerHTML='<small>'+(m?'Select all correct choices':'Choose one answer')+'</small><div class=pick>'+[...'ABCD'].map(x=>'<button class="'+((r[i]||'').includes(x)?'sel':'')+'">'+x+'</button>').join('')+'</div>';node.querySelectorAll('button').forEach(b=>b.onclick=()=>{let x=b.textContent,v=r[i]||'';r[i]=m?(v.includes(x)?v.replace(x,''):[...v,x].sort().join('')):x;choices();palette()})}
else{node.innerHTML='<label>Numerical answer <input id=num type=number step=any placeholder="Enter value"></label>';$('num').value=r[i]||'';$('num').oninput=()=>{r[i]=$('num').value;palette()}}
}
function palette(){feedback();$("progress").value=Object.values(active.answers).filter(Boolean).length;if(!active.mock)stash();let {qs,index:i,flags:f,answers:r}=active;$('flag').textContent=f[i]?'Unflag':'Flag';$('status').textContent=Object.values(r).filter(Boolean).length+' answered · '+Object.values(f).filter(Boolean).length+' flagged · Jump to question';$('grid').innerHTML=qs.map((q,j)=>'<button class="'+(i==j?'sel':r[j]?'filled':active.seen[j]?'visited':'')+(f[j]?' flag':'')+'" onclick="display('+j+')">'+(j+1)+'</button>').join('')}
function sourceLink(q){if(q[0]<0)return "NTA BASHERS · Original exercise";return a((paperURL(q[0]))+(q[0]>=0?'#page='+q[5]:''),'Source · p. '+q[5])}
function points(q,v){
let k=q[3],adv=q[0]>=0&&examOf(q)==3,n=q[1],max=adv?(n<=4?3:q[0]==11&&n>=15?2:4):4
if(k=='skip'||k=='?')return [0,0]
if(!v)return[0,max]
let ok=k.split('|').some(t=>{if(t=='nonnegative')return Number.isInteger(+v)&&+v>=0;if(t.includes('~')){let [l,h]=t.split('~').map(Number);return +v>=l&&+v<=h}return t===v||(+t===+v)})
if(ok)return[max,max]
if(multi(q)&&k.split('|').some(t=>[...v].every(c=>t.includes(c))))return[v.length,max]
return[adv&&!/^[A-D]/.test(k)?0:-1,max]
}
function finish(){
if(!active)return;if($('actionPanel').open)$('actionPanel').close();accrual();document.body.classList.remove('examMode');clearInterval(clock);let {qs,answers,mock,spent={}}=active;active=null;renderId++;let total=0,max=0,correct=0,h=done()
let review=qs.map((q,i)=>{let v=answers[i], [s,m]=points(q,v),ok=m&&s==m;total+=s;max+=m
if(ok){correct++;h[q[4]]=1;delete d.errors[q[4]]}else if(v&&m&&!h[q[4]])d.errors[q[4]]=true
return '<details ontoggle="if(this.open&&this.querySelector(\'img\')&&!this.querySelector(\'img\').src)picture(pool['+pool.indexOf(q)+'],this.querySelector(\'img\'))"><summary>'+(i+1)+'. '+(!m?'Unscored':ok?'Correct':!v?'Skipped':s>0?'Partial':'Incorrect')+' · '+q[2]+' · '+s+' marks · '+Math.round((spent[i]||0)/1000)+'s</summary><img class=paperpic alt="Question"><small>'+nameOf(q)+'</small><p>Your answer '+(v||'—')+' · Key '+(q[3]=='?'?'See QR':q[3].replaceAll('|',' or ').replace('~',' to '))+'</p>'+explain(q)+sourceLink(q)+'</details>'}).join('')
recordSession(qs,answers,mock,total,max);localStorage.paperleafSolved=JSON.stringify(h);d.pyqScore=correct+' / '+qs.length+' correct · '+total+' / '+max+' marks';save()
$('bodybox').innerHTML='<article><h2>'+d.pyqScore+'</h2>'+analysisPanel(qs,answers,spent)+'<p>Correct questions are excluded from future random practice on this browser.</p><button class=go onclick="show('+p+')">'+(mock?'Choose another mock':'New practice set')+'</button></article><article id=review>'+review+'</article>';scrollTo(0,0)
}

function askExit(destination){
 const session=active, panel=$('exitPrompt')
 panel.hidden=false
 $('stayMock').onclick=()=>{
  panel.hidden=true
  $('leaveSession').focus()
 }
 $('discardMock').onclick=()=>{
  if(active!==session)return
  active=null
  renderId++
  show(destination)
 }
 $('stayMock').focus()
 panel.scrollIntoView({block:'nearest'})
}
