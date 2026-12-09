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
const courseRounds=[{"title":"9까지의 덧셈과 뺄셈","qs":[{"p":"1 + 2 = □","a":"3","h":"1에서 2만큼 더 세어 봐요.","why":"1 + 2 = 3","opts":null},{"p":"5 − 1 = □","a":"4","h":"5에서 1만큼 거꾸로 세어 봐요.","why":"5 − 1 = 4","opts":null},{"p":"2 + 3 = □","a":"5","h":"2에서 3만큼 더 세어 봐요.","why":"2 + 3 = 5","opts":null},{"p":"6 − 2 = □","a":"4","h":"6에서 2만큼 거꾸로 세어 봐요.","why":"6 − 2 = 4","opts":null},{"p":"3 + 4 = □","a":"7","h":"3에서 4만큼 더 세어 봐요.","why":"3 + 4 = 7","opts":null},{"p":"7 − 3 = □","a":"4","h":"7에서 3만큼 거꾸로 세어 봐요.","why":"7 − 3 = 4","opts":null},{"p":"4 + 2 = □","a":"6","h":"4에서 2만큼 더 세어 봐요.","why":"4 + 2 = 6","opts":null},{"p":"8 − 4 = □","a":"4","h":"8에서 4만큼 거꾸로 세어 봐요.","why":"8 − 4 = 4","opts":null},{"p":"5 + 3 = □","a":"8","h":"5에서 3만큼 더 세어 봐요.","why":"5 + 3 = 8","opts":null},{"p":"9 − 1 = □","a":"8","h":"9에서 1만큼 거꾸로 세어 봐요.","why":"9 − 1 = 8","opts":null},{"p":"빨간 끈은 파란 끈보다 길고, 파란 끈은 노란 끈보다 길어요. 가장 긴 끈은?","a":"빨간 끈","h":"두 문장을 이어 생각해요.","why":"빨간 끈이 파란 끈보다, 파란 끈이 노란 끈보다 길어요.","opts":["빨간 끈","파란 끈","노란 끈"]},{"p":"연필이 지우개보다 길고 자보다 짧아요. 가장 짧은 것은?","a":"지우개","h":"연필보다 짧은 것을 찾아요.","why":"자는 연필보다 길고 연필은 지우개보다 길어요.","opts":["자","연필","지우개"]},{"p":"도토리가 4개 있어요. 3개 더 주우면 모두 몇 개일까요?","a":"7","h":"4에서 3만큼 더 세어요.","why":"4 + 3 = 7","opts":null},{"p":"토끼가 당근 8개 중 3개를 먹었어요. 몇 개 남았을까요?","a":"5","h":"8에서 3개를 빼요.","why":"8 − 3 = 5","opts":null},{"p":"여우는 3개, 토끼는 6개를 모았어요. 모두 몇 개일까요?","a":"9","h":"두 수를 모아요.","why":"3 + 6 = 9","opts":null}]},{"title":"10 만들기","qs":[{"p":"1 + □ = 10","a":"9","h":"10에서 1를 빼 보세요.","why":"10 − 1 = 9","opts":null},{"p":"□ + 2 = 10","a":"8","h":"10에서 2를 빼 보세요.","why":"10 − 2 = 8","opts":null},{"p":"3 + □ = 10","a":"7","h":"10에서 3를 빼 보세요.","why":"10 − 3 = 7","opts":null},{"p":"□ + 4 = 10","a":"6","h":"10에서 4를 빼 보세요.","why":"10 − 4 = 6","opts":null},{"p":"5 + □ = 10","a":"5","h":"10에서 5를 빼 보세요.","why":"10 − 5 = 5","opts":null},{"p":"□ + 6 = 10","a":"4","h":"10에서 6를 빼 보세요.","why":"10 − 6 = 4","opts":null},{"p":"7 + □ = 10","a":"3","h":"10에서 7를 빼 보세요.","why":"10 − 7 = 3","opts":null},{"p":"□ + 8 = 10","a":"2","h":"10에서 8를 빼 보세요.","why":"10 − 8 = 2","opts":null},{"p":"9 + □ = 10","a":"1","h":"10에서 9를 빼 보세요.","why":"10 − 9 = 1","opts":null},{"p":"10 − 0 = □","a":"10","h":"10에서 0만큼 거꾸로 세어 봐요.","why":"10 − 0 = 10","opts":null},{"p":"도토리 10개를 두 바구니에 나눠요. 한쪽에 4개라면 다른 쪽은?","a":"6","h":"10에서 4를 빼요.","why":"4와 6을 모으면 10이에요.","opts":null},{"p":"6개가 있는 열 칸 바구니를 채우려면 몇 개가 더 필요할까요?","a":"4","h":"빈칸을 생각해요.","why":"6 + 4 = 10","opts":null},{"p":"두 수를 모아 10이 되는 짝은?","a":"3과 7","h":"각 짝을 모아 보세요.","why":"3 + 7 = 10","opts":["3과 6","3과 7","4와 7"]},{"p":"도토리 10개에서 2개를 꺼냈어요. 몇 개 남았나요?","a":"8","h":"10을 2와 다른 수로 가르세요.","why":"10 − 2 = 8","opts":null},{"p":"5개씩 두 접시에 담으면 모두 몇 개일까요?","a":"10","h":"5와 5를 모아요.","why":"5 + 5 = 10","opts":null}]},{"title":"10까지 혼합 연산","qs":[{"p":"2 + 5 = □","a":"7","h":"2에서 5만큼 더 세어 봐요.","why":"2 + 5 = 7","opts":null},{"p":"10 − 2 = □","a":"8","h":"10에서 2만큼 거꾸로 세어 봐요.","why":"10 − 2 = 8","opts":null},{"p":"3 + 4 = □","a":"7","h":"3에서 4만큼 더 세어 봐요.","why":"3 + 4 = 7","opts":null},{"p":"9 − 3 = □","a":"6","h":"9에서 3만큼 거꾸로 세어 봐요.","why":"9 − 3 = 6","opts":null},{"p":"4 + 3 = □","a":"7","h":"4에서 3만큼 더 세어 봐요.","why":"4 + 3 = 7","opts":null},{"p":"8 − 4 = □","a":"4","h":"8에서 4만큼 거꾸로 세어 봐요.","why":"8 − 4 = 4","opts":null},{"p":"5 + 2 = □","a":"7","h":"5에서 2만큼 더 세어 봐요.","why":"5 + 2 = 7","opts":null},{"p":"10 − 5 = □","a":"5","h":"10에서 5만큼 거꾸로 세어 봐요.","why":"10 − 5 = 5","opts":null},{"p":"6 + 1 = □","a":"7","h":"6에서 1만큼 더 세어 봐요.","why":"6 + 1 = 7","opts":null},{"p":"9 − 6 = □","a":"3","h":"9에서 6만큼 거꾸로 세어 봐요.","why":"9 − 6 = 3","opts":null},{"p":"곰 인형은 토끼 인형보다 무겁고, 여우 인형은 토끼 인형보다 가벼워요. 가장 무거운 것은?","a":"곰 인형","h":"토끼를 가운데에 놓고 생각해요.","why":"곰, 토끼, 여우 순으로 무거워요.","opts":["곰 인형","토끼 인형","여우 인형"]},{"p":"양팔저울에 사과와 배를 올렸더니 배 쪽이 아래로 내려갔어요. 더 무거운 것은?","a":"배","h":"저울에서 아래로 내려간 쪽을 봐요.","why":"배 쪽이 내려갔으므로 배가 더 무거워요.","opts":["사과","배","같아요"]},{"p":"사과 9개에서 4개를 나눠 주고 2개를 더 받았어요. 지금 몇 개?","a":"7","h":"먼저 4개를 빼고 2개를 더해요.","why":"9 − 4 = 5, 5 + 2 = 7","opts":null},{"p":"도토리 7개가 있어요. 10개를 만들고 싶다면 몇 개가 더 필요해요?","a":"3","h":"7과 짝이 되는 수를 찾아요.","why":"7 + 3 = 10","opts":null},{"p":"연필 6자루 중 2자루는 빨강, 나머지는 파랑이에요. 파랑은 몇 자루?","a":"4","h":"전체에서 빨강을 빼요.","why":"6 − 2 = 4","opts":null}]},{"title":"10을 넘는 덧셈","qs":[{"p":"6 + 5 = □","a":"11","h":"6에서 5만큼 더 세어 봐요.","why":"6 + 5 = 11","opts":null},{"p":"7 + 5 = □","a":"12","h":"7에서 5만큼 더 세어 봐요.","why":"7 + 5 = 12","opts":null},{"p":"8 + 5 = □","a":"13","h":"8에서 5만큼 더 세어 봐요.","why":"8 + 5 = 13","opts":null},{"p":"9 + 5 = □","a":"14","h":"9에서 5만큼 더 세어 봐요.","why":"9 + 5 = 14","opts":null},{"p":"6 + 6 = □","a":"12","h":"6에서 6만큼 더 세어 봐요.","why":"6 + 6 = 12","opts":null},{"p":"7 + 6 = □","a":"13","h":"7에서 6만큼 더 세어 봐요.","why":"7 + 6 = 13","opts":null},{"p":"8 + 6 = □","a":"14","h":"8에서 6만큼 더 세어 봐요.","why":"8 + 6 = 14","opts":null},{"p":"9 + 6 = □","a":"15","h":"9에서 6만큼 더 세어 봐요.","why":"9 + 6 = 15","opts":null},{"p":"6 + 7 = □","a":"13","h":"6에서 7만큼 더 세어 봐요.","why":"6 + 7 = 13","opts":null},{"p":"7 + 7 = □","a":"14","h":"7에서 7만큼 더 세어 봐요.","why":"7 + 7 = 14","opts":null},{"p":"도토리 8개와 5개를 모으면 몇 개일까요?","a":"13","h":"8에 2를 더해 10을 만들고 남은 3을 더해요.","why":"8 + 2 + 3 = 13","opts":null},{"p":"토끼가 9개, 여우가 7개를 모았어요. 모두 몇 개?","a":"16","h":"9에 1을 더해 10을 만들어요.","why":"9 + 1 + 6 = 16","opts":null},{"p":"7과 6을 모으려면 7에 먼저 몇 개를 더해서 10을 만들까요?","a":"3","h":"10에서 7을 빼요.","why":"7 + 3 = 10","opts":null},{"p":"9와 8을 모은 수에서 1을 빼면?","a":"16","h":"먼저 9와 8을 모아요.","why":"9 + 8 = 17, 17 − 1 = 16","opts":null},{"p":"도토리 6개, 솔방울 8개를 한 상자에 담아요. 모두 몇 개?","a":"14","h":"6과 8을 모아요.","why":"6 + 8 = 14","opts":null}]},{"title":"19까지 뺄셈","qs":[{"p":"11 − 2 = □","a":"9","h":"11에서 2만큼 거꾸로 세어 봐요.","why":"11 − 2 = 9","opts":null},{"p":"12 − 2 = □","a":"10","h":"12에서 2만큼 거꾸로 세어 봐요.","why":"12 − 2 = 10","opts":null},{"p":"13 − 3 = □","a":"10","h":"13에서 3만큼 거꾸로 세어 봐요.","why":"13 − 3 = 10","opts":null},{"p":"14 − 3 = □","a":"11","h":"14에서 3만큼 거꾸로 세어 봐요.","why":"14 − 3 = 11","opts":null},{"p":"15 − 4 = □","a":"11","h":"15에서 4만큼 거꾸로 세어 봐요.","why":"15 − 4 = 11","opts":null},{"p":"16 − 4 = □","a":"12","h":"16에서 4만큼 거꾸로 세어 봐요.","why":"16 − 4 = 12","opts":null},{"p":"17 − 5 = □","a":"12","h":"17에서 5만큼 거꾸로 세어 봐요.","why":"17 − 5 = 12","opts":null},{"p":"18 − 5 = □","a":"13","h":"18에서 5만큼 거꾸로 세어 봐요.","why":"18 − 5 = 13","opts":null},{"p":"19 − 6 = □","a":"13","h":"19에서 6만큼 거꾸로 세어 봐요.","why":"19 − 6 = 13","opts":null},{"p":"11 − 6 = □","a":"5","h":"11에서 6만큼 거꾸로 세어 봐요.","why":"11 − 6 = 5","opts":null},{"p":"14개를 두 바구니에 나눠 한쪽에 8개를 넣었어요. 다른 쪽은?","a":"6","h":"14에서 8을 빼요.","why":"14 − 8 = 6","opts":null},{"p":"17개를 9개와 몇 개로 가를 수 있을까요?","a":"8","h":"17에서 9를 빼요.","why":"9 + 8 = 17","opts":null},{"p":"15개 중 6개를 주고 2개를 돌려받았어요. 지금 몇 개?","a":"11","h":"먼저 6을 빼고 2를 더해요.","why":"15 − 6 = 9, 9 + 2 = 11","opts":null},{"p":"열두 개에서 몇 개를 빼면 7개가 될까요?","a":"5","h":"12에서 7을 빼요.","why":"12 − 7 = 5","opts":null},{"p":"18개 중 10개를 묶으면 낱개는 몇 개?","a":"8","h":"18에서 10을 빼요.","why":"18 − 10 = 8","opts":null}]},{"title":"빈칸 연산","qs":[{"p":"□ − 2 = 2","a":"4","h":"남은 수와 뺀 수를 모아 봐요.","why":"2 + 2 = 4","opts":null},{"p":"□ + 4 = 6","a":"2","h":"6에서 4를 빼 보세요.","why":"6 − 4 = 2","opts":null},{"p":"5 + □ = 8","a":"3","h":"8에서 5를 빼 보세요.","why":"8 − 5 = 3","opts":null},{"p":"□ − 5 = 5","a":"10","h":"남은 수와 뺀 수를 모아 봐요.","why":"5 + 5 = 10","opts":null},{"p":"7 + □ = 11","a":"4","h":"11에서 7를 빼 보세요.","why":"11 − 7 = 4","opts":null},{"p":"□ + 8 = 12","a":"4","h":"12에서 8를 빼 보세요.","why":"12 − 8 = 4","opts":null},{"p":"□ − 3 = 8","a":"11","h":"남은 수와 뺀 수를 모아 봐요.","why":"8 + 3 = 11","opts":null},{"p":"□ + 4 = 9","a":"5","h":"9에서 4를 빼 보세요.","why":"9 − 4 = 5","opts":null},{"p":"5 + □ = 11","a":"6","h":"11에서 5를 빼 보세요.","why":"11 − 5 = 6","opts":null},{"p":"□ − 6 = 11","a":"17","h":"남은 수와 뺀 수를 모아 봐요.","why":"11 + 6 = 17","opts":null},{"p":"초록 돗자리는 노란 돗자리보다 넓고, 파란 돗자리는 초록 돗자리보다 넓어요. 가장 넓은 것은?","a":"파란 돗자리","h":"초록보다 더 넓은 것을 찾아요.","why":"파란 돗자리가 가장 넓어요.","opts":["초록 돗자리","노란 돗자리","파란 돗자리"]},{"p":"같은 크기의 종이 A는 그대로 두고 B는 반을 잘라 한쪽만 남겼어요. 더 넓은 것은?","a":"A","h":"B의 넓이가 줄었어요.","why":"A는 원래 넓이 그대로예요.","opts":["A","B","같아요"]},{"p":"어떤 수에 5를 더하니 13이에요. 어떤 수는?","a":"8","h":"13에서 5를 빼요.","why":"13 − 5 = 8","opts":null},{"p":"어떤 수에서 4를 빼니 9예요. 어떤 수는?","a":"13","h":"9와 4를 모아요.","why":"9 + 4 = 13","opts":null},{"p":"도토리 16개를 7개와 몇 개로 가를까요?","a":"9","h":"16에서 7을 빼요.","why":"16 − 7 = 9","opts":null}]},{"title":"10개씩 묶기","qs":[{"p":"10 + 0 = □","a":"10","h":"10에서 0만큼 더 세어 봐요.","why":"10 + 0 = 10","opts":null},{"p":"11 − 10 = □","a":"1","h":"11에서 10만큼 거꾸로 세어 봐요.","why":"11 − 10 = 1","opts":null},{"p":"10 + 2 = □","a":"12","h":"10에서 2만큼 더 세어 봐요.","why":"10 + 2 = 12","opts":null},{"p":"13 − 10 = □","a":"3","h":"13에서 10만큼 거꾸로 세어 봐요.","why":"13 − 10 = 3","opts":null},{"p":"10 + 4 = □","a":"14","h":"10에서 4만큼 더 세어 봐요.","why":"10 + 4 = 14","opts":null},{"p":"15 − 10 = □","a":"5","h":"15에서 10만큼 거꾸로 세어 봐요.","why":"15 − 10 = 5","opts":null},{"p":"10 + 6 = □","a":"16","h":"10에서 6만큼 더 세어 봐요.","why":"10 + 6 = 16","opts":null},{"p":"17 − 10 = □","a":"7","h":"17에서 10만큼 거꾸로 세어 봐요.","why":"17 − 10 = 7","opts":null},{"p":"10 + 8 = □","a":"18","h":"10에서 8만큼 더 세어 봐요.","why":"10 + 8 = 18","opts":null},{"p":"19 − 10 = □","a":"9","h":"19에서 10만큼 거꾸로 세어 봐요.","why":"19 − 10 = 9","opts":null},{"p":"10개씩 묶음 3개와 낱개 6개는 모두 몇 개?","a":"36","h":"묶음 3개는 30개예요.","why":"30과 6을 모으면 36이에요.","opts":null},{"p":"낱개 14개를 10개씩 묶으면 낱개가 몇 개 남을까요?","a":"4","h":"14에서 10을 빼요.","why":"14 − 10 = 4","opts":null},{"p":"42개는 10개씩 묶음 몇 개와 낱개 2개인가요?","a":"4","h":"42에서 낱개 2개를 생각해요.","why":"40은 10개씩 묶음 4개예요.","opts":null},{"p":"묶음 2개와 낱개 12개를 다시 묶으면 묶음은 모두 몇 개?","a":"3","h":"낱개 12개에서 묶음 하나를 만들어요.","why":"2묶음 + 1묶음 = 3묶음","opts":null},{"p":"묶음 4개와 낱개 9개에 낱개 하나를 더하면 모두 몇 개?","a":"50","h":"낱개 9개와 1개가 10개예요.","why":"49보다 1만큼 더 큰 수는 50이에요.","opts":null}]},{"title":"몇십과 낱개","qs":[{"p":"10 + 0 = □","a":"10","h":"10에서 0만큼 더 세어 봐요.","why":"10 + 0 = 10","opts":null},{"p":"11 − 1 = □","a":"10","h":"11에서 1만큼 거꾸로 세어 봐요.","why":"11 − 1 = 10","opts":null},{"p":"10 + 2 = □","a":"12","h":"10에서 2만큼 더 세어 봐요.","why":"10 + 2 = 12","opts":null},{"p":"23 − 3 = □","a":"20","h":"23에서 3만큼 거꾸로 세어 봐요.","why":"23 − 3 = 20","opts":null},{"p":"20 + 4 = □","a":"24","h":"20에서 4만큼 더 세어 봐요.","why":"20 + 4 = 24","opts":null},{"p":"25 − 5 = □","a":"20","h":"25에서 5만큼 거꾸로 세어 봐요.","why":"25 − 5 = 20","opts":null},{"p":"30 + 6 = □","a":"36","h":"30에서 6만큼 더 세어 봐요.","why":"30 + 6 = 36","opts":null},{"p":"37 − 7 = □","a":"30","h":"37에서 7만큼 거꾸로 세어 봐요.","why":"37 − 7 = 30","opts":null},{"p":"30 + 8 = □","a":"38","h":"30에서 8만큼 더 세어 봐요.","why":"30 + 8 = 38","opts":null},{"p":"49 − 9 = □","a":"40","h":"49에서 9만큼 거꾸로 세어 봐요.","why":"49 − 9 = 40","opts":null},{"p":"작은 컵으로 큰 통을 가득 채우려면 6번, 다른 통은 4번 부어야 해요. 더 많이 담을 수 있는 통은?","a":"6번 붓는 통","h":"같은 컵으로 더 많이 부은 쪽을 생각해요.","why":"6번 붓는 통이 더 많이 담을 수 있어요.","opts":["6번 붓는 통","4번 붓는 통","같아요"]},{"p":"빨간 통은 파란 통보다 많이 담을 수 있고, 노란 통은 파란 통보다 적게 담을 수 있어요. 가장 적게 담을 수 있는 통은?","a":"노란 통","h":"파란 통보다 적게 담는 통을 찾아요.","why":"노란 통이 가장 적게 담을 수 있어요.","opts":["빨간 통","파란 통","노란 통"]},{"p":"도토리 30개와 낱개 8개를 모아요. 몇 개?","a":"38","h":"30과 8을 합쳐요.","why":"30 + 8 = 38","opts":null},{"p":"45개 중 낱개 5개를 빼면 몇 개?","a":"40","h":"45에서 낱개를 없애요.","why":"45 − 5 = 40","opts":null},{"p":"20개에 10개짜리 묶음 하나를 더하면?","a":"30","h":"묶음이 하나 더 늘어요.","why":"20 + 10 = 30","opts":null}]},{"title":"50까지 수 탐정","qs":[{"p":"10 + 1 = □","a":"11","h":"10에서 1만큼 더 세어 봐요.","why":"10 + 1 = 11","opts":null},{"p":"11 − 10 = □","a":"1","h":"11에서 10만큼 거꾸로 세어 봐요.","why":"11 − 10 = 1","opts":null},{"p":"10 + 3 = □","a":"13","h":"10에서 3만큼 더 세어 봐요.","why":"10 + 3 = 13","opts":null},{"p":"23 − 10 = □","a":"13","h":"23에서 10만큼 거꾸로 세어 봐요.","why":"23 − 10 = 13","opts":null},{"p":"20 + 5 = □","a":"25","h":"20에서 5만큼 더 세어 봐요.","why":"20 + 5 = 25","opts":null},{"p":"25 − 10 = □","a":"15","h":"25에서 10만큼 거꾸로 세어 봐요.","why":"25 − 10 = 15","opts":null},{"p":"30 + 7 = □","a":"37","h":"30에서 7만큼 더 세어 봐요.","why":"30 + 7 = 37","opts":null},{"p":"37 − 10 = □","a":"27","h":"37에서 10만큼 거꾸로 세어 봐요.","why":"37 − 10 = 27","opts":null},{"p":"30 + 9 = □","a":"39","h":"30에서 9만큼 더 세어 봐요.","why":"30 + 9 = 39","opts":null},{"p":"49 − 10 = □","a":"39","h":"49에서 10만큼 거꾸로 세어 봐요.","why":"49 − 10 = 39","opts":null},{"p":"38, 39, □, 41 순서에서 빈칸은?","a":"40","h":"39 다음 수를 찾아요.","why":"39보다 1만큼 더 큰 수는 40이에요.","opts":null},{"p":"30보다 크고 40보다 작으며 낱개가 7인 수는?","a":"37","h":"10개씩 묶음 3개와 낱개 7개예요.","why":"30과 7을 모으면 37이에요.","opts":null},{"p":"여우는 3묶음과 낱개 2개, 토끼는 2묶음과 낱개 9개예요. 더 많이 모은 친구는?","a":"여우","h":"32와 29를 비교해요.","why":"32가 29보다 커요.","opts":["여우","토끼","같아요"]},{"p":"49보다 1만큼 작은 수는?","a":"48","h":"49에서 한 걸음 뒤로 가요.","why":"49 − 1 = 48","opts":null},{"p":"십의 묶음이 2개이고 낱개가 9개인 수 다음 수는?","a":"30","h":"29 다음 수를 찾아요.","why":"29 + 1 = 30","opts":null}]},{"title":"종합 도전","qs":[{"p":"6 + □ = 11","a":"5","h":"11에서 6를 빼 보세요.","why":"11 − 6 = 5","opts":null},{"p":"11 − 2 = □","a":"9","h":"11에서 2만큼 거꾸로 세어 봐요.","why":"11 − 2 = 9","opts":null},{"p":"10 + 2 = □","a":"12","h":"10에서 2만큼 더 세어 봐요.","why":"10 + 2 = 12","opts":null},{"p":"□ + 9 = 14","a":"5","h":"14에서 9를 빼 보세요.","why":"14 − 9 = 5","opts":null},{"p":"14 − 5 = □","a":"9","h":"14에서 5만큼 거꾸로 세어 봐요.","why":"14 − 5 = 9","opts":null},{"p":"20 + 5 = □","a":"25","h":"20에서 5만큼 더 세어 봐요.","why":"20 + 5 = 25","opts":null},{"p":"8 + □ = 13","a":"5","h":"13에서 8를 빼 보세요.","why":"13 − 8 = 5","opts":null},{"p":"17 − 1 = □","a":"16","h":"17에서 1만큼 거꾸로 세어 봐요.","why":"17 − 1 = 16","opts":null},{"p":"30 + 8 = □","a":"38","h":"30에서 8만큼 더 세어 봐요.","why":"30 + 8 = 38","opts":null},{"p":"□ + 7 = 12","a":"5","h":"12에서 7를 빼 보세요.","why":"12 − 7 = 5","opts":null},{"p":"여우가 도토리 9개를 모으고 6개를 더 주웠어요. 4개를 나눠 주면 몇 개 남을까요?","a":"11","h":"먼저 9와 6을 모으고 4를 빼요.","why":"9 + 6 = 15, 15 − 4 = 11","opts":null},{"p":"10개씩 묶음 3개와 낱개 13개는 모두 몇 개?","a":"43","h":"낱개 13개에서 10개를 다시 묶어요.","why":"30 + 13 = 43","opts":null},{"p":"A는 B보다 가볍고 C는 A보다 가벼워요. 가장 무거운 것은?","a":"B","h":"A보다 무거운 것을 찾아요.","why":"B가 A보다 무겁고 A는 C보다 무거워요.","opts":["A","B","C"]},{"p":"40보다 크고 50보다 작아요. 낱개에 4를 더하면 10이에요. 어떤 수일까요?","a":"46","h":"4와 짝지어 10이 되는 수는 6이에요.","why":"40과 6을 모으면 46이에요.","opts":null},{"p":"어떤 수에서 7을 빼면 8이에요. 어떤 수는?","a":"15","h":"7과 8을 모아요.","why":"7 + 8 = 15","opts":null}]}];
const courseKey='forest-math-course-v1';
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
mathRoot.innerHTML='<div class="math-top"><span>'+(i+1)+'회 · '+(s.i+1)+' / 15문제</span><a href="#course">쉬었다 하기</a></div><section class="math-panel"><span class="tag">'+(s.i<10?'연산 드릴':'사고력 심화')+'</span><h1 style="margin:12px 0 18px;'+(s.i<10?'font-size:clamp(2.1rem,6vw,3.4rem);text-align:center':'')+'">'+q.p+'</h1><div class="'+(q.opts?'math-answers':'')+'">'+choices+'</div><p class="math-feedback" role="status" style="min-height:3em;margin-top:14px">'+(s.correct?'🎉 맞았어요! '+q.why:s.tried?'다시 생각해 봐요. '+q.h:'천천히 생각하고 답을 골라요.')+'</p>'+(s.correct?'<button class="btn primary" data-course="next">'+(s.i===14?'도전 마치기':'다음 문제')+'</button>':'')+'</section>';
}
function routeCourse(){const hash=location.hash;if(hash==='#course'){courseMenu();return true}const m=hash.match(/^#course-(10|[1-9])$/);if(!m)return false;courseInput='';courseRender(+m[1]-1);return true}
function submitCourse(i,value){const s=courseState(i),q=courseRounds[i].qs[s.i];if(s.done||s.correct||!value)return;if(value===q.a){if(!s.tried)s.first++;s.correct=true;courseChime()}else{s.tried=true;if(!s.wrong.includes(s.i))s.wrong.push(s.i);courseInput=''}saveCourse();courseRender(i)}
mathRoot.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.course==='sound'){course.sound=course.sound===false;saveCourse();courseMenu();return}const m=location.hash.match(/^#course-(10|[1-9])$/);if(!m)return;const i=+m[1]-1,s=courseState(i);if(b.dataset.course==='retry'&&s.done){course.rounds[i]={i:0,first:0,wrong:[],tried:false,correct:false,done:false};courseInput='';saveCourse();courseRender(i);return}if(s.done)return;if(b.dataset.course==='next'&&s.correct){if(s.i===14)s.done=true;else{s.i++;s.tried=false;s.correct=false}courseInput='';saveCourse();courseRender(i);return}if(s.correct)return;if(b.hasAttribute('data-course-choice')){submitCourse(i,courseRounds[i].qs[s.i].opts[+b.dataset.courseChoice]);return}if(b.hasAttribute('data-course-key')){const k=b.dataset.courseKey;if(k==='확인'){submitCourse(i,courseInput);return}if(k==='지우기')courseInput=courseInput.slice(0,-1);else if(courseInput.length<2)courseInput+=k;const el=document.getElementById('course-number');if(el)el.textContent=courseInput||'□'}});

window.addEventListener('hashchange',route);
window.addEventListener('pageshow',e=>{if(e.persisted)route()});
route();
