'use strict';
const mathRoot = document.getElementById('math');
const storageKey = 'forest-math-ten-v1';
const lessonSize = 10;
const nut = '<svg class="nut-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#nut"></use></svg>';
function dayKey() {
  const d=new Date();
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
function shuffled(values) {
  const copy=[...values];
  for(let n=copy.length-1;n>0;n--){
    const k=Math.floor(Math.random()*(n+1));
    [copy[n],copy[k]]=[copy[k],copy[n]];
  }
  return copy;
}
function question(first,extra) {
  const need=10-first, second=need+extra;
  const result=extra ? 10+extra : need;
  const choices=shuffled([result,result-1,result+1]);
  return {first,second,choices};
}
function newLesson() {
  const pairs=[];
  for(let a=5;a<=9;a++) for(let b=2;b<=9;b++) if(a+b>10) pairs.push([a,b]);
  const warmup=shuffled([4,5,6,7,8,9]).slice(0,3).map(a=>question(a,0));
  const sums=shuffled(pairs).slice(0,7).map(([a,b])=>question(a,a+b-10));
  return {cards:[...warmup,...sums],index:0,moved:0,wrong:[],answered:false};
}
function freshState(){return {days:{},completed:0,lastScore:null,active:null}}
function readState(){
  try{
    const v=JSON.parse(localStorage.getItem(storageKey));
    if(v && v.days && Number.isInteger(v.completed)) return v;
  }catch{}
  return freshState();
}
let progress=readState();
let saveFailed=false;
function save(){
  try{localStorage.setItem(storageKey,JSON.stringify(progress));saveFailed=false}
  catch{saveFailed=true;document.getElementById('storage-note').textContent='이 기기에서 진도를 저장할 수 없어요. 지금 풀기는 계속할 수 있어요.'}
}
function stats(){
  return progress.days[dayKey()] ||= {solved:0,firstCorrect:0};
}
function intro(){
  const s=progress.active, today=progress.days[dayKey()]?.solved||0;
  mathRoot.innerHTML='<section class="hero"><div class="hero-copy"><span class="tag">초등 1학년 수학</span>'+
    '<h1>50까지의<br><strong>수 탐정</strong></h1><p>5단원 심화 · 단서를 모아 수수께끼 10개를 풀어요.</p>'+
    '<a class="btn primary" href="challenge.html">수 탐정 도전</a></div></section>'+
    '<section class="math-panel"><h2>새로운 수학 탐험</h2><p>구구단 2~9단 · 분수 · 측정 단위 · 시계</p><a class="btn primary" href="math-extra.html">수학 탐험 열기</a></section>'+ 
    courseTile()+
    '<section class="math-panel"><h2>도토리로 10 만들기</h2><p>도토리를 옮겨 열 칸을 채워요.</p>'+
    '<button class="btn primary" data-do="start">'+(s?(s.index+1)+'번 문제 이어 하기':'10문제 시작')+'</button></section>'+
    '<section class="math-panel"><h2>나의 도토리 기록</h2><p>오늘 푼 문제 '+today+'개 · 마친 놀이 '+progress.completed+'회</p></section>';
}
function board(q,s){
  const filled=q.first+s.moved, left=q.second-s.moved;
  const slots=Array.from({length:10},(_,i)=>'<span class="nut-cell '+(i<filled?'filled ':'')+(i>=q.first&&i<filled?'moved':'')+'">'+(i<filled?nut:'')+'</span>').join('');
  const movable=filled<10 && !s.answered;
  const rest=Array.from({length:left},(_,i)=>movable
    ? '<button class="nut-button" data-do="move" aria-label="도토리 한 개 옮기기, '+(i+1)+'번째">'+nut+'</button>'
    : '<span class="nut-button">'+nut+'</span>').join('');
  return '<div class="math-board"><section><h3>열 칸 바구니 · '+filled+'개</h3><div class="ten-frame" aria-hidden="true">'+slots+'</div></section>'+
    '<section><h3>옮길 도토리 · '+left+'개</h3><div class="nut-pile">'+(rest||'모두 옮겼어요!')+'</div></section></div>';
}
function exercise(focus){
  const s=progress.active,q=s.cards[s.index],need=10-q.first,full=s.moved===need;
  const warm=q.first+q.second===10,answer=warm?need:q.first+q.second;
  const prompt=!full?'도토리를 눌러 열 칸을 채워요.':warm?'도토리를 몇 개 옮겼나요?':'도토리는 모두 몇 개일까요?';
  const equation=warm?q.first+' + '+(s.answered?need:'□')+' = 10':q.first+' + '+q.second+' = '+(s.answered?answer:'□');
  const feedback=s.answered ? (warm?q.first+'개에 '+need+'개를 더하면 10개예요.':'10개와 남은 '+(answer-10)+'개를 더하면 '+answer+'개예요.') :
    s.wrong.length ? (warm?'처음에 빈칸이 몇 개였는지 떠올려 봐요.':'가득 찬 바구니 10개에 남은 도토리를 더해 봐요.') :
    full?'알맞은 수를 골라요.':'빈칸이 '+(need-s.moved)+'개 남았어요.';
  mathRoot.innerHTML='<div class="math-top"><span>수학 · '+(s.index+1)+' / '+lessonSize+'문제</span><a href="#home">쉬었다 하기</a></div>'+
    '<section class="math-panel"><h1 tabindex="-1">'+equation+'</h1><p>'+prompt+'</p>'+board(q,s)+
    '<button class="btn" data-do="undo" '+(!s.moved||s.answered?'disabled':'')+'>한 개 되돌리기</button>'+
    (full?'<div class="math-answers" role="group" aria-label="답 고르기">'+q.choices.map(n=>
      '<button class="btn" data-answer="'+n+'" aria-pressed="'+(s.answered&&n===answer)+'" '+(s.answered||s.wrong.includes(n)?'disabled':'')+'>'+n+'</button>').join('')+'</div>':'')+
    '<p class="math-feedback" role="status">'+feedback+'</p>'+
    (s.answered?'<div class="math-actions"><button class="btn primary" data-do="next">'+(s.index===lessonSize-1?'놀이 마치기':'다음 문제')+'</button></div>':'')+'</section>';
  if(focus) mathRoot.querySelector(focus)?.focus({preventScroll:true});
}
function finish(){
  mathRoot.innerHTML='<section class="math-panel"><span class="tag">10문제 완료</span><h1>도토리 덧셈을 해냈어요!</h1>'+
    '<p>처음에 맞힌 문제는 10개 중 '+progress.lastScore+'개예요.</p><div class="math-actions">'+
    '<button class="btn primary" data-do="start">다시 놀기</button><a class="btn" href="./#subjects">과목 고르기</a></div></section>';
}
function route(){
  if(routeCourse())return;
  progress=readIfSaved();
  if(location.hash==='#play' && progress.active) exercise('h1');
  else if(location.hash==='#done' && progress.lastScore!==null && !progress.active) finish();
  else intro();
}
function readIfSaved(){
  if(saveFailed)return progress;
  try{if(localStorage.getItem(storageKey)) return readState()}catch{}
  return progress;
}
mathRoot.addEventListener('click',event=>{
  const btn=event.target.closest('button');
  if(!btn||btn.disabled)return;
  if(btn.dataset.do==='start'){
    if(!progress.active){progress.active=newLesson();progress.active.correct=0;save()}
    if(location.hash==='#play')exercise('h1'); else location.hash='play';
    return;
  }
  const s=progress.active;
  if(!s)return;
  const q=s.cards[s.index],need=10-q.first;
  if(btn.dataset.do==='next' && s.answered){
    if(s.index===lessonSize-1){
      progress.lastScore=s.correct;progress.completed++;progress.active=null;
      save();location.hash='done';return;
    }
    s.index++;s.moved=0;s.wrong=[];s.answered=false;
    save();exercise('h1');return;
  }
  if(s.answered)return;
  let focus;
  if(btn.dataset.do==='move' && s.moved<need){
    s.moved++;focus=s.moved===need?'[data-answer]:not(:disabled)':'[data-do="move"]';
  }else if(btn.dataset.do==='undo' && s.moved>0){
    s.moved--;focus='[data-do="move"]';
  }else if(btn.hasAttribute('data-answer') && s.moved===need){
    const answer=Number(btn.dataset.answer);
    if(!q.choices.includes(answer)||s.wrong.includes(answer))return;
    if(answer===(q.first+q.second===10?need:q.first+q.second)){
      s.answered=true;const day=stats();day.solved++;
      if(!s.wrong.length){s.correct++;day.firstCorrect++}
      focus='[data-do="next"]';
    }else{s.wrong.push(answer);focus='[data-answer]:not(:disabled)'}
  }else return;
  save();exercise(focus);
});

/* Ten-session practice course. Separate storage preserves existing math games. */
const courseKey='forest-math-course-v2';
let course={rounds:{},sound:true},courseSaveFailed=false,courseAudio=null,courseInput='',courseReview=false;
try{const v=JSON.parse(localStorage.getItem(courseKey));if(v&&v.rounds&&typeof v.rounds==='object')course=v}catch{}
function saveCourse(){try{localStorage.setItem(courseKey,JSON.stringify(course));courseSaveFailed=false}catch{courseSaveFailed=true;document.getElementById('storage-note').textContent='진도를 저장할 수 없어요. 지금 풀기는 계속할 수 있어요.'}}
function courseChime(){if(course.sound===false)return;try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;courseAudio ||= new A();const c=courseAudio;const play=()=>{if(course.sound===false)return;[523.25,659.25,783.99].forEach((f,i)=>{const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+i*.085;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.075,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.23);o.connect(g);g.connect(c.destination);o.onended=()=>{o.disconnect();g.disconnect()};o.start(t);o.stop(t+.24)})};if(c.state==='running')play();else c.resume().then(play).catch(()=>{})}catch{}}
function courseCount(){return courseRounds.filter((_,i)=>course.rounds[i]?.done).length}
function courseTile(){return '<section class="math-panel"><span class="tag">매일 15문제</span><h2>연산과 사고력 10회 도전</h2><p>연산 10문제 + 심화 5문제 · '+courseCount()+' / 10회 완료</p><div class="math-actions"><a class="btn primary" href="#course">10회 학습 코스 열기</a></div></section>'}
function courseMenu(){mathRoot.innerHTML='<div class="math-top"><a href="#home">← 수학 놀이터</a><button class="btn" data-course="sound">정답 효과음 '+(course.sound===false?'OFF':'ON')+'</button></div><section class="math-panel"><span class="tag">초등 1학년</span><h1>연산과 사고력 10회 도전</h1><p>매회 연산 10문제와 사고력 5문제 · '+courseCount()+' / 10회 완료</p><div class="math-actions">'+courseRounds.map((r,i)=>{const s=course.rounds[i];return '<a class="btn" style="flex:1 1 210px;min-height:68px;text-align:left" href="#course-'+(i+1)+'">'+(i+1)+'회 · '+r.title+'<br>'+(s?.done?'완료 · 첫 정답 '+s.first+'/15':s?'이어 하기 · '+(s.i+1)+'/15':'15문제')+'</a>'}).join('')+'</div></section>'}
function courseState(i){return course.rounds[i] ||= {i:0,first:0,wrong:[],tried:false,correct:false,done:false,trackStarted:true}}
function courseRender(i){
const r=courseRounds[i],s=courseState(i);if(s.done){mathRoot.innerHTML='<div class="math-top"><a href="#course">← 회차 고르기</a></div><section class="math-panel"><span class="tag">15문제 완료</span><h1>'+ (i+1)+'회 도전 성공!</h1><p>첫 시도 정답 '+s.first+' / 15 · 다시 연습할 문제 '+s.wrong.length+'개</p>'+ (s.wrong.length?'<h2 style="margin-top:18px">오답노트</h2>'+s.wrong.map(n=>'<p>'+r.qs[n].p+'<br>정답: '+r.qs[n].a+' · '+r.qs[n].why+'</p>').join(''):'<p>모든 문제를 첫 시도에 맞혔어요!</p>')+'<div class="math-actions"><button class="btn" data-course="retry">이 회차 다시 풀기</button><a class="btn primary" href="'+(i<9?'#course-'+(i+2):'#course')+'">'+(i<9?'다음 회차':'회차 고르기')+'</a></div></section>';return}
const q=r.qs[s.i];const choices=q.opts?q.opts.map((x,n)=>'<button class="btn" data-course-choice="'+n+'" '+(s.correct?'disabled':'')+'>'+x+'</button>').join(''):'<div style="font-size:2rem;text-align:center;border:1px solid #d3ddcd;border-radius:14px;padding:10px;min-height:65px;font-weight:750" id="course-number" aria-label="입력한 답">'+(s.correct?q.a:courseInput||'□')+'</div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px">'+[1,2,3,4,5,6,7,8,9,'지우기',0,'확인'].map(k=>'<button class="btn" style="font-size:1.4rem;min-height:54px" data-course-key="'+k+'" '+(s.correct?'disabled':'')+'>'+k+'</button>').join('')+'</div>';
mathRoot.innerHTML='<div class="math-top"><span>'+(i+1)+'회 · '+(s.i+1)+' / 15문제</span><a href="#course">쉬었다 하기</a></div><section class="math-panel"><span class="tag">'+(s.i<6?'연산 드릴':s.i<10?'응용 연산':'사고력 심화')+'</span><h1 style="margin:12px 0 18px;'+(s.i<10?'font-size:clamp(2.1rem,6vw,3.4rem);text-align:center':'')+'">'+q.p+'</h1><div class="'+(q.opts?'math-answers':'')+'">'+choices+'</div><p class="math-feedback" role="status" style="min-height:3em;margin-top:14px">'+(s.correct?'🎉 맞았어요! '+q.why:s.tried?'다시 생각해 봐요. 아직 늦지 않았어요!':'천천히 생각하고 답을 입력해요.')+'</p>'+(s.correct?'<button class="btn primary" data-course="next">'+(s.i===14?'도전 마치기':'다음 문제')+'</button>':'<div class="math-actions"><button class="btn" data-course="hint" aria-expanded="'+!!s.hint+'">'+(s.hint?'힌트 숨기기':'💡 힌트 보기')+'</button></div>'+(s.hint?'<p role="status" style="padding:12px;border-radius:12px;background:#fff0d6;color:#79552e;line-height:1.6">💡 '+q.h+'</p>':''))+'</section>';
}
function routeCourse(){const hash=location.hash;if(hash==='#course'){courseMenu();return true}const m=hash.match(/^#course-(10|[1-9])$/);if(!m)return false;courseInput='';courseRender(+m[1]-1);return true}
function logMathHint(i,s,kind){if(!s.hintUsed){s.hintUsed=true;forestLog(course,'hint',i,s.i)}const flag=kind==='auto'?'autoHintLogged':'requestedHintLogged';if(!s[flag]){s[flag]=true;forestLog(course,kind,i,s.i)}}
function submitCourse(i,value){const s=courseState(i),q=courseRounds[i].qs[s.i];if(s.done||s.correct||!value)return;if((q.opts?value===q.a:Number(value)===Number(q.a))){if(!s.tried){s.first++;forestLog(course,'first',i,s.i)}s.correct=true;forestLog(course,'completed',i,s.i);if(s.hintUsed||s.hint||s.tried)forestLog(course,'hintedCompleted',i,s.i);else if(s.trackStarted)forestLog(course,'independent',i,s.i);else forestLog(course,'unknownHint',i,s.i);courseChime()}else{if(!s.tried)forestLog(course,'wrong',i,s.i);s.tried=true;s.hint=true;logMathHint(i,s,'auto');if(!s.wrong.includes(s.i))s.wrong.push(s.i);courseInput=''}saveCourse();courseRender(i)}
mathRoot.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.course==='sound'){course.sound=course.sound===false;saveCourse();courseMenu();return}const m=location.hash.match(/^#course-(10|[1-9])$/);if(!m)return;const i=+m[1]-1,s=courseState(i);if(b.dataset.course==='retry'&&s.done){course.rounds[i]={i:0,first:0,wrong:[],tried:false,correct:false,done:false,trackStarted:true};courseInput='';saveCourse();courseRender(i);return}if(s.done)return;if(b.dataset.course==='next'&&s.correct){if(s.i===14)s.done=true;else{s.i++;s.tried=false;s.correct=false;s.hint=false;s.hintUsed=false;s.autoHintLogged=false;s.requestedHintLogged=false;s.trackStarted=true}courseInput='';saveCourse();courseRender(i);return}if(s.correct)return;if(b.dataset.course==='hint'){s.hint=!s.hint;if(s.hint)logMathHint(i,s,'requested');saveCourse();courseRender(i);return}if(b.hasAttribute('data-course-choice')){submitCourse(i,courseRounds[i].qs[s.i].opts[+b.dataset.courseChoice]);return}if(b.hasAttribute('data-course-key')){const k=b.dataset.courseKey;if(k==='확인'){submitCourse(i,courseInput);return}if(k==='지우기')courseInput=courseInput.slice(0,-1);else if(courseInput.length<2)courseInput+=k;const el=document.getElementById('course-number');if(el)el.textContent=courseInput||'□'}});

window.addEventListener('hashchange',route);
window.addEventListener('pageshow',e=>{if(e.persisted)route()});
route();
