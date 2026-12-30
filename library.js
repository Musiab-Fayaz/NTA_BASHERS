const mockable=new Set(pool.filter(q=>q[0]>=0&&ready(q[0])).map(q=>q[0]))
function stateMap(){
 let m={}
 for(let l of historyRows()){
 for(let [id] of l.items){let i=pool[id]?.[0];if(i>=0)m[i]??='Attempted'}
 if(l.mock)m[l.first]='Completed'
 }
 return m
}
function shelf(){
 return '<div class=exams>'+names.map((name,i)=>'<button class="'+(e==i+1?'sel':'')+'" onclick="e=e=='+(i+1)+'?0:'+(i+1)+';show(0)">'+icon(['Biology','Mathematics','Physics'][i])+' '+name+'</button>').join('')+'</div>'+medicalTabs()+'<div class=bar><select id=typeFilter aria-label="Edition" onchange="filter()"><option value="">All editions</option><option>Official</option><option>ExamGOAL</option></select><select id=stateFilter aria-label="Status" onchange="filter()"><option value="">All statuses</option><option>Unattempted</option><option>Attempted</option><option>Completed</option><option>Saved</option><option>Mock available</option></select></div>'
}
function previewPaper(i){
 let x=papers[i],url=x[5]||paperURL(i)
 $('preview').innerHTML='<div class=bar><b>'+(x[5]?mainTitle(x)+' · NTA original':titleOf(i))+'</b><button onclick="this.closest(\'dialog\').close()">Close</button></div><p>Use Open PDF if the preview is blocked. '+a(url,'Open PDF')+'</p><iframe title="Paper preview" src="'+url+'"></iframe>'
 if(i>=139&&!x[5]){
  $('preview').innerHTML='<div class=bar><b>'+mainTitle(x)+'</b><button id=closePreview>Close</button></div><p>ExamGOAL · First question</p><img class=paperpic id=firstQuestion alt="First question">'+a(url,'Open PDF')
  $('closePreview').onclick=()=>$('preview').close()
  picture(pool.find(q=>q[0]===i),$('firstQuestion')).catch(()=>{})
 }
 $('preview').showModal()
}
function filter(){
 let map=stateMap(),type=$('typeFilter').value,state=$('stateFilter').value,groups={}
 papers.forEach((x,i)=>{
 if(!inCollection(x)||yr.value&&yr.value!=x[1]||type&&(type==='Official'?x[4]&&!x[5]:!x[4]))return
 if(state&&!(state=='Saved'?d['s'+i]:state=='Mock available'?mockable.has(i):state==(map[i]||'Unattempted')))return
 if(!query.value.toLowerCase().trim().split(/\s+/).every(t=>((isAipmt(x)?'AIPMT':names[x[0]])+' '+x[1]+' '+x[2]).toLowerCase().includes(t)))return
 ;(groups[x[1]]??=[]).push(row(x,i,map))
 })
 results.innerHTML=Object.keys(groups).reverse().map((y,j)=>'<details '+(!j||query.value?'open':'')+'><summary>'+y+' · '+groups[y].length+' papers</summary>'+groups[y].join('')+'</details>').join('')||'<p>No matching papers in this collection.</p>'
}
