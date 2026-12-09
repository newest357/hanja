const familyKey='hanja-guardian-v1';
const pack=bytes=>btoa(Array.from(new Uint8Array(bytes),b=>String.fromCharCode(b)).join(''));
const unpack=text=>Uint8Array.from(atob(text),c=>c.charCodeAt(0));
const utf8=new TextEncoder();
let adultOpen=false, imported=new Map(), familyEpoch=0;
function familyLock(){adultOpen=false;imported.clear();familyEpoch++}
async function derive(password,salt){
  const material=await crypto.subtle.importKey('raw',utf8.encode(password),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:210000,hash:'SHA-256'},material,
    {name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
async function seal(value,password){
  const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
  const key=await derive(password,salt);
  const bytes=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,utf8.encode(JSON.stringify(value)));
  return {version:1,salt:pack(salt),iv:pack(iv),data:pack(bytes)};
}
async function unseal(box,password){
  if(box.version!==1||typeof box.data!=='string'||box.data.length>1400000)throw Error();
  const key=await derive(password,unpack(box.salt));
  const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:unpack(box.iv)},key,unpack(box.data));
  return JSON.parse(new TextDecoder().decode(bytes));
}
function reportSnapshot(role,alias){
  const today=dateKey();
  const days=Array.from({length:7},(_,i)=>{
    const date=afterDays(today,i-6),s=learning.days[date],chars=state.history[date]||[];
    return {date,count:chars.length,seconds:date<learning.since?null:Math.round(s?.seconds||0),
      first:s?.first||0,correct:s?.correct||0,writes:s?.writes||0};
  });
  const difficult=new Map();
  for(const day of days)for(const [g,n] of Object.entries(learning.days[day.date]?.mistakes||{}))
    difficult.set(g,(difficult.get(g)||0)+n);
  const due=Object.entries(learning.schedule).filter(([,v])=>v.due<=today).map(([g])=>g);
  return {type:'hanja-summary',role,grade,id:learning.id,alias,at:new Date().toISOString(),days,
    rounds:Object.values(learning.rounds).filter(r=>r.complete).length,
    learned:allLearned().size,last:Object.keys(state.history).sort().at(-1)||'',due:due.length,
    difficult:[...difficult].sort((a,b)=>b[1]-a[1]).slice(0,5).map(([g])=>g),
    ...(role==='parent'?{upcoming:Object.entries(learning.schedule).sort((a,b)=>a[1].due.localeCompare(b[1].due)).slice(0,5).map(([g,v])=>[g,v.due])}:{})};
}
function cleanHanjaReport(r,role){
  if(r.grade===undefined) r.grade='8';
  if(!['7','8'].includes(r.grade)) throw Error();
  const inCourse=g=>courses[r.grade].some(c=>c.glyph===g);
  const date=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x);
  const count=x=>Number.isSafeInteger(x)&&x>=0;
  if(r.type!=='hanja-summary'||r.role!==role||typeof r.id!=='string'||r.id.length>64||
     typeof r.alias!=='string'||r.alias.length>30||!Number.isFinite(Date.parse(r.at))||
     !(r.last===''||date(r.last))||(r.rounds!==undefined && (!count(r.rounds)||r.rounds>7))||!count(r.learned)||r.learned>50||!count(r.due)||r.due>50||
     !Array.isArray(r.days)||r.days.length!==7||!r.days.every(d=>date(d.date)&&count(d.count)&&d.count<=50&&
     (d.seconds===null||count(d.seconds))&&count(d.first)&&count(d.correct)&&d.correct<=d.first&&count(d.writes))||
     !Array.isArray(r.difficult)||!r.difficult.every(inCourse)||
     (role==='parent'&&(!Array.isArray(r.upcoming)||!r.upcoming.every(([g,d])=>inCourse(g)&&date(d)))))throw Error();
  return r;
}
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const duration=s=>s===null?'측정 전':s<60?s+'초':Math.floor(s/60)+'분 '+s%60+'초';
const ratio=(n,total)=>total?Math.round(100*n/total)+'% ('+n+'/'+total+')':'풀이 전';
function hanjaSummaryHTML(r){
  const today=r.days.at(-1),days=r.days.filter(d=>d.count>0).length;
  const quiz=r.days.reduce((a,d)=>[a[0]+d.correct,a[1]+d.first],[0,0]);
  const words=gs=>gs.map(g=>g+' '+names(courses[r.grade].find(c=>c.glyph===g))).join(', ')||'없음';
  return '<article class="learn-panel report"><h2>'+esc(r.alias)+'</h2><p>'+esc(new Date(r.at).toLocaleString('ko-KR'))+' 기준</p>'+
   '<dl>'+[[r.grade+'급 진도',r.learned+' / 50자'],...(r.rounds===undefined?[]:[['완료한 퀴즈',r.rounds+' / 7회']]),['오늘 한 글자 목표',today.count?'달성':'아직 연습 중'],['최근 7일 학습',days+'일'],['최근 학습일',r.last||'기록 없음'],['오늘 활동 시간',duration(today.seconds)],['복습할 글자',r.due+'자'],['최근 7일 첫 시도 정답률',ratio(...quiz)],['다시 연습할 글자',words(r.difficult)]].map(([l,v])=>'<div><dt>'+l+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>'+
   (r.role==='parent'?'<p>다가오는 복습 · '+(r.upcoming.map(([g,d])=>g+' ('+d.slice(5)+')').join(', ')||'첫 글자부터 시작해요.')+'</p>':'')+
   '<p>활동 시간은 학습 화면에서 센 추정치예요. 마지막 조작 후 30초를 넘긴 시간과 다른 탭을 본 시간은 제외해요.</p><details><summary>날짜별 기록</summary><table><thead><tr><th>날짜</th><th>완료 글자</th><th>활동 시간</th><th>쓰기 완료</th></tr></thead><tbody>'+r.days.map(d=>'<tr><td>'+d.date.slice(5)+'</td><td>'+d.count+'자</td><td>'+duration(d.seconds)+'</td><td>'+d.writes+'회</td></tr>').join('')+'</tbody></table></details></article>';
}
function renderFamily(role){
  const parent=role==='parent', gate=Boolean(localStorage.getItem(familyKey));
  main.innerHTML='<div class="title-block"><h1>'+(parent?'부모 모드':'관리자 모드')+'</h1><p>'+
    (parent?'이 기기의 한자·국어·수학 기록을 보거나 전달받은 부모용 리포트를 열어요.':'아이별 관리자용 리포트를 모아 최근 7일을 확인해요.')+'</p></div>'+
    (parent?'<section class="learn-panel"><h2>학습용 iPad에서</h2><p>보호자가 처음에 암호를 설정해 주세요. 이후 같은 브라우저에서 기록 확인과 내보내기에 사용해요.</p><form id="unlock"><label>기기 보호자 암호 (8자 이상)<input type="password" minlength="8" maxlength="128" required autocomplete="'+(gate?'current-password':'new-password')+'"></label><button class="btn primary">'+(gate?'기록 열기':'보호자 암호 설정')+'</button></form></section>':'')+
    '<section class="learn-panel"><h2>받은 리포트 열기</h2><p>학습용 iPad에서 보낸 '+(parent?'부모':'관리자')+'용 파일과 공유 암호를 입력하세요. 이 화면을 나가면 열어 둔 리포트가 닫혀요.</p><form id="importReport"><label>리포트 파일<input type="file" accept=".hanja,application/json" '+(parent?'':'multiple ')+'required></label><label>공유 암호<input type="password" required autocomplete="off"></label><button class="btn">리포트 열기</button></form></section>'+
    '<p id="notice" role="status"></p><div id="reports"></div>';
  main.classList.add('family');
  const epoch=familyEpoch;
  const notice=t=>{if(epoch===familyEpoch)document.getElementById('notice').textContent=t};
  const unlock=document.querySelector('#unlock');
  if(unlock)unlock.onsubmit=async e=>{
    e.preventDefault();const pass=unlock.querySelector('input').value;
    try{const old=localStorage.getItem(familyKey);
      if(old){if(await unseal(JSON.parse(old),pass)!=='guardian')throw Error()}
      else{const gate=await seal('guardian',pass);if(epoch!==familyEpoch)return;localStorage.setItem(familyKey,JSON.stringify(gate))}
      if(epoch!==familyEpoch)return;adultOpen=true;showLocal();
    }catch{notice('기기 암호 또는 브라우저 저장 설정을 확인해 주세요.')}
  };
  document.querySelector('#importReport').onsubmit=async e=>{
    e.preventDefault();const form=e.currentTarget,[file,pass]=form.querySelectorAll('input');
    let accepted=0,failed=0;
    for(const f of file.files){try{if(f.size>1500000)throw Error();
      const r=cleanReport(await unseal(JSON.parse(await f.text()),pass.value),role);
      if(epoch!==familyEpoch)return;
      if(parent)imported.clear();
      if(!imported.has(r.id)||Date.parse(imported.get(r.id).at)<=Date.parse(r.at))imported.set(r.id,r);
      accepted++;
    }catch{failed++}}
    if(epoch!==familyEpoch)return;form.reset();
    document.getElementById('reports').innerHTML=[...imported.values()].map(summaryHTML).join('');
    notice('열린 리포트 '+imported.size+'개 · 이번에 확인한 파일 '+accepted+'개'+(failed?' · 열지 못한 파일 '+failed+'개 (용도와 암호를 확인하세요)':''));
  };
}
function localMathSummary() {
  const activities = [
    ['forest-math-ten-v1','도토리로 10 만들기'],
    ['forest-math-fifty-v1','50까지의 수 탐정']
  ];
  const rows = activities.map(([key,title]) => {
    let math;
    try { math=JSON.parse(localStorage.getItem(key)) } catch {}
    if(!math || !Number.isInteger(math.completed)) return '';
    const day=math.days?.[dateKey()];
    const solved=Number.isInteger(day?.solved)?day.solved:0;
    const first=Number.isInteger(day?.firstCorrect)?day.firstCorrect:0;
    return '<h3>'+title+'</h3><dl><div><dt>오늘 푼 문제</dt><dd>'+solved+'문제</dd></div>'+
      '<div><dt>오늘 첫 시도 정답</dt><dd>'+first+'문제</dd></div>'+
      '<div><dt>마친 놀이</dt><dd>'+math.completed+'회</dd></div></dl>';
  }).join('');
  return rows ? '<section class="learn-panel report"><h2>이 기기의 수학 기록</h2>'+rows+'</section>' : '';
}

const familyRead=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}};
const familyNum=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const familyDates=()=>Array.from({length:7},(_,i)=>afterDays(dateKey(),i-6));
function otherGradeSnapshot(g,alias){
 if(g===grade)return reportSnapshot('parent',alias);
 const suffix=g==='8'?'':'-grade7',h=familyRead('hanja-forest-v1'+suffix).history||{},l=familyRead('hanja-study-v2'+suffix);
 const allowed=new Set(courses[g].map(c=>c.glyph)),glyphs=date=>Array.isArray(h[date])?[...new Set(h[date].filter(x=>allowed.has(x)))]:[];
 const days=familyDates().map(date=>{const d=l.days?.[date];return {date,count:glyphs(date).length,seconds:!l.since||date<l.since?null:Math.max(0,Math.round(d?.seconds||0)),first:familyNum(d?.first),correct:familyNum(d?.correct),writes:familyNum(d?.writes)}});
 const errors={};for(const d of days)for(const [g,n] of Object.entries(l.days?.[d.date]?.mistakes||{}))if(allowed.has(g))errors[g]=(errors[g]||0)+familyNum(n);
 const schedule=Object.entries(l.schedule||{}).filter(([g,v])=>allowed.has(g)&&v&&/^\d{4}-\d\d-\d\d$/.test(v.due)).sort((a,b)=>a[1].due.localeCompare(b[1].due));
 return {type:'hanja-summary',role:'parent',grade:g,id:l.id||'local-'+g,alias,at:new Date().toISOString(),days,rounds:Object.values(l.rounds||{}).filter(r=>r?.complete).length,learned:new Set(Object.keys(h).flatMap(glyphs)).size,last:Object.keys(h).filter(d=>glyphs(d).length).sort().at(-1)||'',due:schedule.filter(([,v])=>v.due<=dateKey()).length,difficult:Object.keys(errors).sort((a,b)=>errors[b]-errors[a]).slice(0,5),upcoming:schedule.slice(0,5).map(([g,v])=>[g,v.due])};
}
const familyLogFields=['completed','first','typed','typedFirst','self','wrong','hint','requested','auto','hintedCompleted','independent','unknownHint'];
function courseSnapshot(kind){
 const math=kind==='math',bank=math?courseRounds:kRounds,max=math?15:10,p=familyRead(math?'forest-math-course-v2':'forest-korean-writing-v2');
 const since=typeof p.logSince==='string'&&/^\d{4}-\d\d-\d\d$/.test(p.logSince)?p.logSince:null;
 const errors=new Map();
 const rounds=bank.map((r,i)=>{const s=p.rounds?.[i]||{},solved=Math.min(max,math?(s.done?max:familyNum(s.i)+(s.correct?1:0)):familyNum(s.checked));
 for(const n of (Array.isArray(s.wrong)?s.wrong:[]))if(Number.isInteger(n)&&n>=0&&n<max)errors.set(i+':'+n,{r:i,q:n,count:0,last:''});
 return {done:!!s.done,solved,first:Math.min(solved,familyNum(s.first)),typed:Math.min(solved,familyNum(s.typed)),self:Math.min(solved,familyNum(s.self))};});
 for(const [id,v] of Object.entries(p.reviewHistory||{})){const m=id.match(/^([0-9]):(\d{1,2})$/);if(m&&+m[2]<max&&v){errors.set(id,{r:+m[1],q:+m[2],count:familyNum(v.count),last:typeof v.last==='string'&&/^\d{4}-\d\d-\d\d$/.test(v.last)?v.last:''})}}
 const days=familyDates().map(date=>({date,known:!!since&&date>=since,...Object.fromEntries(familyLogFields.map(k=>[k,familyNum(p.studyDays?.[date]?.[k])]))}));
 return {rounds,errors:[...errors.values()].sort((a,b)=>b.last.localeCompare(a.last)||b.count-a.count||a.r-b.r||a.q-b.q),since,days};
}
function forestReport(alias){return {type:'forest-summary',role:'parent',id:learning.id,alias,at:new Date().toISOString(),grades:['8','7'].map(g=>otherGradeSnapshot(g,g+'급 한자')),korean:courseSnapshot('korean'),math:courseSnapshot('math')}}
function cleanForest(r,role){
 const n=v=>Number.isSafeInteger(v)&&v>=0;
 const date=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d);
 if(role!=='parent'||r.role!==role||typeof r.id!=='string'||r.id.length>64||typeof r.alias!=='string'||r.alias.length>30||!Number.isFinite(Date.parse(r.at))||!Array.isArray(r.grades)||r.grades.length!==2||r.grades[0]?.grade!=='8'||r.grades[1]?.grade!=='7')throw Error();
 r.grades.forEach(g=>cleanHanjaReport(g,'parent'));
 for(const [k,max] of [['math',15],['korean',10]]){
 const c=r[k];
 if(!c||!(c.since===null||date(c.since))||!Array.isArray(c.rounds)||c.rounds.length!==10||!c.rounds.every(x=>typeof x.done==='boolean'&&n(x.solved)&&x.solved<=max&&['first','typed','self'].every(k=>n(x[k])&&x[k]<=x.solved))||!Array.isArray(c.errors)||c.errors.length>10*max||!c.errors.every(e=>n(e.r)&&e.r<10&&n(e.q)&&e.q<max&&n(e.count)&&(e.last===''||date(e.last)))||!Array.isArray(c.days)||c.days.length!==7||!c.days.every(d=>date(d.date)&&typeof d.known==='boolean'&&familyLogFields.every(k=>n(d[k]))))throw Error();
 }
 return r;
}
function cleanReport(r,role){return r.type==='forest-summary'?cleanForest(r,role):cleanHanjaReport(r,role)}
function summaryHTML(r){return r.type==='forest-summary'?forestHTML(r):hanjaSummaryHTML(r)}
function courseHTML(c,kind){
 const math=kind==='math',bank=math?courseRounds:kRounds,max=math?15:10,title=math?'수학':'국어',total=max*10;
 const sum=k=>c.rounds.reduce((n,r)=>n+r[k],0),solved=sum('solved'),done=c.rounds.filter(r=>r.done).length,week=k=>c.days.reduce((n,r)=>n+r[k],0);
 const metric=(label,v)=>'<div><dt>'+esc(label)+'</dt><dd>'+esc(v)+'</dd></div>';
 const progress='<progress max="'+total+'" value="'+solved+'" style="width:100%;height:16px;accent-color:#477744" aria-label="'+title+' 진도"></progress>';
 return '<section class="learn-panel report"><h2>'+title+' · 심화 학습</h2><p>현재 회차별 진도 (다시 풀면 해당 회차의 진도가 새로 시작돼요.)</p>'+progress+'<dl>'+
 metric('완료 회차',done+' / 10회')+metric('마친 문제',solved+' / '+total)+(math?metric('첫 시도 정답률',ratio(sum('first'),solved)):metric('손글씨 스스로 확인',sum('self')+'문제')+metric('키보드 정답',sum('typed')+'문제'))+
 metric('다시 연습할 문제',c.errors.length+'개')+'</dl>'+
 '<details><summary>회차별 진도 보기</summary><table><thead><tr><th>회차 · 주제</th><th>진도</th><th>'+ (math?'첫 정답':'쓰기 확인')+'</th></tr></thead><tbody>'+c.rounds.map((r,i)=>'<tr><td>'+(i+1)+'회 · '+esc(bank[i].title)+'</td><td>'+r.solved+'/'+max+(r.done?' 완료':'')+'</td><td>'+(math?r.first:r.self)+'개</td></tr>').join('')+'</tbody></table></details>'+
 '<h3 style="margin-top:16px">최근 7일 학습</h3><p>'+(c.since?'일별 기록 시작일: '+esc(c.since)+' · 이전 날짜는 집계하지 않아요.':'새 버전에서 학습하면 날짜별 기록이 쌓여요.')+'</p><dl>'+
 metric('완료 문제 (반복 포함)',week('completed')+'개')+(math?metric('첫 시도 정답',week('first')+'개')+metric('힌트 제공 문제',week('hint')+'개')+metric('직접 힌트 요청',week('requested')+'개')+metric('오답 후 자동 힌트',week('auto')+'개')+metric('힌트 없이 해결',week('independent')+'개')+metric('힌트 받고 해결',week('hintedCompleted')+'개')+(week('unknownHint')?metric('이전부터 진행해 도움 여부 불명',week('unknownHint')+'개'):''):metric('손글씨 스스로 확인',week('self')+'개')+metric('키보드 정답',week('typed')+'개')+metric('키보드 첫 정답',week('typedFirst')+'개'))+
 '</dl>'+(math?'<p>직접 요청과 자동 힌트는 같은 문제에서 겹칠 수 있어요. 힌트 이용은 감점하지 않아요.</p>':'<p>손글씨는 자동 인식이 아니므로 정답률과 구분해 표시해요.</p>')+
 '<details><summary>날짜별 기록</summary><table><thead><tr><th>날짜</th><th>완료 문제</th><th>'+(math?'첫 정답':'손글씨')+'</th><th>'+(math?'힌트 제공':'키보드 정답')+'</th></tr></thead><tbody>'+c.days.map(d=>'<tr><td>'+esc(d.date.slice(5))+'</td>'+ (d.known?'<td>'+d.completed+'</td><td>'+(math?d.first:d.self)+'</td><td>'+(math?d.hint:d.typed)+'</td>':'<td colspan="3">기록 전</td>')+'</tr>').join('')+'</tbody></table></details>'+
 '<details open><summary>과목별 오답·재연습 노트 ('+c.errors.length+'개)</summary>'+(c.errors.length?'<ol style="padding-left:24px">'+c.errors.map(e=>{const q=bank[e.r].qs[e.q];return '<li style="margin:10px 0;line-height:1.6"><b>'+(e.r+1)+'회 '+(e.q+1)+'번</b> · '+esc(!math&&q.type==='word'?q.h:q.p)+'<br>정답: '+esc(q.a)+(math?' · '+esc(q.why):'')+(e.count?' <small> · 기록 '+e.count+'회'+(e.last?' ('+esc(e.last.slice(5))+')':'')+'</small>':' <small> · 이전 회차 기록</small>')+'</li>'}).join('')+'</ol>':'<p>현재 저장된 재연습 문제는 없어요.</p>')+'</details></section>';
}
function forestHTML(r){
 const learned=r.grades.reduce((n,g)=>n+g.learned,0),math=r.math.rounds.reduce((n,x)=>n+x.solved,0),kor=r.korean.rounds.reduce((n,x)=>n+x.solved,0);
 const bars=[['한자',learned,100,'자'],['국어',kor,100,'문제'],['수학',math,150,'문제']].map(([title,n,max,unit])=>'<div style="margin:14px 0"><b>'+title+'</b> · '+n+' / '+max+unit+'<progress max="'+max+'" value="'+n+'" style="display:block;width:100%;height:16px;accent-color:#477744" aria-label="'+title+' 진도"></progress></div>').join('');
 return '<section class="learn-panel report"><h2>'+esc(r.alias)+' · 종합 학습 현황</h2><p>'+esc(new Date(r.at).toLocaleString('ko-KR'))+' 기준 · 현재 회차별 진도</p>'+bars+'</section>'+r.grades.map(hanjaSummaryHTML).join('')+courseHTML(r.korean,'korean')+courseHTML(r.math,'math');
}

