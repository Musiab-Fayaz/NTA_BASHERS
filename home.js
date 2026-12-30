function dateKey(t=Date.now()){let x=new Date(t);return new Date(t-x.getTimezoneOffset()*60000).toISOString().slice(0,10)}
function day(t){return Math.floor(Date.parse(t)/86400000)}
function stash(){
 const {qs,index,answers,flags,until}=active
 accrual();let draft={checked:active.checked,spent:active.spent,exam:e,ids:qs.map(q=>pool.indexOf(q)),index,answers,flags,left:Math.max(1000,until-Date.now())}
 localStorage.leafDraft=JSON.stringify(draft)
}
function resumePractice(){
 let r=JSON.parse(localStorage.leafDraft),qs=r.ids.map(i=>pool[i])
 if(qs.some(q=>!ready(q[0]))){$('resumeNote').textContent='Reload the matching PDF in Practice first, then return here.';return}
 e=r.exam;show(2);begin(qs,false,{qs,mock:false,checked:r.checked,spent:r.spent,index:r.index,answers:r.answers,flags:r.flags,until:Date.now()+r.left})
}
function historyRows(){return JSON.parse(localStorage.leafLog||'[]')}
function recordSession(qs,answers,mock,total,max){
 if(!mock)delete localStorage.leafDraft
 let items=[]
 qs.forEach((q,i)=>{let v=answers[i],[s,m]=points(q,v);if(m&&v)items.push([pool.indexOf(q),s===m?1:s>0?2:0])})
 let log=historyRows();log.push({date:dateKey(),items,mock,first:qs[0][0],total,max})
 while(log.length>1000)log.shift()
 localStorage.leafLog=JSON.stringify(log)
}
function syllabusCount(){
 let n=0,c=0
 names.forEach((_,i)=>{if(e&&i+1!=e)return
 for(let [s,t] of Object.entries(topics)){
 if(s==(i?'Biology':'Mathematics'))continue
 let num=t.split('|').length+(s=='Physics'?(i==2?2:1):s=='Chemistry'&&i==2?5:0)
 for(let j=0;j<num;j++){n++;if(d[i+s+j])c++}
 }})
 return [c,n]
}
function dashboard(){
 let log=historyRows(),today=dateKey(),goal=d['target'+e]||20,date=d['examDate'+e]||'',left=day(date)-day(today),by={},weak={},days={},num=0,right=0,wrong=0,partial=0
 let subjects=e==1?['Physics','Chemistry','Biology']:e?['Physics','Chemistry','Mathematics']:['Physics','Chemistry','Biology','Mathematics']
 for(let s of subjects)by[s]=[0,0]
 for(let l of log)for(let [id,r] of l.items){
 let q=pool[id];if(!q||e&&examOf(q)!=e)continue
 let s=q[2],k=s+' · '+q[6];by[s]??=[0,0];by[s][1]++;num++;days[l.date]=(days[l.date]||0)+1
 if(r==1){right++;by[s][0]++}else{if(r==2)partial++;else wrong++;weak[k]=(weak[k]||0)+1}
 }
 let streak=0,activeDays=new Set(Object.keys(days).map(day)),start=day(today)-(days[today]?0:1)
 while(activeDays.has(start-streak))streak++
 let [c,n]=syllabusCount(),todayN=days[today]||0,pct=(a,b)=>b?Math.round(100*a/b)+'%':'—',ratio=Math.min(100,todayN*100/goal),draft=JSON.parse(localStorage.leafDraft||'null'),mocks=log.filter(l=>l.mock&&match(papers[l.first])).reverse()
 let h=done(),solved=new Set(pool.filter(q=>h[q[4]]&&(!e||e==examOf(q))).map(q=>q[4])).size
 let review=uniq(pool.filter(q=>d.errors[q[4]]&&(!e||e==examOf(q))).map(q=>q[4])).length
 let meter=(a,b)=>'<progress value="'+a+'" max="'+(b||1)+'"></progress>'
 page.innerHTML=`<div id="home">
 <div class="dashhead"><div><small>${new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})} &nbsp; / &nbsp; ${names[e-1]||'All exams'}</small><h1>Welcome back, ${clean(d.student)||"student"}</h1><small>Student dashboard · ${streak} day streak</small></div><button onclick="$('settings').open=!$('settings').open">${date?(left>0?left+' days to exam':left==0?'Exam today':'Update exam date'):'Set exam date'} ›</button></div>
 <details id="settings"><summary>Study goals</summary><form class="bar" id="plan"><label>Display name <input id=student maxlength=24 value="${clean(d.student)}" placeholder="Your name"></label><label>Questions per day <input type="number" min="1" max="1000" required value="${goal}" id="target"></label><label>Exam date <input type="date" id="examday" value="${date}"></label><button class="go">Save goals</button></form></details>
 <div class="focus"><div><span class="eyebrow">TODAY’S PRACTICE</span><h2>${todayN>=goal?'Daily goal reached':(goal-todayN)+' questions to go'}</h2><p>${streak} day streak &nbsp; · &nbsp; ${solved} questions mastered</p><button onclick="show(2)">Start practice →</button> <button class="tiny" onclick="$('settings').open=true;$('target').focus()">Edit goal</button> <button class="tiny" onclick="quick()">Daily challenge · 5</button></div><div class="dial" style="--fill:${ratio}%"><div><b>${todayN}</b>of ${goal}</div></div></div>
 ${draft?`<article class="bar"><div><b>Continue practice · ${names[draft.exam-1]||'All exams'}</b><div id="resumeNote">Question ${draft.index+1} of ${draft.ids.length} · Paused</div></div><button class="go" onclick="resumePractice()">Resume →</button></article>`:''}
 <div class="numbers">${[['Attempted',num],['Correct',right],['Incorrect',wrong],['Accuracy',pct(right,num)]].map(([s,v])=>`<article><i>${icon(s)}</i><small>${s}</small><b>${v}</b></article>`).join('')}</div>
 ${rewards(days,right,streak,mocks,solved,goal)}<small>Based on graded answers since this dashboard launched.${partial?' Partial credit on '+partial+' answers.':''}</small>
 <div class="pair"><article><h3>Subject accuracy</h3>${Object.entries(by).map(([s,[r,t]])=>`<div class="line"><span>${icon(s)} ${s}</span><b>${pct(r,t)}</b></div>${meter(r,t)}`).join('')}</article>
 <article><h3>Syllabus progress</h3><div class="line"><span>${c} of ${n} topics</span><b>${pct(c,n)}</b></div>${meter(c,n)}<p><button onclick="show(1)">Open checklist →</button></p><h3>Revision reminder</h3><p>${review?review+' missed questions to revisit.':'No outstanding mistakes.'}</p><button onclick="show(4)">My study →</button></article>
 <article><h3>Chapters to revisit</h3>${Object.entries(weak).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([s,v])=>`<div class="line"><span>${s}</span><small>${v} missed</small></div>`).join('')||'<p>Chapters with missed answers will appear here.</p>'}<button onclick="show(3)">Worked solutions</button></article>
 <article><h3>Mock test history</h3><div class="history">${mocks.map(l=>`<div class="line"><div><small>${l.date}</small><br>${titleOf(l.first)}</div><b>${l.total}/${l.max}</b></div>`).join('')||'<p>Submit a mock to start tracking your scores.</p>'}</div><button onclick="show(5)">Take a mock →</button></article></div>
 </div>`
 $('plan').onsubmit=ev=>{ev.preventDefault();d.student=$('student').value.trim();d['target'+e]=+$('target').value;d['examDate'+e]=$('examday').value;save();dashboard()}
}
show(6)
