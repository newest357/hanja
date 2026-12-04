'use strict';
const root = document.getElementById('challenge');
const key = 'forest-math-fifty-v1';
let progress;
let volatile = false;

function loadProgress() {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (data && Number.isInteger(data.completed) && data.days) return data;
  } catch {}
  return {completed:0, days:{}, lastScore:0, active:null};
}

function save() {
  try { localStorage.setItem(key, JSON.stringify(progress)); volatile = false; }
  catch {
    volatile = true;
    document.getElementById('storage-note').textContent = '이 기기에서 진도를 저장할 수 없어요. 지금 풀기는 계속할 수 있어요.';
  }
}

function dayKey() {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
}

function shuffledOptions() {
  const a = [0,1,2];
  for (let i = a.length-1; i > 0; i--) {
    const j = Math.floor(Math.random()*(i+1));
    [a[i],a[j]] = [a[j],a[i]];
  }
  return a;
}

function newCard() {
  return {part:0, order:shuffledOptions(), wrong:[], missed:false, hint:false, answered:false};
}

function go(hash) {
  if (location.hash === '#'+hash) render();
  else location.hash = hash;
}

function intro() {
  const active = progress.active;
  root.innerHTML = '<section class="hero"><div class="hero-copy"><span class="tag">1학년 1학기 · 5단원 심화</span>'+
    '<h1>50까지의<br><strong>수 탐정</strong></h1><p>누구의 도토리가 더 많을까? 숲속 친구들이 남긴 단서를 살펴봐요.</p>'+
    '<button class="btn primary" data-do="start">'+(active?(active.index+1)+'번부터 이어 하기':'10문제 도전하기')+'</button></div></section>'+
    '<section class="math-panel"><h2>나의 탐정 기록</h2><p>마친 도전 '+progress.completed+'회 · 오늘 푼 문제 '+(progress.days[dayKey()]?.solved || 0)+'개</p></section>';
}

function puzzle(focus) {
  const session = progress.active;
  const puzzles = fiftyPuzzles(session.variant);
  const q = puzzles[session.index], card = session.card, step = q.steps[card.part];
  const finalStep = card.part === q.steps.length-1;
  const nextLabel = !finalStep ? '한 번 더 생각하기' : session.index === puzzles.length-1 ? '도전 마치기' : '다음 문제';
  const choices = card.order.map(i => {
    const done = card.answered || card.wrong.includes(i);
    const selected = card.answered && i === 0;
    return '<button class="btn detective-choice" data-option="'+i+'" aria-pressed="'+selected+'" '+(done?'disabled':'')+'>'+step.options[i]+'</button>';
  }).join('');
  const feedback = card.answered ? '맞았어요! '+step.why : (card.wrong.length?'다시 살펴봐요. ':'')+(card.hint?step.hint:'');
  root.innerHTML = '<div class="math-top"><span>5단원 심화 · '+(session.index+1)+' / '+puzzles.length+'문제</span><a href="#home">쉬었다 하기</a></div>'+
    '<section class="math-panel detective-panel"><h1 tabindex="-1">'+q.title+'</h1><dl class="detective-clues">'+
    q.clues.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('')+'</dl>'+
    '<h2 tabindex="-1" id="prompt">'+step.prompt+'</h2><div class="detective-options" role="group" aria-labelledby="prompt">'+choices+'</div>'+
    (!card.answered&&!card.hint?'<button class="btn" data-do="hint">도움말 보기</button>':'')+
    '<p class="math-feedback" role="status">'+feedback+'</p>'+
    (card.answered?'<button class="btn primary" data-do="next">'+nextLabel+'</button>':'')+'</section>';
  if (focus) root.querySelector(focus)?.focus({preventScroll:true});
}

function finish() {
  root.innerHTML = '<section class="math-panel"><span class="tag">10문제 완료</span><h1>수 탐정, 해냈어요!</h1>'+
    '<p>도움말을 보거나 다시 생각해도 괜찮아요. 이번에 첫 시도로 끝까지 맞힌 문제는 10개 중 '+progress.lastScore+'개예요.</p>'+
    '<div class="math-actions"><button class="btn primary" data-do="start">숫자를 바꿔 다시 도전</button><a href="math.html" class="btn">수학 놀이터</a></div></section>';
}

function render() {
  if (!volatile) progress = loadProgress();
  if (location.hash === '#play' && progress.active) puzzle('h1');
  else if (location.hash === '#done' && !progress.active && progress.completed) finish();
  else intro();
}

root.addEventListener('click', event => {
  const btn = event.target.closest('button');
  if (!btn || btn.disabled) return;
  if (btn.dataset.do === 'start') {
    if (!progress.active) {
      progress.active = {variant:progress.completed%2, index:0, score:0, card:newCard()};
      save();
    }
    go('play');
    return;
  }
  const s = progress.active;
  if (!s) return;
  const card = s.card, puzzles = fiftyPuzzles(s.variant);
  const steps = puzzles[s.index].steps, lastPart = card.part === steps.length-1;
  if (btn.dataset.do === 'next' && card.answered) {
    if (!lastPart) {
      s.card = {...newCard(),part:card.part+1,missed:card.missed};
    } else if (s.index < puzzles.length-1) {
      s.index++;
      s.card = newCard();
    } else {
      progress.lastScore = s.score;
      progress.completed++;
      progress.active = null;
      save();
      go('done');
      return;
    }
    save();
    puzzle(lastPart?'h1':'#prompt');
    return;
  }
  if (card.answered) return;
  let focus;
  if (btn.dataset.do === 'hint') {
    card.hint = true;
  } else if (btn.hasAttribute('data-option')) {
    const choice = Number(btn.dataset.option);
    if (card.wrong.includes(choice) || !card.order.includes(choice)) return;
    if (choice === 0) {
      card.answered = true;
      if (lastPart) {
        const today = progress.days[dayKey()] ||= {solved:0, firstCorrect:0};
        today.solved++;
        if (!card.missed) { today.firstCorrect++; s.score++; }
      }
      focus = '[data-do="next"]';
    } else {
      card.wrong.push(choice);
      card.hint = true;
      card.missed = true;
    }
  } else return;
  save();
  puzzle(focus || '[data-option]:not(:disabled)');
});
window.addEventListener('hashchange',render);
window.addEventListener('pageshow',event=>{if(event.persisted) render()});
render();
