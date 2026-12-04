// Intervals are days after a successful, unaided recall on a due date.
const reviewIntervals = [1, 3, 7, 14, 30];
const afterDays = (date, days) => new Date(Date.parse(date+'T00:00:00Z') + days*86400000).toISOString().slice(0,10);
function loadLearning() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem('hanja-study-v2')) } catch {}
  return saved || {id:crypto.randomUUID(), schedule:{}, days:{}, plan:null, since:dateKey()};
}
function saveLearning() {
  try { localStorage.setItem('hanja-study-v2',JSON.stringify(learning)) } catch { saveFailed=true }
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
function planToday() {
  const today=dateKey();
  if(learning.plan?.date!==today){
    const due=catalog.filter(c=>learning.schedule[c.glyph]?.due<=today)
      .sort((a,b)=>learning.schedule[a.glyph].due.localeCompare(learning.schedule[b.glyph].due));
    const fresh=catalog.filter(c=>!learning.schedule[c.glyph]);
    let selected=[...due,...fresh].slice(0,3);
    // After all 50 are learned, offer one optional early recall on quiet days.
    if(!selected.length){
      selected=[...catalog].sort((a,b)=>learning.schedule[a.glyph].due.localeCompare(learning.schedule[b.glyph].due)).slice(0,1);
    }
    learning.plan={date:today, glyphs:selected.map(c=>c.glyph), review:selected.filter(c=>learning.schedule[c.glyph]).map(c=>c.glyph)};
    saveLearning();
  }
  return learning.plan.glyphs.map(g=>valid.get(g)).filter(Boolean);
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
  return learning.plan?.review.includes(c.glyph)?'quiz':'cards';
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
