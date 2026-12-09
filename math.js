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
const courseRounds=[{"title":"세 수의 덧셈과 뺄셈","qs":[{"p":"8 + 7 + 4 = □","a":"19","h":"먼저 8와 7를 더하고 남은 수를 더해요.","why":"15 + 4 = 19","opts":null},{"p":"19 − 6 − 5 = □","a":"8","h":"먼저 19에서 6를 빼요. 그다음 5를 빼요.","why":"13 − 5 = 8","opts":null},{"p":"9 + 6 − 4 = □","a":"11","h":"왼쪽부터 계산해요. 먼저 9와 6를 모아요.","why":"15 − 4 = 11","opts":null},{"p":"17 − 8 + 6 = □","a":"15","h":"먼저 17에서 8를 빼요.","why":"9 + 6 = 15","opts":null},{"p":"6 + 8 + 5 = □","a":"19","h":"먼저 6와 8를 더하고 남은 수를 더해요.","why":"14 + 5 = 19","opts":null},{"p":"18 − 7 − 4 = □","a":"7","h":"먼저 18에서 7를 빼요. 그다음 4를 빼요.","why":"11 − 4 = 7","opts":null},{"p":"8 + 9 − 7 = □","a":"10","h":"왼쪽부터 계산해요. 먼저 8와 9를 모아요.","why":"17 − 7 = 10","opts":null},{"p":"16 − 9 + 8 = □","a":"15","h":"먼저 16에서 9를 빼요.","why":"7 + 8 = 15","opts":null},{"p":"7 + 5 + 6 = □","a":"18","h":"먼저 7와 5를 더하고 남은 수를 더해요.","why":"12 + 6 = 18","opts":null},{"p":"20 − 9 − 8 = □","a":"3","h":"먼저 20에서 9를 빼요. 그다음 8를 빼요.","why":"11 − 8 = 3","opts":null},{"p":"여우는 도토리 18개, 토끼는 10개를 가지고 있어요. 여우가 토끼에게 몇 개를 주면 두 친구의 수가 같아질까요?","a":"4","h":"하나를 주면 여우는 하나 줄고 토끼는 하나 늘어요.","why":"18 − 4 = 14, 10 + 4 = 14","opts":null},{"p":"빨간 끈은 파란 끈보다 길고 초록 끈보다 짧아요. 노란 끈은 초록 끈보다 길어요. 두 번째로 긴 끈은?","a":"초록 끈","h":"가장 긴 끈부터 순서대로 놓아 봐요.","why":"노란 끈, 초록 끈, 빨간 끈, 파란 끈 순서예요.","opts":["빨간 끈","초록 끈","파란 끈","노란 끈"]},{"p":"13 → 17 → 21 → □ → 29","a":"25","h":"옆의 두 수가 얼마나 다른지 알아봐요.","why":"21 + 4 = 25","opts":null},{"p":"사과가 12개 있어요. 5개를 더 받고 8개를 나누어 주었어요. 몇 개 남았나요?","a":"9","h":"받은 수는 더하고 나누어 준 수는 빼요.","why":"12 + 5 − 8 = 9","opts":null},{"p":"어떤 수에 6을 더했더니 18이 되었어요. 처음 수에서 3을 빼면 얼마일까요?","a":"9","h":"18에서 6을 빼 처음 수부터 구해요.","why":"18 − 6 − 3 = 9","opts":null}]},{"title":"빈칸과 등식","qs":[{"p":"6 + □ + 5 = 20","a":"9","h":"전체에서 이미 알고 있는 두 수를 빼요.","why":"20 − 6 − 5 = 9","opts":null},{"p":"8 + 7 = 9 + □","a":"6","h":"왼쪽을 먼저 계산해 두 식의 값이 같게 만들어요.","why":"15 − 9 = 6","opts":null},{"p":"□ − 7 = 5 + 4","a":"16","h":"오른쪽 덧셈을 먼저 계산하고, 뺀 수를 다시 더해요.","why":"9 + 7 = 16","opts":null},{"p":"19 − □ = 6 + 5","a":"8","h":"오른쪽을 먼저 계산해요. 처음 수와 남은 수의 차이를 구해요.","why":"19 − 11 = 8","opts":null},{"p":"8 + □ + 4 = 17","a":"5","h":"전체에서 이미 알고 있는 두 수를 빼요.","why":"17 − 8 − 4 = 5","opts":null},{"p":"9 + 8 = 7 + □","a":"10","h":"왼쪽을 먼저 계산해 두 식의 값이 같게 만들어요.","why":"17 − 7 = 10","opts":null},{"p":"□ − 6 = 4 + 8","a":"18","h":"오른쪽 덧셈을 먼저 계산하고, 뺀 수를 다시 더해요.","why":"12 + 6 = 18","opts":null},{"p":"20 − □ = 7 + 5","a":"8","h":"오른쪽을 먼저 계산해요. 처음 수와 남은 수의 차이를 구해요.","why":"20 − 12 = 8","opts":null},{"p":"7 + □ + 6 = 17","a":"4","h":"전체에서 이미 알고 있는 두 수를 빼요.","why":"17 − 7 − 6 = 4","opts":null},{"p":"6 + 9 = 8 + □","a":"7","h":"왼쪽을 먼저 계산해 두 식의 값이 같게 만들어요.","why":"15 − 8 = 7","opts":null},{"p":"십의 자리 숫자가 2이고 두 자리 숫자의 합이 9인 수는?","a":"27","h":"2와 어떤 수를 더하면 9일까요?","why":"2 + 7 = 9이므로 27이에요.","opts":null},{"p":"도토리 10개가 되도록 두 바구니를 채우려고 해요. 첫 바구니에 6개, 둘째에 7개가 있다면 모두 몇 개 더 필요할까요?","a":"7","h":"각각 10까지 몇 개가 부족한지 구해 더해요.","why":"4 + 3 = 7","opts":null},{"p":"18개를 두 친구가 나누어 가졌어요. 토끼가 여우보다 4개 더 많이 가졌다면 토끼는 몇 개일까요?","a":"11","h":"똑같이 9개씩 나눈 뒤 한쪽에서 2개를 옮겨 봐요.","why":"9 + 2 = 11","opts":null},{"p":"9 → 12 → 15 → □ → 21","a":"18","h":"앞뒤 수의 차이를 구해요.","why":"15 + 3 = 18","opts":null},{"p":"어떤 수에 8을 더하고 5를 뺐더니 24가 되었어요. 처음 수는?","a":"21","h":"계산을 뒤에서부터 거꾸로 해 봐요.","why":"24 + 5 − 8 = 21","opts":null}]},{"title":"혼합 연산 도전","qs":[{"p":"9 + 7 + 8 = □","a":"24","h":"먼저 9와 7를 더하고 남은 수를 더해요.","why":"16 + 8 = 24","opts":null},{"p":"14 + 9 − 8 = □","a":"15","h":"왼쪽부터 계산해요. 먼저 14와 9를 모아요.","why":"23 − 8 = 15","opts":null},{"p":"27 − 8 − 6 = □","a":"13","h":"먼저 27에서 8를 빼요. 그다음 6를 빼요.","why":"19 − 6 = 13","opts":null},{"p":"22 − 9 + 6 = □","a":"19","h":"먼저 22에서 9를 빼요.","why":"13 + 6 = 19","opts":null},{"p":"8 + 6 + 9 = □","a":"23","h":"먼저 8와 6를 더하고 남은 수를 더해요.","why":"14 + 9 = 23","opts":null},{"p":"15 + 8 − 7 = □","a":"16","h":"왼쪽부터 계산해요. 먼저 15와 8를 모아요.","why":"23 − 7 = 16","opts":null},{"p":"24 − 7 − 8 = □","a":"9","h":"먼저 24에서 7를 빼요. 그다음 8를 빼요.","why":"17 − 8 = 9","opts":null},{"p":"25 − 8 + 5 = □","a":"22","h":"먼저 25에서 8를 빼요.","why":"17 + 5 = 22","opts":null},{"p":"7 + 9 + 9 = □","a":"25","h":"먼저 7와 9를 더하고 남은 수를 더해요.","why":"16 + 9 = 25","opts":null},{"p":"16 + 6 − 9 = □","a":"13","h":"왼쪽부터 계산해요. 먼저 16와 6를 모아요.","why":"22 − 9 = 13","opts":null},{"p":"곰은 여우보다 무겁고, 토끼는 여우보다 가벼워요. 다람쥐는 곰보다 무겁습니다. 두 번째로 가벼운 친구는?","a":"여우","h":"가벼운 순서대로 네 친구를 놓아 봐요.","why":"토끼, 여우, 곰, 다람쥐 순서예요.","opts":["곰","여우","토끼","다람쥐"]},{"p":"연필이 24자루 있어요. 빨강은 8자루, 파랑은 빨강보다 3자루 적어요. 나머지는 초록이에요. 초록은 몇 자루?","a":"11","h":"파랑이 몇 자루인지 먼저 구해요.","why":"24 − 8 − 5 = 11","opts":null},{"p":"여우가 9개씩 두 바구니에 담고 5개를 더 주웠어요. 도토리는 모두 몇 개?","a":"23","h":"9와 9를 더한 뒤 5를 더해요.","why":"9 + 9 + 5 = 23","opts":null},{"p":"27 → 24 → 21 → □ → 15","a":"18","h":"수가 같은 만큼 작아지는 규칙이에요.","why":"21 − 3 = 18","opts":null},{"p":"어떤 수에서 7을 뺐더니 15가 되었어요. 처음 수에 4를 더하면?","a":"26","h":"15에 7을 다시 더해 처음 수를 찾아요.","why":"15 + 7 + 4 = 26","opts":null}]},{"title":"거꾸로 계산하기","qs":[{"p":"18 + 7 = 16 + □","a":"9","h":"왼쪽을 먼저 계산해 두 식의 값이 같게 만들어요.","why":"25 − 16 = 9","opts":null},{"p":"28 − □ = 9 + 7","a":"12","h":"오른쪽을 먼저 계산해요. 처음 수와 남은 수의 차이를 구해요.","why":"28 − 16 = 12","opts":null},{"p":"□ + 8 − 5 = 19","a":"16","h":"마지막 계산부터 반대로 해요. 뺀 수를 더한 뒤 더했던 수를 빼요.","why":"19 + 5 − 8 = 16","opts":null},{"p":"□ − 9 = 8 + 7","a":"24","h":"오른쪽 덧셈을 먼저 계산하고, 뺀 수를 다시 더해요.","why":"15 + 9 = 24","opts":null},{"p":"12 + □ + 7 = 27","a":"8","h":"전체에서 이미 알고 있는 두 수를 빼요.","why":"27 − 12 − 7 = 8","opts":null},{"p":"17 + 9 = 18 + □","a":"8","h":"왼쪽을 먼저 계산해 두 식의 값이 같게 만들어요.","why":"26 − 18 = 8","opts":null},{"p":"30 − □ = 8 + 9","a":"13","h":"오른쪽을 먼저 계산해요. 처음 수와 남은 수의 차이를 구해요.","why":"30 − 17 = 13","opts":null},{"p":"□ + 7 − 8 = 18","a":"19","h":"마지막 계산부터 반대로 해요. 뺀 수를 더한 뒤 더했던 수를 빼요.","why":"18 + 8 − 7 = 19","opts":null},{"p":"□ − 8 = 9 + 6","a":"23","h":"오른쪽 덧셈을 먼저 계산하고, 뺀 수를 다시 더해요.","why":"15 + 8 = 23","opts":null},{"p":"13 + □ + 6 = 28","a":"9","h":"전체에서 이미 알고 있는 두 수를 빼요.","why":"28 − 13 − 6 = 9","opts":null},{"p":"두 바구니에 도토리가 모두 28개 있어요. 한 바구니에 17개가 있으면 다른 바구니에는 몇 개?","a":"11","h":"전체에서 알고 있는 바구니의 수를 빼요.","why":"28 − 17 = 11","opts":null},{"p":"30보다 작고 20보다 커요. 두 자리 숫자의 합이 10인 수는?","a":"28","h":"십의 자리 숫자는 2예요.","why":"2 + 8 = 10이므로 28이에요.","opts":null},{"p":"빨간 구슬 13개와 파란 구슬 9개 중에서 빨간 구슬 4개, 파란 구슬 2개를 꺼냈어요. 모두 몇 개 남았나요?","a":"16","h":"전체를 구한 뒤 꺼낸 수를 모두 빼요.","why":"13 + 9 − 4 − 2 = 16","opts":null},{"p":"5 → 10 → 15 → □ → 25","a":"20","h":"앞의 수에 같은 수를 더하고 있어요.","why":"15 + 5 = 20","opts":null},{"p":"토끼의 당근은 14개예요. 여우는 토끼보다 5개 더 많고, 곰은 여우보다 6개 적어요. 곰은 몇 개?","a":"13","h":"여우의 당근 수를 먼저 구해요.","why":"14 + 5 − 6 = 13","opts":null}]},{"title":"두 자리 수 연산","qs":[{"p":"17 + 8 + 9 = □","a":"34","h":"먼저 17와 8를 더하고 남은 수를 더해요.","why":"25 + 9 = 34","opts":null},{"p":"35 − 9 − 8 = □","a":"18","h":"먼저 35에서 9를 빼요. 그다음 8를 빼요.","why":"26 − 8 = 18","opts":null},{"p":"26 + 7 − 9 = □","a":"24","h":"왼쪽부터 계산해요. 먼저 26와 7를 모아요.","why":"33 − 9 = 24","opts":null},{"p":"32 − 8 + 7 = □","a":"31","h":"먼저 32에서 8를 빼요.","why":"24 + 7 = 31","opts":null},{"p":"19 + 6 + 8 = □","a":"33","h":"먼저 19와 6를 더하고 남은 수를 더해요.","why":"25 + 8 = 33","opts":null},{"p":"31 − 7 − 9 = □","a":"15","h":"먼저 31에서 7를 빼요. 그다음 9를 빼요.","why":"24 − 9 = 15","opts":null},{"p":"27 + 8 − 6 = □","a":"29","h":"왼쪽부터 계산해요. 먼저 27와 8를 모아요.","why":"35 − 6 = 29","opts":null},{"p":"34 − 9 + 8 = □","a":"33","h":"먼저 34에서 9를 빼요.","why":"25 + 8 = 33","opts":null},{"p":"18 + 9 + 7 = □","a":"34","h":"먼저 18와 9를 더하고 남은 수를 더해요.","why":"27 + 7 = 34","opts":null},{"p":"28 + 6 − 9 = □","a":"25","h":"왼쪽부터 계산해요. 먼저 28와 6를 모아요.","why":"34 − 9 = 25","opts":null},{"p":"도토리 10개씩 묶음 3개와 낱개 14개가 있어요. 그중 7개를 먹으면 몇 개 남을까요?","a":"37","h":"낱개 14개도 잊지 말고 전체를 먼저 세어요.","why":"30 + 14 − 7 = 37","opts":null},{"p":"32보다 크고 39보다 작아요. 십의 자리 숫자와 일의 자리 숫자의 합은 10이에요. 어떤 수?","a":"37","h":"십의 자리 숫자 3과 짝이 되는 수를 찾아요.","why":"3 + 7 = 10이므로 37이에요.","opts":null},{"p":"우유를 34컵 준비했어요. 오전에 8컵, 오후에 오전보다 3컵 더 마셨어요. 몇 컵 남았나요?","a":"15","h":"오후에 마신 양을 먼저 구해요.","why":"34 − 8 − 11 = 15","opts":null},{"p":"12 → 18 → 24 → □ → 36","a":"30","h":"몇씩 커지는 수인지 찾아요.","why":"24 + 6 = 30","opts":null},{"p":"여우는 16개, 토끼는 22개의 도토리를 모았어요. 토끼가 여우에게 몇 개를 주면 같아질까요?","a":"3","h":"두 수의 차이는 한 개를 옮길 때마다 2씩 줄어요.","why":"16 + 3 = 19, 22 − 3 = 19","opts":null}]},{"title":"두 식의 차이","qs":[{"p":"28 + 4와 35 − 2의 차이는?","a":"1","h":"두 식을 각각 계산한 뒤 큰 수에서 작은 수를 빼요.","why":"33 − 32 = 1","opts":null},{"p":"19 + 7와 31 − 8의 차이는?","a":"3","h":"두 식을 각각 계산한 뒤 큰 수에서 작은 수를 빼요.","why":"26 − 23 = 3","opts":null},{"p":"23 + 8와 36 − 7의 차이는?","a":"2","h":"두 식을 각각 계산한 뒤 큰 수에서 작은 수를 빼요.","why":"31 − 29 = 2","opts":null},{"p":"15 + 9와 29 − 3의 차이는?","a":"2","h":"두 식을 각각 계산한 뒤 큰 수에서 작은 수를 빼요.","why":"26 − 24 = 2","opts":null},{"p":"26 + 6와 40 − 9의 차이는?","a":"1","h":"두 식을 각각 계산한 뒤 큰 수에서 작은 수를 빼요.","why":"32 − 31 = 1","opts":null},{"p":"17 + 8와 33 − 5의 차이는?","a":"3","h":"두 식을 각각 계산한 뒤 큰 수에서 작은 수를 빼요.","why":"28 − 25 = 3","opts":null},{"p":"27 + 7와 39 − 8의 차이는?","a":"3","h":"두 식을 각각 계산한 뒤 큰 수에서 작은 수를 빼요.","why":"34 − 31 = 3","opts":null},{"p":"14 + 9와 30 − 8의 차이는?","a":"1","h":"두 식을 각각 계산한 뒤 큰 수에서 작은 수를 빼요.","why":"23 − 22 = 1","opts":null},{"p":"29 + 6와 42 − 5의 차이는?","a":"2","h":"두 식을 각각 계산한 뒤 큰 수에서 작은 수를 빼요.","why":"37 − 35 = 2","opts":null},{"p":"18 + 9와 35 − 9의 차이는?","a":"1","h":"두 식을 각각 계산한 뒤 큰 수에서 작은 수를 빼요.","why":"27 − 26 = 1","opts":null},{"p":"파란 돗자리는 초록 돗자리보다 좁고 노란 돗자리보다 넓어요. 빨간 돗자리는 초록 돗자리보다 넓어요. 세 번째로 넓은 것은?","a":"파란 돗자리","h":"넓은 것부터 네 개를 놓아 봐요.","why":"빨간색, 초록색, 파란색, 노란색 순서예요.","opts":["파란 돗자리","초록 돗자리","노란 돗자리","빨간 돗자리"]},{"p":"모양 A는 같은 크기의 네모 12칸, B는 9칸이에요. A에서 5칸을 잘라 내면 B보다 몇 칸 좁아질까요?","a":"2","h":"A에서 5칸을 뺀 뒤 B와 비교해요.","why":"9 − (12 − 5) = 2","opts":null},{"p":"여우는 29개, 토끼는 10개를 가지고 있어요. 두 친구가 도토리 4개씩 더 주운 뒤 차이는 얼마일까요?","a":"19","h":"두 친구에게 같은 수를 더하면 차이는 어떻게 될까요?","why":"33 − 14 = 19","opts":null},{"p":"42 → 37 → 32 → □ → 22","a":"27","h":"수가 몇씩 줄어드는지 봐요.","why":"32 − 5 = 27","opts":null},{"p":"서로 다른 두 수의 합은 32이고 큰 수가 작은 수보다 6만큼 커요. 큰 수는?","a":"19","h":"같은 수 16씩에서 한쪽에 3을 옮겨요.","why":"16 + 3 = 19","opts":null}]},{"title":"묶음과 낱개 응용","qs":[{"p":"21 + □ + 8 = 38","a":"9","h":"전체에서 이미 알고 있는 두 수를 빼요.","why":"38 − 21 − 8 = 9","opts":null},{"p":"28 + 7 = 26 + □","a":"9","h":"왼쪽을 먼저 계산해 두 식의 값이 같게 만들어요.","why":"35 − 26 = 9","opts":null},{"p":"□ − 9 = 17 + 8","a":"34","h":"오른쪽 덧셈을 먼저 계산하고, 뺀 수를 다시 더해요.","why":"25 + 9 = 34","opts":null},{"p":"40 − □ = 16 + 9","a":"15","h":"오른쪽을 먼저 계산해요. 처음 수와 남은 수의 차이를 구해요.","why":"40 − 25 = 15","opts":null},{"p":"□ + 8 − 6 = 29","a":"27","h":"마지막 계산부터 반대로 해요. 뺀 수를 더한 뒤 더했던 수를 빼요.","why":"29 + 6 − 8 = 27","opts":null},{"p":"24 + □ + 7 = 37","a":"6","h":"전체에서 이미 알고 있는 두 수를 빼요.","why":"37 − 24 − 7 = 6","opts":null},{"p":"29 + 8 = 30 + □","a":"7","h":"왼쪽을 먼저 계산해 두 식의 값이 같게 만들어요.","why":"37 − 30 = 7","opts":null},{"p":"□ − 8 = 19 + 7","a":"34","h":"오른쪽 덧셈을 먼저 계산하고, 뺀 수를 다시 더해요.","why":"26 + 8 = 34","opts":null},{"p":"38 − □ = 12 + 9","a":"17","h":"오른쪽을 먼저 계산해요. 처음 수와 남은 수의 차이를 구해요.","why":"38 − 21 = 17","opts":null},{"p":"□ + 6 − 8 = 29","a":"31","h":"마지막 계산부터 반대로 해요. 뺀 수를 더한 뒤 더했던 수를 빼요.","why":"29 + 8 − 6 = 31","opts":null},{"p":"10개씩 묶음 2개와 낱개 19개를 다시 묶으면 10개짜리 묶음은 모두 몇 개일까요?","a":"3","h":"낱개 19개 중 10개로 한 묶음을 만들 수 있어요.","why":"2 + 1 = 3묶음","opts":null},{"p":"42개 중 10개짜리 묶음 2개를 풀었어요. 풀기 전에 낱개가 2개였다면 지금 낱개는 몇 개?","a":"22","h":"묶음 2개에서 낱개가 몇 개 나오나요?","why":"20 + 2 = 22","opts":null},{"p":"34개를 10개씩 묶은 뒤 낱개에 6개를 더했어요. 모두 몇 묶음으로 다시 만들 수 있나요?","a":"4","h":"낱개 4개에 6개를 더하면 한 묶음이 돼요.","why":"34 + 6 = 40이므로 4묶음","opts":null},{"p":"11 → 16 → 21 → □ → 31","a":"26","h":"앞의 수에 5씩 더해 봐요.","why":"21 + 5 = 26","opts":null},{"p":"여우는 3묶음과 낱개 4개, 토끼는 2묶음과 낱개 17개를 모았어요. 토끼가 여우보다 몇 개 더 많을까요?","a":"3","h":"두 친구의 전체 수를 비교해요.","why":"37 − 34 = 3","opts":null}]},{"title":"50까지 복합 연산","qs":[{"p":"29 + 7 + 8 = □","a":"44","h":"먼저 29와 7를 더하고 남은 수를 더해요.","why":"36 + 8 = 44","opts":null},{"p":"46 − 9 − 8 = □","a":"29","h":"먼저 46에서 9를 빼요. 그다음 8를 빼요.","why":"37 − 8 = 29","opts":null},{"p":"36 + 8 − 7 = □","a":"37","h":"왼쪽부터 계산해요. 먼저 36와 8를 모아요.","why":"44 − 7 = 37","opts":null},{"p":"43 − 8 + 9 = □","a":"44","h":"먼저 43에서 8를 빼요.","why":"35 + 9 = 44","opts":null},{"p":"28 + 9 + 7 = □","a":"44","h":"먼저 28와 9를 더하고 남은 수를 더해요.","why":"37 + 7 = 44","opts":null},{"p":"45 − 7 − 8 = □","a":"30","h":"먼저 45에서 7를 빼요. 그다음 8를 빼요.","why":"38 − 8 = 30","opts":null},{"p":"34 + 9 − 6 = □","a":"37","h":"왼쪽부터 계산해요. 먼저 34와 9를 모아요.","why":"43 − 6 = 37","opts":null},{"p":"42 − 9 + 8 = □","a":"41","h":"먼저 42에서 9를 빼요.","why":"33 + 8 = 41","opts":null},{"p":"31 + 8 + 9 = □","a":"48","h":"먼저 31와 8를 더하고 남은 수를 더해요.","why":"39 + 9 = 48","opts":null},{"p":"37 + 8 − 9 = □","a":"36","h":"왼쪽부터 계산해요. 먼저 37와 8를 모아요.","why":"45 − 9 = 36","opts":null},{"p":"같은 작은 컵으로 A통은 8번, B통은 5번 채워야 해요. A통에서 3컵을 덜어 낸 물의 양과 가득 찬 B통의 양은?","a":"같아요","h":"A통에서 3컵을 덜면 몇 컵일까요?","why":"8 − 3 = 5로 같아요.","opts":["A가 많아요","B가 많아요","같아요"]},{"p":"빨간 통은 초록 통보다 많이 담고, 파란 통은 빨간 통보다 많이 담아요. 노란 통은 초록 통보다 적게 담아요. 두 번째로 적게 담는 통은?","a":"초록 통","h":"가장 적게 담는 통부터 놓아 봐요.","why":"노란 통, 초록 통, 빨간 통, 파란 통 순서예요.","opts":["빨간 통","초록 통","파란 통","노란 통"]},{"p":"물 30컵이 들어 있는 통에 9컵을 더 부었어요. 그중 7컵을 사용하고 4컵을 더 부으면 몇 컵?","a":"36","h":"일어난 순서대로 더하고 빼요.","why":"30 + 9 − 7 + 4 = 36","opts":null},{"p":"44 → 38 → 32 → □ → 20","a":"26","h":"6만큼씩 작아져요.","why":"32 − 6 = 26","opts":null},{"p":"두 통에 물을 모두 38컵 담았어요. 한 통에는 다른 통보다 8컵 더 많아요. 적은 통에는 몇 컵?","a":"15","h":"같이 19컵씩 담고 한쪽에서 4컵 옮겨 봐요.","why":"19 − 4 = 15","opts":null}]},{"title":"조건과 규칙 탐정","qs":[{"p":"□ + 8 − 5 = 24","a":"21","h":"마지막 계산부터 반대로 해요. 뺀 수를 더한 뒤 더했던 수를 빼요.","why":"24 + 5 − 8 = 21","opts":null},{"p":"44 − □ = 17 + 8","a":"19","h":"오른쪽을 먼저 계산해요. 처음 수와 남은 수의 차이를 구해요.","why":"44 − 25 = 19","opts":null},{"p":"34 + 8와 48 − 9의 차이는?","a":"3","h":"두 식을 각각 계산한 뒤 큰 수에서 작은 수를 빼요.","why":"42 − 39 = 3","opts":null},{"p":"□ − 9 = 21 + 7","a":"37","h":"오른쪽 덧셈을 먼저 계산하고, 뺀 수를 다시 더해요.","why":"28 + 9 = 37","opts":null},{"p":"32 + 9 = 35 + □","a":"6","h":"왼쪽을 먼저 계산해 두 식의 값이 같게 만들어요.","why":"41 − 35 = 6","opts":null},{"p":"26 + □ + 8 = 41","a":"7","h":"전체에서 이미 알고 있는 두 수를 빼요.","why":"41 − 26 − 8 = 7","opts":null},{"p":"□ + 7 − 9 = 33","a":"35","h":"마지막 계산부터 반대로 해요. 뺀 수를 더한 뒤 더했던 수를 빼요.","why":"33 + 9 − 7 = 35","opts":null},{"p":"37 + 6와 49 − 7의 차이는?","a":"1","h":"두 식을 각각 계산한 뒤 큰 수에서 작은 수를 빼요.","why":"43 − 42 = 1","opts":null},{"p":"47 − □ = 18 + 9","a":"20","h":"오른쪽을 먼저 계산해요. 처음 수와 남은 수의 차이를 구해요.","why":"47 − 27 = 20","opts":null},{"p":"33 + 8 = 29 + □","a":"12","h":"왼쪽을 먼저 계산해 두 식의 값이 같게 만들어요.","why":"41 − 29 = 12","opts":null},{"p":"30보다 크고 40보다 작은 수 중 낱개에 2를 더하면 10이 되는 수는?","a":"38","h":"낱개와 2를 모아 10이 되는 수를 찾아요.","why":"30 + 8 = 38","opts":null},{"p":"여우가 생각한 수는 45보다 7만큼 작아요. 그 수를 4만큼 크게 하면?","a":"42","h":"먼저 여우가 생각한 수를 구해요.","why":"45 − 7 + 4 = 42","opts":null},{"p":"14 → 21 → 28 → □ → 42","a":"35","h":"앞의 수에 같은 수를 더해요.","why":"28 + 7 = 35","opts":null},{"p":"친구 셋이 각각 13개, 15개, 18개의 도토리를 가지고 있어요. 가장 많이 가진 친구가 가장 적게 가진 친구에게 2개를 주면, 가장 많이 가진 친구의 도토리는 몇 개일까요?","a":"16","h":"옮긴 뒤 세 친구의 수를 모두 비교해요.","why":"15개, 15개, 16개가 되어 가장 많은 수는 16이에요.","opts":null},{"p":"큰 수 43과 작은 수의 차이는 9예요. 작은 수에 8을 더하면 얼마일까요?","a":"42","h":"43에서 9를 빼 작은 수부터 구해요.","why":"43 − 9 + 8 = 42","opts":null}]},{"title":"최고 난이도 종합","qs":[{"p":"28 + 8 + 9 = □","a":"45","h":"먼저 28와 8를 더하고 남은 수를 더해요.","why":"36 + 9 = 45","opts":null},{"p":"49 − 8 − 7 = □","a":"34","h":"먼저 49에서 8를 빼요. 그다음 7를 빼요.","why":"41 − 7 = 34","opts":null},{"p":"□ − 8 = 23 + 9","a":"40","h":"오른쪽 덧셈을 먼저 계산하고, 뺀 수를 다시 더해요.","why":"32 + 8 = 40","opts":null},{"p":"□ + 9 − 7 = 38","a":"36","h":"마지막 계산부터 반대로 해요. 뺀 수를 더한 뒤 더했던 수를 빼요.","why":"38 + 7 − 9 = 36","opts":null},{"p":"34 + 9 = 36 + □","a":"7","h":"왼쪽을 먼저 계산해 두 식의 값이 같게 만들어요.","why":"43 − 36 = 7","opts":null},{"p":"27 + □ + 9 = 44","a":"8","h":"전체에서 이미 알고 있는 두 수를 빼요.","why":"44 − 27 − 9 = 8","opts":null},{"p":"38 + 7와 50 − 8의 차이는?","a":"3","h":"두 식을 각각 계산한 뒤 큰 수에서 작은 수를 빼요.","why":"45 − 42 = 3","opts":null},{"p":"50 − □ = 19 + 8","a":"23","h":"오른쪽을 먼저 계산해요. 처음 수와 남은 수의 차이를 구해요.","why":"50 − 27 = 23","opts":null},{"p":"47 − 9 + 6 = □","a":"44","h":"먼저 47에서 9를 빼요.","why":"38 + 6 = 44","opts":null},{"p":"39 + 8 − 9 = □","a":"38","h":"왼쪽부터 계산해요. 먼저 39와 8를 모아요.","why":"47 − 9 = 38","opts":null},{"p":"어떤 수에 9를 더하고 7을 뺐더니 37이 되었어요. 처음 수는?","a":"35","h":"마지막 계산부터 반대로 해 봐요.","why":"37 + 7 − 9 = 35","opts":null},{"p":"여우는 도토리 26개, 토끼는 14개를 가지고 있어요. 여우가 토끼에게 몇 개를 주면 같아질까요?","a":"6","h":"두 친구의 수가 같아지려면 차이를 반씩 나누어요.","why":"26 − 6 = 20, 14 + 6 = 20","opts":null},{"p":"10개씩 묶음 4개와 낱개 8개 중 9개를 나누어 주고 6개를 더 주웠어요. 지금 몇 개?","a":"45","h":"전체 수 48부터 차례로 계산해요.","why":"48 − 9 + 6 = 45","opts":null},{"p":"8 → 16 → 24 → □ → 40","a":"32","h":"앞의 수에 8씩 더해 봐요.","why":"24 + 8 = 32","opts":null},{"p":"40보다 크고 50보다 작아요. 두 자리 숫자의 합이 12예요. 이 수에서 9를 빼면 얼마일까요?","a":"39","h":"십의 자리 4와 합이 12인 낱개를 찾아요.","why":"48 − 9 = 39","opts":null}]}];
const courseKey='forest-math-course-v2';
let course={rounds:{},sound:true},courseSaveFailed=false,courseAudio=null,courseInput='',courseReview=false;
try{const v=JSON.parse(localStorage.getItem(courseKey));if(v&&v.rounds&&typeof v.rounds==='object')course=v}catch{}
function saveCourse(){try{localStorage.setItem(courseKey,JSON.stringify(course));courseSaveFailed=false}catch{courseSaveFailed=true;document.getElementById('storage-note').textContent='진도를 저장할 수 없어요. 지금 풀기는 계속할 수 있어요.'}}
function courseChime(){if(course.sound===false)return;try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;courseAudio ||= new A();const c=courseAudio;const play=()=>{if(course.sound===false)return;[523.25,659.25,783.99].forEach((f,i)=>{const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+i*.085;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.075,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.23);o.connect(g);g.connect(c.destination);o.onended=()=>{o.disconnect();g.disconnect()};o.start(t);o.stop(t+.24)})};if(c.state==='running')play();else c.resume().then(play).catch(()=>{})}catch{}}
function courseCount(){return courseRounds.filter((_,i)=>course.rounds[i]?.done).length}
function courseTile(){return '<section class="math-panel"><span class="tag">매일 15문제</span><h2>연산과 사고력 10회 도전</h2><p>연산 10문제 + 심화 5문제 · '+courseCount()+' / 10회 완료</p><div class="math-actions"><a class="btn primary" href="#course">10회 학습 코스 열기</a></div></section>'}
function courseMenu(){mathRoot.innerHTML='<div class="math-top"><a href="#home">← 수학 놀이터</a><button class="btn" data-course="sound">정답 효과음 '+(course.sound===false?'OFF':'ON')+'</button></div><section class="math-panel"><span class="tag">초등 1학년</span><h1>연산과 사고력 10회 도전</h1><p>매회 연산 10문제와 사고력 5문제 · '+courseCount()+' / 10회 완료</p><div class="math-actions">'+courseRounds.map((r,i)=>{const s=course.rounds[i];return '<a class="btn" style="flex:1 1 210px;min-height:68px;text-align:left" href="#course-'+(i+1)+'">'+(i+1)+'회 · '+r.title+'<br>'+(s?.done?'완료 · 첫 정답 '+s.first+'/15':s?'이어 하기 · '+(s.i+1)+'/15':'15문제')+'</a>'}).join('')+'</div></section>'}
function courseState(i){return course.rounds[i] ||= {i:0,first:0,wrong:[],tried:false,correct:false,done:false}}
function courseRender(i){
const r=courseRounds[i],s=courseState(i);if(s.done){mathRoot.innerHTML='<div class="math-top"><a href="#course">← 회차 고르기</a></div><section class="math-panel"><span class="tag">15문제 완료</span><h1>'+ (i+1)+'회 도전 성공!</h1><p>첫 시도 정답 '+s.first+' / 15 · 다시 연습할 문제 '+s.wrong.length+'개</p>'+ (s.wrong.length?'<h2 style="margin-top:18px">오답노트</h2>'+s.wrong.map(n=>'<p>'+r.qs[n].p+'<br>정답: '+r.qs[n].a+' · '+r.qs[n].why+'</p>').join(''):'<p>모든 문제를 첫 시도에 맞혔어요!</p>')+'<div class="math-actions"><button class="btn" data-course="retry">이 회차 다시 풀기</button><a class="btn primary" href="'+(i<9?'#course-'+(i+2):'#course')+'">'+(i<9?'다음 회차':'회차 고르기')+'</a></div></section>';return}
const q=r.qs[s.i];const choices=q.opts?q.opts.map((x,n)=>'<button class="btn" data-course-choice="'+n+'" '+(s.correct?'disabled':'')+'>'+x+'</button>').join(''):'<div style="font-size:2rem;text-align:center;border:1px solid #d3ddcd;border-radius:14px;padding:10px;min-height:65px;font-weight:750" id="course-number" aria-label="입력한 답">'+(s.correct?q.a:courseInput||'□')+'</div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px">'+[1,2,3,4,5,6,7,8,9,'지우기',0,'확인'].map(k=>'<button class="btn" style="font-size:1.4rem;min-height:54px" data-course-key="'+k+'" '+(s.correct?'disabled':'')+'>'+k+'</button>').join('')+'</div>';
mathRoot.innerHTML='<div class="math-top"><span>'+(i+1)+'회 · '+(s.i+1)+' / 15문제</span><a href="#course">쉬었다 하기</a></div><section class="math-panel"><span class="tag">'+(s.i<6?'연산 드릴':s.i<10?'응용 연산':'사고력 심화')+'</span><h1 style="margin:12px 0 18px;'+(s.i<10?'font-size:clamp(2.1rem,6vw,3.4rem);text-align:center':'')+'">'+q.p+'</h1><div class="'+(q.opts?'math-answers':'')+'">'+choices+'</div><p class="math-feedback" role="status" style="min-height:3em;margin-top:14px">'+(s.correct?'🎉 맞았어요! '+q.why:s.tried?'다시 생각해 봐요. 아직 늦지 않았어요!':'천천히 생각하고 답을 입력해요.')+'</p>'+(s.correct?'<button class="btn primary" data-course="next">'+(s.i===14?'도전 마치기':'다음 문제')+'</button>':'<div class="math-actions"><button class="btn" data-course="hint" aria-expanded="'+!!s.hint+'">'+(s.hint?'힌트 숨기기':'💡 힌트 보기')+'</button></div>'+(s.hint?'<p role="status" style="padding:12px;border-radius:12px;background:#fff0d6;color:#79552e;line-height:1.6">💡 '+q.h+'</p>':''))+'</section>';
}
function routeCourse(){const hash=location.hash;if(hash==='#course'){courseMenu();return true}const m=hash.match(/^#course-(10|[1-9])$/);if(!m)return false;courseInput='';courseRender(+m[1]-1);return true}
function submitCourse(i,value){const s=courseState(i),q=courseRounds[i].qs[s.i];if(s.done||s.correct||!value)return;if((q.opts?value===q.a:Number(value)===Number(q.a))){if(!s.tried)s.first++;s.correct=true;courseChime()}else{s.tried=true;s.hint=true;if(!s.wrong.includes(s.i))s.wrong.push(s.i);courseInput=''}saveCourse();courseRender(i)}
mathRoot.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.course==='sound'){course.sound=course.sound===false;saveCourse();courseMenu();return}const m=location.hash.match(/^#course-(10|[1-9])$/);if(!m)return;const i=+m[1]-1,s=courseState(i);if(b.dataset.course==='retry'&&s.done){course.rounds[i]={i:0,first:0,wrong:[],tried:false,correct:false,done:false};courseInput='';saveCourse();courseRender(i);return}if(s.done)return;if(b.dataset.course==='next'&&s.correct){if(s.i===14)s.done=true;else{s.i++;s.tried=false;s.correct=false;s.hint=false}courseInput='';saveCourse();courseRender(i);return}if(s.correct)return;if(b.dataset.course==='hint'){s.hint=!s.hint;saveCourse();courseRender(i);return}if(b.hasAttribute('data-course-choice')){submitCourse(i,courseRounds[i].qs[s.i].opts[+b.dataset.courseChoice]);return}if(b.hasAttribute('data-course-key')){const k=b.dataset.courseKey;if(k==='확인'){submitCourse(i,courseInput);return}if(k==='지우기')courseInput=courseInput.slice(0,-1);else if(courseInput.length<2)courseInput+=k;const el=document.getElementById('course-number');if(el)el.textContent=courseInput||'□'}});

window.addEventListener('hashchange',route);
window.addEventListener('pageshow',e=>{if(e.persisted)route()});
route();
