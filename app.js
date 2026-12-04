const icons = {
  home:'<path d="m3 10 9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  book:'<path d="M12 6C9 4 6 3.8 3 4.6v14c3-.8 6-.4 9 1.5 3-1.9 6-2.3 9-1.5v-14c-3-.8-6-.6-9 1.4zm0 0v14"/>',
  sprout:'<path d="M12 21v-7M12 16C6 16 3.4 12.8 3 8c5.4-.5 9 2.3 9 8Zm0-3c.3-6 3.3-8.8 9-9 .2 5.1-3 8.7-9 9Z"/>',
  leaf:'<path d="M4 19C1 10 8 5 21 4c-.7 10-6.5 16.4-15 13m-2 4 11-10"/>',
  play:'<path d="M6.2 3.8c-.8-.5-1.7 0-1.7.9v14.6c0 .9.9 1.4 1.7.9l12-7.3a1.1 1.1 0 0 0 0-1.8z" stroke="none" fill="currentColor"/>',
  volume:'<path d="m3 9 4 0 5-4v14l-5-4H3V9Z"/><path d="M16 8.3c2.1 2 2.1 5.4 0 7.4m3-10.3c3.8 3.7 3.8 9.6 0 13.2"/>',
  mute:'<path d="m3 9 4 0 5-4v14l-5-4H3V9Z"/><path d="m16 9 6 6m0-6-6 6"/>',
  acorn:'<g transform="rotate(22 12 12)"><path d="M12 5q-1-3 2-4" stroke="#745538"/><path d="M5 9.8h14c.8 5.6-1.5 9.1-7 12.3C6.4 18.8 4.6 14.8 5 9.8Z" fill="#d89a51" stroke="#946537" stroke-width="1.3"/><path d="M3.2 10.3C3.6 5.1 7 3.6 12 3.7c5.5.1 8.4 2.6 8.8 6.7-4.2 1.4-12.5 1.5-17.6-.1Z" fill="#88603d" stroke="#795336" stroke-width="1.2"/><path d="m7 6 1 1.2m3-2 1.1 1.3m3.2 0 1 1.2" stroke="#b4895a" stroke-width="1.1"/></g>',
  games:'<path d="M11 4q0-2 2-2h3q2 0 2 2v1h1q2 0 2 2v4h-5V9a2 2 0 0 0-4 0v2H7V6h4z" fill="#a8c17b" stroke="none"/><path d="M3 12h4v-1a2 2 0 0 1 4 0v1h4v4h1a2 2 0 0 1 0 4h-1v2H4a2 2 0 0 1-2-2v-7q0-1 1-1" fill="#71955a" stroke="none"/>',
  cards:'<rect x="6.5" y="4" width="14" height="17" rx="2.5"/><path d="m4 4-2 12q-.4 2 1.3 2.7M10.5 10h6m-3-3v8m-1-4-2.3 2.7M14 11l2.4 2.6"/>',
  right:'<path d="m9 5 7 7-7 7"/>',left:'<path d="m15 5-7 7 7 7"/>',
  check:'<path d="m4 12 5 5L20 6"/>', search:'<circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 5 5"/>',
  star:'<path fill="#f7c75a" stroke="#b5803e" d="m12 2.7 2.8 5.8 6.4.9-4.6 4.5 1.2 6.3-5.8-3.1-5.8 3.1 1.2-6.3L2.8 9.4l6.4-.9z"/>',
  flower:'<g fill="#f2bf7e" stroke="#c8894e" stroke-width="1"><ellipse cx="12" cy="7" rx="3.7" ry="5.4"/><ellipse cx="7" cy="11" rx="5.3" ry="3.5"/><ellipse cx="17" cy="11" rx="5.3" ry="3.5"/><ellipse cx="9" cy="16.5" rx="3.5" ry="4.7"/><ellipse cx="15" cy="16.5" rx="3.5" ry="4.7"/></g><circle cx="12" cy="12" r="3.5" fill="#f6da6f" stroke="#bf9d43" stroke-width="1"/>',
  tree:'<path d="M12 21v-7" stroke="#967047" stroke-width="3"/><path d="M4 14c-3-4.5 2-7 3.2-7.1C8 1 16 1 17.8 7c4-.1 6 6.8 1.4 8.4-2.5 1-4.5.2-7.2 1.4-3.2-1-6-.2-8-2.8Z" fill="#87ad6a" stroke="#648956" stroke-width="1.3"/>',
  undo:'<path d="m8 4-5 5 5 5M3 9h11a6 6 0 0 1 0 12h-3"/>'
};
const icon=(name)=>'<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
const main=document.querySelector('main');
const courses = {'8':gradeEight, '7':gradeSeven};
const url = new URL(location.href);
let grade = url.searchParams.get('grade');
if (!Object.hasOwn(courses,grade)) {
  grade = '8';
  if (!location.hash || location.hash === '#home') {
    try { if (localStorage.getItem('hanja-last-grade') === '7') grade = '7' } catch {}
    if (grade === '7') {
      url.searchParams.set('grade',grade);
      history.replaceState(null,'',url);
    }
  }
}
try { localStorage.setItem('hanja-last-grade',grade) } catch {}
const catalog = courses[grade];
const courseKey = name => grade === '8' ? name : name+'-grade7';
const valid=new Map(catalog.map(c=>[c.glyph,c]));
const dateKey=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const dayIndex=key=>Date.parse(key+'T00:00:00Z')/86400000;
const key=courseKey('hanja-forest-v1');
function loadState(){
  let v;try{v=JSON.parse(localStorage.getItem(key)||'{}')}catch{v={}}
  if(!v || typeof v!=='object')v={};
  const history={};
  for(const [date,chars] of Object.entries(v.history||{})){
    if(/^\d{4}-\d\d-\d\d$/.test(date)&&Array.isArray(chars))history[date]=[...new Set(chars.filter(g=>valid.has(g)))];
  }
  return {firstDay:typeof v.firstDay==='string'&&Number.isFinite(dayIndex(v.firstDay))?v.firstDay:dateKey(),history,sound:v.sound!==false};
}
let state=loadState(),saveFailed=false;
function persist(){try{localStorage.setItem(key,JSON.stringify(state))}catch{saveFailed=true}}
persist();
const allLearned=()=>new Set(Object.values(state.history).flat());
const learning=loadLearning();
learning.rounds ||= {};
migrateSchedule();
function record(c){const date=dateKey();if(!learning.schedule[c.glyph]){learning.schedule[c.glyph]={level:0,due:afterDays(date,1),last:null};saveLearning()}const chars=state.history[date]||[];const fresh=!allLearned().has(c.glyph);if(!chars.includes(c.glyph))state.history[date]=[...chars,c.glyph];persist();updateHeader();return fresh}
let toastTimer;
function toast(msg){const el=document.getElementById('toast');el.textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.textContent='',3600)}
function updateHeader(){const sound=document.getElementById('sound');sound.innerHTML=icon(state.sound?'volume':'mute');sound.title=state.sound?'소리 끄기':'소리 켜기';sound.setAttribute('aria-label',sound.title);sound.setAttribute('aria-pressed',state.sound);const count=document.getElementById('counter');count.innerHTML=icon('acorn')+' '+allLearned().size;count.setAttribute('aria-label','모은 도토리 '+allLearned().size+'개. 나의 숲 열기')}
document.getElementById('sound').onclick=()=>{state.sound=!state.sound;persist();if(!state.sound)window.speechSynthesis?.cancel();updateHeader();toast(state.sound?'소리를 켰어요.':'소리를 껐어요.')};
function speak(str,manual=true){if(!state.sound){if(manual)toast('위쪽 스피커를 눌러 소리를 켜 주세요.');return}if(!('speechSynthesis' in window)||!window.SpeechSynthesisUtterance){if(manual)toast('이 기기에서는 음성 읽기를 사용할 수 없어요.');return}const synth=window.speechSynthesis;synth.cancel();const voice=new SpeechSynthesisUtterance(str);voice.lang='ko-KR';voice.rate=.83;const korean=synth.getVoices().find(v=>/^ko(?:[-_]|$)/i.test(v.lang));if(korean)voice.voice=korean;voice.onerror=e=>{if(manual&&!['canceled','interrupted'].includes(e.error))toast('한국어 음성을 재생할 수 없어요. 기기의 음성 설정을 확인해 주세요.')};synth.speak(voice)}
window.speechSynthesis?.getVoices();
const titles={cards:'한자 카드',write:'따라 쓰기',quiz:'뜻 맞히기',review:'복습 퀴즈',adventure:'오늘의 탐험'};
const names=c=>c.meaning+' '+c.reading;
const studyLink=(mode,g='',from='home')=>'#learn/'+mode+(g?'/'+encodeURIComponent(g)+'/'+from:'');
const tag=(str)=>'<span class="mini-tag">'+str+'</span>';
const listenBtn=()=>'<button class="btn" type="button" data-action="listen">'+icon('volume')+'소리 듣기</button>';
const cta=(str,act,disabled=false)=>'<button type="button" class="btn primary" data-action="'+act+'" '+(disabled?'disabled':'')+'>'+str+'</button>';
const sectionTitle=(name,ico,extra='')=>'<div class="section-title"><h2>'+icon(ico)+name+'</h2>'+extra+'</div>';
const roundHref = n => '#round/'+n;
const roundName = n => n+'회 '+(n <= studyRounds ? '한자 퀴즈' : '다시 만나는 한자');
function roundStatus(n) {
  const entry = learning.rounds[n];
  if (entry?.attempt) return (entry.attempt.index+1)+'번부터 이어 풀기';
  if (entry?.complete) return '완료 · 다시 풀기';
  return canPlayRound(n) ? '10문제 풀기' : '50자를 익히면 열려요';
}
function renderHome() {
  const n = nextRound();
  const heroHref = n ? roundHref(n) : '#learn/review';
  const heroLabel = n ? n+'회 '+(learning.rounds[n]?.attempt ? '이어서 풀기' : '퀴즈 시작') : '한자 10자 다시 풀기';
  const complete = Object.values(learning.rounds).filter(r=>r.complete).length;
  const activity = (mode,href,sub,label) =>
    '<a class="activity '+mode+'" href="'+href+'"><img src="assets/'+mode+'.webp" alt="" width="180" height="180">'+
    '<span class="activity-name">'+titles[mode]+'</span><span class="activity-desc">'+sub+'</span>'+
    '<span class="activity-pill">'+icon('play')+label+'</span></a>';
  const rounds = Array.from({length:totalRounds}, (_,i)=>{
    const num = i+1, open = canPlayRound(num);
    const preview = num <= studyRounds ? roundGlyphs(num).slice(0,3).join(' · ')+' …' : '배운 글자 10자';
    const body = '<strong>'+roundName(num)+'</strong><span class="round-preview">'+preview+'</span><span>'+roundStatus(num)+'</span>';
    return open ? '<a class="round-card" href="'+roundHref(num)+'">'+body+'</a>' :
      '<div class="round-card waiting">'+body+'</div>';
  }).join('');
  main.innerHTML = '<section class="hero"><div class="hero-copy"><span class="tag">'+icon('sprout')+
    '한국어문회 '+grade+'급 · '+(grade==='7'?'신습 ':'')+'50자</span><h1>여우와 함께하는<br><strong>한자 숲 탐험</strong></h1>'+
    '<p>열 글자씩 퀴즈를 풀어요. 더 하고 싶으면 다음 회차로 가요!</p><a class="btn primary" href="'+
    heroHref+'">'+icon('play')+heroLabel+'</a></div></section>'+
    '<section class="section">'+sectionTitle('나의 퀴즈 코스','sprout','<span>'+complete+' / 7회 완료</span>')+
    '<div class="round-grid">'+rounds+'</div></section>'+
    '<section class="section">'+sectionTitle('한자 놀이터','games')+'<div class="activities">'+
    activity('cards',studyLink('cards'),'뜻과 소리를 먼저 익혀요','카드 보기')+
    activity('write','#write','한자 50자 중에서 골라요','글자 고르기')+
    activity('quiz',heroHref,'한 번에 열 문제씩 풀어요','퀴즈 풀기')+'</div>'+
    (n && n<=studyRounds ? '<p><a class="text-link" href="#explore/'+n+'">카드 보고 따라 쓴 뒤 '+n+'회 퀴즈 풀기</a></p>' : '')+'</section>';
  if (allLearned().size>=roundSize && Object.values(learning.schedule).some(entry=>entry.due<=dateKey()) && n) {
    main.insertAdjacentHTML('beforeend','<section class="section">'+sectionTitle('기억을 깨우는 복습','cards')+
      '<a class="btn" href="#learn/review">복습 퀴즈 10문제</a></section>');
  }
}
const directoryFilters = {
  book: { group: '전체', query: '' },
  write: { group: '전체', query: '' }
};
function bookCard(c, from='book') {
  const mode = from === 'write' ? 'write' : 'cards';
  const learned = allLearned().has(c.glyph)
    ? '<span class="completed" aria-label="익힌 한자">'+icon('check')+'</span>' : '';
  return '<a class="book-card" href="'+studyLink(mode,c.glyph,from)+'">'+learned+
    '<span class="glyph">'+c.glyph+'</span><b>'+names(c)+'</b></a>';
}
function renderDirectory(view) {
  const writing = view === 'write';
  const filters = directoryFilters[view];
  const heading = writing ? '한자 따라 쓰기' : '한자 도감';
  const prompt = writing ? catalog.length+'자 중 쓰고 싶은 글자를 눌러요.' : '궁금한 글자를 눌러 뜻과 소리를 알아봐요.';
  const groups = ['전체', ...new Set(catalog.map(c=>c.group))];
  main.innerHTML = '<div class="title-block"><h1>'+heading+'</h1><p>'+prompt+'</p></div>'+
    '<div class="book-controls"><label class="search">'+icon('search')+
    '<input aria-label="한자, 뜻, 소리 검색" type="search" id="query" placeholder="한자, 뜻, 소리 찾기"></label>'+
    '<div class="filters" role="group" aria-label="주제 고르기">'+groups.map(g=>
      '<button class="filter" data-group="'+g+'">'+g+'</button>').join('')+'</div>'+
    (writing ? '<a class="btn" href="'+studyLink('write','today','write')+'">이번 글자 쓰기</a>' : '')+
    '</div><p class="countline" id="book-count" aria-live="polite"></p><div class="book-grid" id="book-grid"></div>';
  const input = document.getElementById('query');
  const groupButtons = main.querySelectorAll('.filter');
  function showMatches() {
    const query = filters.query.replace(/\s/g,'');
    const hits = catalog.filter(c =>
      (filters.group === '전체' || c.group === filters.group) &&
      [c.glyph, c.meaning+c.reading, c.word].some(s=>s.replace(/\s/g,'').includes(query)));
    document.getElementById('book-count').textContent = hits.length+'글자';
    document.getElementById('book-grid').innerHTML = hits.length
      ? hits.map(c=>bookCard(c,view)).join('')
      : '<p class="empty">찾는 한자가 없어요. 다른 글자나 뜻을 넣어 봐요.</p>';
    groupButtons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.group===filters.group));
  }
  input.value = filters.query;
  input.oninput = ()=>{filters.query=input.value;showMatches()};
  groupButtons.forEach(b=>b.onclick=()=>{filters.group=b.dataset.group;showMatches()});
  showMatches();
}
function renderForest(){const learned=allLearned(),n=learned.size;const stat=(ico,v,t)=>'<div class="forest-stat">'+icon(ico)+'<div><strong>'+v+'</strong><small>'+t+'</small></div></div>';const stickers=[[1,'sprout','첫 새싹'],[5,'flower','숲속 꽃송이'],[15,'tree','푸른 나무'],[50,'star','한자 숲의 별']];main.innerHTML='<div class="title-block"><h1>나의 숲</h1><p>새 한자를 하나 익힐 때마다 도토리 한 알이 생겨요.</p></div><div class="stats">'+stat('acorn',n+'개','모은 도토리')+stat('book',n+' / 50','익힌 한자')+stat('sprout',(state.history[dateKey()]||[]).length+'자','오늘 익힌 글자')+'</div><section class="section">'+sectionTitle('나의 스티커','star')+'<div class="stickers">'+stickers.map(([goal,ico,title])=>'<div class="sticker '+(n<goal?'locked':'')+'">'+icon(ico)+'<strong>'+title+'</strong><small>'+(n>=goal?'스티커를 모았어요!':'도토리 '+goal+'개 모으기')+'</small></div>').join('')+'</div></section><section class="section">'+sectionTitle('내가 익힌 한자','cards')+(n?'<div class="book-grid">'+[...learned].reverse().map(g=>bookCard(valid.get(g),'forest')).join('')+'</div>':'<div class="empty">첫 글자를 익히면 이곳에 모여요.<p style="margin-top:14px"><a class="btn primary" href="#round/1">퀴즈 시작하기</a></p></div>')+'</section>'}
let session=null,question=null,ink=null;
function shuffle(list){for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}return list}
function makeQuestion(c){const others=shuffle(catalog.filter(i=>i.meaning!==c.meaning));const choices=[c];for(const o of others){if(!choices.some(i=>i.meaning===o.meaning)){choices.push(o);if(choices.length===3)break}}return {choices:shuffle(choices),wrong:new Set(),correct:false}}
function setupSession(mode,g,from) {
  const specific=valid.get(g);
  const cards=specific ? [specific] : mode==='review' ? rankedReview(catalog).slice(0,roundSize) : practiceCards();
  const step=mode==='review' ? 'quiz' : beginStep({mode},cards[0]);
  return {mode,cards,from:['home','book','forest','write'].includes(from)?from:'home',i:0,step,newCount:0,finished:false};
}
function setupRound(n) {
  const entry=openRound(n);
  return {mode:'quiz',round:n,cards:entry.glyphs.map(g=>valid.get(g)),from:'home',i:entry.attempt.index,
    step:'quiz',newCount:entry.attempt.newCount,finished:false};
}
function instructionHeader(){const s=session;const steps=['cards','write','quiz'];const stepLabels=['카드 보기','따라 쓰기','뜻 맞히기'];return '<a href="#'+s.from+'" class="back">'+icon('left')+({home:'놀이터로',book:'한자 도감으로',forest:'나의 숲으로',write:'글자 목록으로'}[s.from])+'</a><div class="lesson-heading"><h1>'+(s.round?roundName(s.round):titles[s.mode])+'</h1><span class="counter-label">'+(s.i+1)+' / '+s.cards.length+(s.step==='quiz'?'문제':'글자')+'</span></div>'+(s.mode==='adventure'?'<div class="step-bar">'+steps.map((v,i)=>'<span class="'+(s.step===v?'current':'')+'" '+(s.step===v?'aria-current="step"':'')+'>'+(i+1)+'. '+stepLabels[i]+'</span>').join('')+'</div>':'')}
function viewCard(c){return '<div class="learn-content"><div class="glyph bigglyph">'+c.glyph+'</div><div class="read-area">'+tag(c.group)+'<h2>'+names(c)+'</h2><p>'+c.clue+'</p><div class="example"><b>'+c.word+'</b><p>'+c.example+'</p></div>'+listenBtn()+'</div></div><div class="lesson-bottom">'+(session.mode==='adventure'?'':('<a class="btn" href="'+studyLink('write',c.glyph,session.from)+'">이 글자 써 보기</a>'))+cta(session.mode==='adventure'?'따라 쓰러 가기':'익혔어요','advance')+'</div>'}
function viewWrite(c) {
  return '<div class="learn-content"><div class="pad" id="pad">'+strokeBoard(c.glyph)+
    '<canvas id="ink" aria-label="'+names(c)+' 쓰기 칸. 손가락이나 펜으로 따라 써요."></canvas></div>'+
    '<div class="write-area">'+tag('쓰기 연습')+'<h2>'+names(c)+'</h2>'+
    '<p>획순을 보고, 연한 글자 위에 따라 써요.</p>'+
    '<p class="stroke-count" role="status" aria-live="polite"></p>'+
    '<div class="stroke-controls"><button class="btn primary" data-stroke="play">획순 보기</button>'+
    '<button class="btn" data-stroke="back" hidden>이전 획</button>'+
    '<button class="btn" data-stroke="step">한 획씩 보기</button>'+
    '<button class="btn" data-stroke="write" hidden>따라 쓰기</button></div>'+
    '<div class="draw-controls"><button class="ink-btn" data-action="undo">'+icon('undo')+' 한 획 지우기</button>'+
    '<button class="ink-btn" data-action="clear">다시 쓰기</button></div>'+listenBtn()+
    '</div></div><div class="lesson-bottom"><button class="btn" data-action="skip">쓰기 건너뛰기</button>'+
    cta('다 썼어요','advance',true)+'</div>';
}
function viewQuiz(c) {
  const s=session, attempt=s.round ? learning.rounds[s.round].attempt : null;
  const saved=attempt?.question;
  question=saved ? {choices:saved.choices.map(g=>valid.get(g)),wrong:new Set(saved.wrong),correct:saved.correct} : makeQuestion(c);
  const review=s.round>studyRounds || s.mode==='review' || (s.mode==='adventure' && learning.schedule[c.glyph]);
  const prompt=review?'다시 만난 글자예요. 뜻이 기억나나요?':'이 한자는 어떤 뜻일까요?';
  const choices=question.choices.map((choice,i)=>{
    const wrong=question.wrong.has(i), right=question.correct && choice===c;
    return '<button class="choice '+(wrong?'try':right?'good':'')+'" data-choice="'+i+'" '+
      (wrong||question.correct?'disabled':'')+'>'+choice.meaning+'</button>';
  }).join('');
  const feedback=question.correct?'맞았어요! '+names(c)+'!':question.wrong.size?'다시 골라 봐요. '+c.clue:'세 가지 뜻 중 하나를 골라요.';
  return '<h2 class="quiz-title">'+prompt+'</h2><span class="glyph quiz-glyph" aria-label="문제 한자 '+c.glyph+'">'+
    c.glyph+'</span><div class="choices">'+choices+'</div><p class="feedback" id="feedback" role="status">'+feedback+
    '</p><div class="lesson-bottom">'+cta(s.i===s.cards.length-1?'놀이 마치기':'다음 글자','advance',!question.correct)+'</div>';
}
function renderLesson(){releaseInk();question=null;const s=session,c=s.cards[s.i];const body=s.step==='cards'?viewCard(c):s.step==='write'?viewWrite(c):viewQuiz(c);main.innerHTML='<div class="lesson-wrap">'+instructionHeader()+'<section class="learn-panel">'+body+'</section></div>';if(s.step==='write')setupInk();if(s.step==='quiz')speak('이 한자는 어떤 뜻일까요?',false)}
function showRoundResult(s) {
  const n=nextRound();
  const message=n ? s.cards.length+'문제를 다 풀었어요. 쉬었다 와도 좋아요.' : '일곱 번의 퀴즈를 모두 마쳤어요!';
  main.innerHTML='<div class="lesson-wrap"><div class="learn-panel result"><div class="reward-mark">'+icon(n?'acorn':'star')+
    '</div><h2>'+s.round+'회 완료!</h2><p>'+message+'</p><div class="result-chars">'+
    s.cards.map(c=>'<span class="glyph">'+c.glyph+'</span>').join('')+'</div>'+
    (n?'<a class="btn primary" href="'+roundHref(n)+'">'+n+'회 퀴즈 풀기</a> ':'')+
    '<a class="btn" href="#home">놀이터로 가기</a></div></div>';
  speak('참 잘했어요!',false);
}
function showResult(){releaseInk();session.finished=true;const s=session;if(s.round){showRoundResult(s);return}main.innerHTML='<div class="lesson-wrap"><a href="#'+s.from+'" class="back">'+icon('left')+'돌아가기</a><div class="learn-panel result"><div class="reward-mark">'+icon(s.newCount?'acorn':'sprout')+'</div><h2>'+(s.skipAll?'다음에 또 만나요!':'참 잘했어요!')+'</h2><p>'+(s.newCount?'새 한자 '+s.newCount+'글자를 익혀 도토리 '+s.newCount+'알을 모았어요.':s.skipAll?'쓰고 싶을 때 다시 연습해요.':'익힌 글자를 한 번 더 연습했어요.')+'</p><div class="result-chars">'+s.cards.map(c=>'<span class="glyph">'+c.glyph+'</span>').join('')+'</div><a class="btn primary" href="#'+s.from+'">'+({home:'놀이터로 가기',book:'도감으로 가기',forest:'나의 숲으로 가기',write:'다른 글자 쓰기'}[s.from])+'</a> <a class="btn" href="#forest">도토리 보기</a></div></div>';speak(s.skipAll?'다음에 또 만나요.':'참 잘했어요!',false)}
function next(skip=false){const s=session;if(!s||s.finished)return;const c=s.cards[s.i];if(s.step==='write'&&!skip&&!ink?.hasInk())return;if(s.step==='quiz'&&!question?.correct)return;
  trackTime();if(s.step==='write'&&!skip){dayStats().writes++;saveLearning()}
  if(s.mode==='adventure'&&s.step!=='quiz'){s.step=s.step==='cards'?'write':'quiz';renderLesson();return}
  if(!skip){const firstToday=!state.history[dateKey()]?.length;if(record(c))s.newCount++;s.didPractice=true;if(firstToday)toast('오늘 한 글자 성공! 여기서 쉬어도 좋아요.')}
  if(s.round){
    const entry=learning.rounds[s.round];
    if(s.i+1===s.cards.length){entry.complete=true;delete entry.attempt}
    else entry.attempt={index:s.i+1,newCount:s.newCount};
    saveLearning();
  }
  if(s.i===s.cards.length-1){s.skipAll=!s.didPractice;showResult();return}
  s.i++;s.step=s.mode==='review'?'quiz':beginStep(s,s.cards[s.i]);renderLesson();
}
function choose(i){if(!session||session.finished||!question||question.correct)return;const answer=question.choices[i],c=session.cards[session.i];if(!answer||question.wrong.has(i))return;if(!question.wrong.size)firstAnswer(c,answer.glyph===c.glyph);const b=document.querySelector('[data-choice="'+i+'"]');const f=document.getElementById('feedback');if(answer.glyph===c.glyph){question.correct=true;b.classList.add('good');f.textContent='맞았어요! '+names(c)+'!';speak('맞았어요! '+names(c)+'.',false);document.querySelectorAll('.choice').forEach(el=>el.disabled=true);document.querySelector('[data-action="advance"]').disabled=false}else{question.wrong.add(i);b.classList.add('try');b.disabled=true;f.textContent='다시 골라 봐요. '+c.clue;speak('다시 골라 봐요. '+c.clue,false)}
  if(session.round){
    learning.rounds[session.round].attempt.question={
      choices:question.choices.map(c=>c.glyph),wrong:[...question.wrong],correct:question.correct
    };
    saveLearning();
  }
}
function releaseInk(){if(ink){ink.off();ink=null}}
function setupInk(){const canvas=document.getElementById('ink'),ctx=canvas.getContext('2d');let paths=[],active=null,pid=null,rect;const button=document.querySelector('[data-action="advance"]');
 const hasInk=()=>paths.some(p=>p.length>1&&p.reduce((l,pt,i)=>i?l+Math.hypot(pt[0]-p[i-1][0],pt[1]-p[i-1][1]):0,0)>.035);
 const player=setupStrokePlayer(session.cards[session.i].glyph,canvas,hasInk);
 function draw(){rect=canvas.getBoundingClientRect();const dpr=Math.min(3,devicePixelRatio||1);const side=Math.round(rect.width*dpr);if(!side)return;if(canvas.width!==side||canvas.height!==side){canvas.width=canvas.height=side}ctx.clearRect(0,0,side,side);ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#537547';ctx.fillStyle='#537547';ctx.lineWidth=side*.035;for(const p of paths){if(!p.length)continue;ctx.beginPath();ctx.moveTo(p[0][0]*side,p[0][1]*side);if(p.length===1){ctx.arc(p[0][0]*side,p[0][1]*side,ctx.lineWidth/2,0,2*Math.PI);ctx.fill()}else{for(const [x,y] of p.slice(1))ctx.lineTo(x*side,y*side);ctx.stroke()}}button.disabled=player.watching()||!hasInk()}
 function point(e){rect=canvas.getBoundingClientRect();return [Math.min(1,Math.max(0,(e.clientX-rect.left)/rect.width)),Math.min(1,Math.max(0,(e.clientY-rect.top)/rect.height))]}
 canvas.onpointerdown=e=>{if(player.watching()||active||e.button!==0)return;e.preventDefault();pid=e.pointerId;active=[point(e)];paths.push(active);canvas.setPointerCapture(pid);draw()};
 canvas.onpointermove=e=>{if(!active||pid!==e.pointerId)return;active.push(point(e));draw()};
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.pointerId!==pid)return;active=null;pid=null;draw()};
 const obs=new ResizeObserver(draw);obs.observe(canvas);draw();ink={hasInk,clear:()=>{paths=[];active=null;draw()},undo:()=>{paths.pop();active=null;draw()},off:()=>{player.stop();obs.disconnect()}};
}
function renderRoute(){
  trackTime();familyLock();main.classList.remove('family');
  releaseInk();
  window.speechSynthesis?.cancel();
  clearTimeout(toastTimer);
  document.getElementById('toast').textContent='';
  let parts;
  try {parts=decodeURIComponent(location.hash.slice(1)).split('/')} catch {parts=[]}
  let [view,mode,g,from]=parts;
  if(view==='learn' && mode==='write' && !g) view='write';
  const returningToPicker = session?.from==='write';
  session=null;
  let active=view;
  let pageTitle;
  if(view==='round' || view==='explore' || (view==='learn' && mode==='quiz' && !g)){
    const n=view==='learn'?nextRound():Number(mode);
    active='home';
    if(Number.isInteger(n) && n>=1 && n<=totalRounds && canPlayRound(n)){
      session=setupRound(n);
      if(view==='explore'){
        session.mode='adventure';
        session.step=learning.rounds[n].attempt.question ? 'quiz' : beginStep(session,session.cards[session.i]);
      }
      pageTitle=roundName(n); renderLesson();
    } else if(view==='learn' && !n){
      session=setupSession('review');pageTitle=titles.review;renderLesson();
    } else renderHome();
  } else if(view==='parent'||view==='admin'){pageTitle=view==='parent'?'부모 모드':'관리자 모드';renderFamily(view)} else if(view==='write'){
    if(!returningToPicker) directoryFilters.write={group:'전체',query:''};
    renderDirectory('write');
    active='home';
    pageTitle='한자 따라 쓰기';
  } else if(view==='book') renderDirectory('book');
  else if(view==='forest') renderForest();
  else if(view==='learn' && mode==='adventure' && !g && nextRound()){
    const n=nextRound();
    session=setupRound(n); session.mode='adventure';
    session.step=learning.rounds[n].attempt.question ? 'quiz' : beginStep(session,session.cards[session.i]);
    active='home'; pageTitle=roundName(n); renderLesson();
  } else if(view==='learn' && Object.hasOwn(titles,mode)){
    session=setupSession(mode,g,from);
    active=session.from==='write'?'home':session.from;
    pageTitle=titles[mode];
    renderLesson();
  } else {
    active='home';
    renderHome();
  }
  document.querySelectorAll('[data-nav]').forEach(a=>{
    const selected=a.dataset.nav===active;
    a.classList.toggle('active',selected);
    if(selected) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  const switchView=['book','write','forest','parent','admin'].includes(view)?view:'home';
  for (const link of document.querySelectorAll('[data-grade]')) {
    const target=new URL(location.href);
    target.searchParams.set('grade',link.dataset.grade);
    target.hash=switchView;
    link.href=target.href;
    if (link.dataset.grade===grade) link.setAttribute('aria-current','true');
    else link.removeAttribute('aria-current');
  }
  updateHeader();
  document.title=(pageTitle||{home:'놀이터',book:'한자 도감',forest:'나의 숲'}[active])+' · '+grade+'급 한자숲 놀이터';
  window.scrollTo(0,0);
  main.focus({preventScroll:true});
}
main.addEventListener('click',e=>{const choice=e.target.closest('[data-choice]');if(choice){choose(Number(choice.dataset.choice));return}const btn=e.target.closest('[data-action]');if(!btn||!session)return;switch(btn.dataset.action){case 'listen':{const c=session.cards[session.i];speak(c.meaning+', '+c.reading+'. '+c.clue);break}case 'advance':next();break;case 'skip':next(true);break;case 'clear':ink?.clear();break;case 'undo':ink?.undo();break}});
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));document.querySelector('.skip').onclick=e=>{e.preventDefault();main.focus()};window.addEventListener('hashchange',renderRoute);renderRoute();startClock();if(saveFailed)toast('이 브라우저에서는 학습 기록이 창을 닫을 때 사라질 수 있어요.');
