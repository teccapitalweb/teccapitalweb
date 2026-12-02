(() => {
  const series = document.querySelector('.folio-series');
  const deck = series.querySelector('.folio-deck');
  const cards = [...deck.querySelectorAll('.folio')];
  const links = [...series.querySelectorAll('[data-select]')];
  const count = series.querySelector('output');
  const prev = series.querySelector('[data-prev]');
  const next = series.querySelector('[data-next]');
  const playButton = series.querySelector('[data-play]');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const last = cards.length-1;
  let active = -1;
  let touch;
  let suppressUntil = 0;
  const dialog = document.querySelector('#case');
  let turns = [];
  let playing = false;
  let timer = 0;
  let inView = false;
  let previewRequested = new URLSearchParams(location.search).get('recorrido')==='1';
  const motionAllowed = () => !reduced.matches && document.documentElement.dataset.motion!=='paused';

  function clearTurn() {
    for (const animation of turns) animation.cancel();
    turns = [];
  }
  // Keep the selected link usable while its predecessor lifts off the stack.
  function turnSheets(from,to) {
    const outward = [
      {transform:'translateY(0) rotateX(0deg) scale(1)',opacity:1},
      {transform:'translateY(-16%) rotateX(14deg) scale(.97)',opacity:1,offset:.34},
      {transform:'translateY(-104%) rotateX(36deg) scale(.92)',opacity:.85}
    ];
    const underneath = [
      {transform:'translateY(7%) scale(.91)',filter:'brightness(.60)'},
      {transform:'translateY(0) scale(1)',filter:'brightness(1)'}
    ];
    const forward = to>from;
    const top = cards[forward?from:to];
    const bottom = cards[forward?to:from];
    const timing = {duration:840,easing:'cubic-bezier(.4,.01,.2,1)',direction:forward?'normal':'reverse'};
    const frames = (steps,layer) => steps.map(key=>({...key,visibility:'visible',zIndex:layer}));
    turns = [bottom.animate(frames(underneath,9),timing),top.animate(frames(outward,10),timing)];
  }
  function stopPlayback() {
    clearTimeout(timer);
    playing=false;
    playButton.setAttribute('aria-pressed','false');
    playButton.querySelector('span').textContent='Reproducir';
  }
  function playNext() {
    if (!playing || !inView || document.hidden || dialog.open || !motionAllowed()) {
      stopPlayback();
      return;
    }
    if (active===last) {stopPlayback();return;}
    choose(active+1,true);
    timer=setTimeout(playNext,3000);
  }
  function startPlayback() {
    if (!motionAllowed()) return;
    playing=true;
    playButton.setAttribute('aria-pressed','true');
    playButton.querySelector('span').textContent='Pausar';
    if(active===last) choose(0,true);
    timer=setTimeout(playNext,650);
  }
  playButton.addEventListener('click',()=>playing?stopPlayback():startPlayback());

  function paint(index) {
    active=index;
    cards.forEach((card,i) => {
      const depth = i-index;
      card.style.zIndex = String(cards.length-i);
      card.style.visibility = depth<0 || depth>2?'hidden':'visible';
      card.style.transform = depth>0 ? 'translateY('+(depth*17)+'px) scale('+(1-depth*.025)+')' : 'none';
      card.inert = depth!==0;
      card.style.pointerEvents = depth===0?'auto':'none';
    });
    links.forEach((button,i)=>button.setAttribute('aria-current',String(i===active)));
    count.value=String(active+1).padStart(2,'0')+' / '+String(cards.length).padStart(2,'0');
    prev.disabled=active===0;
    next.disabled=active===last;
  }
  function syncMotion() {
    playButton.disabled=!motionAllowed();
    if (!motionAllowed()) {stopPlayback();clearTurn();}
  }
  function choose(index,automatic=false) {
    if (!automatic) stopPlayback();
    index=Math.max(0,Math.min(last,index));
    const previous=active;
    if (previous===index) return;
    const focusedCard=cards[previous]?.contains(document.activeElement);
    clearTurn();
    paint(index);
    if (focusedCard) cards[index].focus({preventScroll:true});
    if (previous>=0 && motionAllowed()) turnSheets(previous,index);
  }
  let wheelTotal=0;
  let lastWheel=0;
  let wheelTaken=false;
  let lastTurn=0;
  function resetWheel() {
    wheelTotal=0;
    wheelTaken=false;
    lastWheel=0;
  }
  deck.addEventListener('pointerleave',resetWheel);
  deck.addEventListener('wheel',event=>{
    if (event.ctrlKey || event.altKey || event.metaKey || dialog.open || !event.cancelable) return;
    const units = event.deltaMode===1 ? 16 : event.deltaMode===2 ? deck.clientHeight : 1;
    const delta = (Math.abs(event.deltaX)>Math.abs(event.deltaY) ? event.deltaX : event.deltaY)*units;
    if (!delta) return;
    const direction=Math.sign(delta);
    if (active+direction<0 || active+direction>last) {resetWheel();return;}
    event.preventDefault();
    const now=performance.now();
    if (now-lastWheel>160 || Math.sign(wheelTotal)!==direction || (wheelTaken && now-lastTurn>520 && Math.abs(delta)>=24)) resetWheel();
    lastWheel=now;
    wheelTotal+=delta;
    if (!wheelTaken && Math.abs(wheelTotal)>=32) {
      wheelTaken=true;
      lastTurn=now;
      choose(active+direction);
    }
  },{passive:false});
  let drag=null;
  deck.addEventListener('dragstart',event=>event.preventDefault());
  deck.addEventListener('pointerdown',event=>{
    if (event.pointerType!=='mouse' || event.button!==0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    suppressUntil=0;
    drag={id:event.pointerId,x:event.clientX,y:event.clientY};
  });
  deck.addEventListener('pointermove',event=>{
    if (drag?.id!==event.pointerId) return;
    if (!(event.buttons & 1)) {drag=null;return;}
    const dx=event.clientX-drag.x;
    if (Math.abs(dx)<12 || Math.abs(dx)<1.4*Math.abs(event.clientY-drag.y)) return;
    deck.setPointerCapture(event.pointerId);
  });
  deck.addEventListener('pointerup',event=>{
    if (drag?.id!==event.pointerId) return;
    const dx=event.clientX-drag.x;
    const horizontal=Math.abs(dx)>1.4*Math.abs(event.clientY-drag.y);
    if (deck.hasPointerCapture(event.pointerId)) suppressUntil=performance.now()+450;
    if (horizontal && Math.abs(dx)>42) {
      suppressUntil=performance.now()+450;
      choose(active-Math.sign(dx));
    }
    drag=null;
  });
  deck.addEventListener('pointercancel',()=>{drag=null;});
  links.forEach((button,i)=>button.addEventListener('click',()=>choose(i)));
  prev.addEventListener('click',()=>choose(active-1));
  next.addEventListener('click',()=>choose(active+1));
  deck.addEventListener('keydown',e=>{
    if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    choose(active+(e.key==='ArrowLeft'?-1:1));
    cards[active].focus({preventScroll:true});
  });
  deck.addEventListener('touchstart',e=>{
    suppressUntil=0;
    if (e.touches.length!==1) { touch=null; return; }
    const start=e.touches[0];
    touch=[start.clientX,start.clientY];
  },{passive:true});
  deck.addEventListener('touchcancel',()=>{touch=null;});
  deck.addEventListener('touchend',e=>{
    if (!touch) return;
    const end=e.changedTouches[0];
    const dx=end.clientX-touch[0],dy=end.clientY-touch[1];
    touch=null;
    if (Math.abs(dx)>42 && Math.abs(dx)>1.6*Math.abs(dy)) {
      suppressUntil=performance.now()+500;
      choose(active+(dx<0?1:-1));
    }
  },{passive:true});
  deck.addEventListener('click',e=>{
    if (e.detail && performance.now()<suppressUntil) { e.preventDefault(); e.stopPropagation(); }
    else if(e.target.closest('.folio') && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey && dialog.showModal) {
      stopPlayback();
      clearTurn();
    }
  },true);
  series.classList.add('has-folios');
  paint(0);
  syncMotion();
  new IntersectionObserver(entries=>{
    inView=entries[0].intersectionRatio>=.55;
    if (!inView) stopPlayback();
    else if(previewRequested && !document.hidden) {
      previewRequested=false;
      startPlayback();
    }
  },{threshold:[0,.55]}).observe(deck);
  document.addEventListener('visibilitychange',()=>{if(document.hidden) stopPlayback();});
  document.addEventListener('atelier-motion',syncMotion);
  reduced.addEventListener('change',syncMotion);
})();
