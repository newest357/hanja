// The SVG and handwriting canvas share the same square, so switching modes keeps the tracing guide aligned.
function strokeBoard(glyph) {
  const strokes = strokePaths[glyph];
  const outlines = strokes.map(([d]) => '<path d="'+d+'"/>').join('');
  return '<svg class="stroke-board" viewBox="-56 -56 1136 1136" aria-hidden="true">'+
    '<g class="stroke-ghost">'+outlines+'</g><g class="stroke-done"></g>'+
    '<defs><clipPath id="stroke-clip"><path/></clipPath></defs>'+
    '<path class="stroke-trace" clip-path="url(#stroke-clip)"/>'+
    '<circle class="stroke-pen" r="23" visibility="hidden"/></svg>';
}

function setupStrokePlayer(glyph, canvas, hasInk) {
  const strokes = strokePaths[glyph];
  const pad = canvas.parentElement;
  const board = pad.querySelector('.stroke-board');
  const done = board.querySelector('.stroke-done');
  const clip = board.querySelector('clipPath path');
  const trace = board.querySelector('.stroke-trace');
  const pen = board.querySelector('.stroke-pen');
  const area = document.querySelector('.write-area');
  const select = name => area.querySelector('[data-stroke="'+name+'"]');
  const play = select('play'), step = select('step'), back = select('back'), write = select('write');
  const status = area.querySelector('[role="status"]');
  const advance = document.querySelector('[data-action="advance"]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let index = -1, watching = false, playing = false, frame = 0, progress = 0, length = 0;
  let elapsed = 0, duration = 0;

  function controls() {
    pad.classList.toggle('watching',watching);
    area.classList.toggle('watching',watching);
    advance.disabled = watching || !hasInk();
    write.hidden = !watching;
    back.hidden = !watching;
    back.disabled = index < 1;
    step.disabled = watching && index === strokes.length-1 && progress === 1;
    play.textContent = playing ? '잠깐 멈추기' : !watching ? '획순 보기' :
      index === strokes.length-1 && progress === 1 ? '처음부터 보기' : '이어서 보기';
    step.textContent = watching ? '다음 획' : '한 획씩 보기';
    status.textContent = watching ? (index+1)+' / '+strokes.length+'획'+
      (progress===1 && index===strokes.length-1 ? ' · 다 봤어요!' : '') : '모두 '+strokes.length+'획이에요.';
  }
  function stop() {
    cancelAnimationFrame(frame);
    playing = false;
  }
  function paint(fraction) {
    progress = fraction;
    trace.style.strokeDashoffset = String(length*(1-fraction));
    const point = trace.getPointAtLength(length*fraction);
    pen.setAttribute('cx',point.x);
    pen.setAttribute('cy',point.y);
    pen.setAttribute('visibility','visible');
  }
  function selectStroke(i) {
    index = i;
    watching = true;
    const [outline,guide] = strokes[i];
    done.innerHTML = strokes.slice(0,i).map(([d])=>'<path d="'+d+'"/>').join('');
    clip.setAttribute('d',outline);
    trace.setAttribute('d',guide);
    length = trace.getTotalLength();
    trace.style.strokeDasharray = length+' '+(length+8);
    duration = Math.max(750,Math.min(1550,length*1.4));
    elapsed = 0;
    paint(0);
  }
  function animate(continuous) {
    let last = performance.now();
    playing = true;
    controls();
    function draw(now) {
      elapsed += Math.min(now-last,100);
      last = now;
      const fraction = Math.min(1,elapsed/duration);
      paint(reducedMotion ? 1 : fraction);
      if (elapsed >= duration+380) {
        if (!continuous || index+1 === strokes.length) {
          playing = false;
          controls();
          return;
        }
        selectStroke(index+1);
        controls();
      }
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
  }
  play.onclick = () => {
    if (playing) {stop(); controls(); return}
    if (!watching || (index === strokes.length-1 && progress === 1)) selectStroke(0);
    else if (progress === 1) selectStroke(index+1);
    animate(true);
  };
  step.onclick = () => {
    stop();
    selectStroke(!watching ? 0 : Math.min(index+1,strokes.length-1));
    animate(false);
  };
  back.onclick = () => {
    stop(); selectStroke(Math.max(index-1,0)); animate(false);
  };
  write.onclick = () => {
    stop(); watching=false; index=-1; done.replaceChildren();
    trace.removeAttribute('d'); pen.setAttribute('visibility','hidden'); controls();
    play.focus();
  };
  controls();
  return {stop, watching:()=>watching};
}
