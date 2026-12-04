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
window.addEventListener('hashchange',route);
window.addEventListener('pageshow',e=>{if(e.persisted)route()});
route();