function showLocal(){
  const epoch=familyEpoch;
  main.innerHTML='<div class="title-block"><h1>부모 모드</h1><button class="btn" id="lock">잠그기</button></div>'+
    forestHTML(forestReport('이 기기의 학습 기록'))+localMathSummary()+
    '<section class="learn-panel"><h2>학습 리포트 보내기</h2><p>부모용은 한자·국어·수학 통합 기록, 관리자용은 기존 선택 급수의 한자 기록을 내보내요. 공유 암호는 따로 알려 주세요. 새 기록은 최신 파일을 다시 보내 주세요.</p>'+
    '<form id="exportReport"><label>아이 별명<input required maxlength="30" placeholder="예: 여우"></label><label>받는 사람<select><option value="parent">부모</option><option value="admin">관리자</option></select></label><label>리포트 공유 암호 (10자 이상)<input type="password" required minlength="10" maxlength="128" autocomplete="new-password"></label><button class="btn primary">암호화 파일 저장</button></form><p id="exportStatus" role="status"></p></section>';
  document.querySelector('#lock').onclick=renderRoute;
  document.querySelector('#exportReport').onsubmit=async e=>{
    e.preventDefault();const f=e.currentTarget,[alias,pw]=f.querySelectorAll('input');
    const role=f.querySelector('select').value;
    try{const name=alias.value.trim()||'우리 아이';const box=await seal(role==='parent'?forestReport(name):reportSnapshot(role,name),pw.value);
      if(!adultOpen||epoch!==familyEpoch)return;
      const url=URL.createObjectURL(new Blob([JSON.stringify(box)],{type:'application/octet-stream'}));
      const a=document.createElement('a');a.href=url;a.download='은수-'+(role==='parent'?'통합-부모':grade+'급-관리자')+'-'+dateKey()+'.hanja';a.click();
      setTimeout(()=>URL.revokeObjectURL(url),60000);pw.value='';
      document.getElementById('exportStatus').textContent='저장한 리포트 파일을 받는 분에게 보내 주세요.';
    }catch{if(epoch===familyEpoch)document.getElementById('exportStatus').textContent='파일을 만들지 못했어요. 다시 시도해 주세요.'}
  };
}
