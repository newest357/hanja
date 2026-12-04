// Intervals are days after a successful, unaided recall on a due date.
const reviewIntervals = [1, 3, 7, 14, 30];
const afterDays = (date, days) => new Date(Date.parse(date+'T00:00:00Z') + days*86400000).toISOString().slice(0,10);
function loadLearning() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(courseKey('hanja-study-v2'))) } catch {}
  return saved || {id:crypto.randomUUID(), schedule:{}, days:{}, plan:null, since:dateKey()};
}
function saveLearning() {
  try { localStorage.setItem(courseKey('hanja-study-v2'),JSON.stringify(learning)) } catch { saveFailed=true }
}
function dayStats(date=dateKey()) {
  return learning.days[date] ||= {seconds:0, first:0, correct:0, mistakes:{}, writes:0};
}
function migrateSchedule() {
  for(const date of Object.keys(state.history).sort()) {
    for(const glyph of state.history[date]) {
      if(!learning.schedule[glyph]) learning.schedule[glyph]={level:0,due:afterDays(date,1),last:null};
    }
  }
  saveLearning();
}
const roundSize = 10;
const studyRounds = 5;
const totalRounds = 7;

function nextRound() {
  for (let n = 1; n <= totalRounds; n++) {
    if (!learning.rounds[n]?.complete) return n;
  }
  return null;
}
function canPlayRound(n) {
  return n <= studyRounds || allLearned().size === catalog.length;
}
function rankedReview(cards) {
  const mistakes = {};
  for (const day of Object.values(learning.days)) {
    for (const [glyph, count] of Object.entries(day.mistakes || {})) {
      mistakes[glyph] = (mistakes[glyph] || 0) + count;
    }
  }
  const today = dateKey();
  const due = c => learning.schedule[c.glyph]?.due || '9999-12-31';
  return [...cards].sort((a,b) =>
    Number(due(b) <= today) - Number(due(a) <= today) ||
    (mistakes[b.glyph] || 0) - (mistakes[a.glyph] || 0) ||
    due(a).localeCompare(due(b)));
}
function roundGlyphs(n) {
  if (learning.rounds[n]) return learning.rounds[n].glyphs;
  if (n <= studyRounds) {
    return catalog.slice((n - 1) * roundSize, n * roundSize).map(c => c.glyph);
  }
  const other = learning.rounds[n === 6 ? 7 : 6]?.glyphs || [];
  return rankedReview(catalog.filter(c => !other.includes(c.glyph)))
    .slice(0, roundSize).map(c => c.glyph);
}
function openRound(n) {
  const entry = learning.rounds[n] ||= {glyphs:roundGlyphs(n), complete:false};
  entry.attempt ||= {index:0, newCount:0};
  saveLearning();
  return entry;
}
function practiceCards() {
  const n = nextRound();
  if (n) return roundGlyphs(n).map(g => valid.get(g));
  return rankedReview(catalog).slice(0, roundSize);
}
function firstAnswer(c, correct) {
  const d=dayStats(),today=dateKey(),old=learning.schedule[c.glyph];
  d.first++;
  if(correct) d.correct++; else d.mistakes[c.glyph]=(d.mistakes[c.glyph]||0)+1;
  if(!correct || !old || (old.due<=today && old.last!==today)){
    const level=correct&&old?Math.min(old.level+1,reviewIntervals.length-1):0;
    learning.schedule[c.glyph]={level,due:afterDays(today,reviewIntervals[level]),last:today};
  }
  saveLearning();
}
function beginStep(s,c) {
  if(s.mode!=='adventure') return s.mode;
  if (s.round) return s.round > studyRounds ? 'quiz' : 'cards';
  return learning.schedule[c.glyph] ? 'quiz' : 'cards';
}
let tickAt=performance.now(),lastInput=tickAt;
function trackTime(){
  const now=performance.now(), until=Math.min(now,lastInput+30000);
  if(session&&!session.finished&&!document.hidden&&until>tickAt){
    dayStats().seconds+=(until-tickAt)/1000;
    saveLearning();
  }
  tickAt=now;
}
function touchClock(){trackTime();lastInput=performance.now()}
function startClock(){
  for(const type of ['pointerdown','keydown']) document.addEventListener(type,touchClock,{capture:true,passive:true});
  document.addEventListener('visibilitychange',()=>{tickAt=performance.now();lastInput=tickAt});
  window.addEventListener('pagehide',trackTime);
  setInterval(trackTime,5000);
}
