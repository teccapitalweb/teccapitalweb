(() => {
  const prints = document.querySelector(".prints");
  const modes = [...document.querySelectorAll("[data-view]")];
  modes.forEach(button => button.addEventListener("click", () => {
    prints.dataset.view = button.dataset.view;
    modes.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
  }));

  const stage = document.getElementById("rain-stage");
  const canvas = document.getElementById("rain-canvas");
  const ctx = canvas.getContext("2d");
  const cloud = document.createElement("canvas");
  const cloudContext = cloud.getContext("2d");
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  const motion = document.getElementById("motion");
  const umbrella = document.getElementById("umbrella");
  let pausedByUser = false;
  let shelter = true;
  let avatar = .33;
  let destination = avatar;
  let visible = false;
  let tick = 0;
  let previousTime = 0;
  let frame = 0;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let drops = [];

  // Deterministic grain keeps the edges of the cloud bank still between frames.
  function grain(a,b) {
    const n = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
    return n - Math.floor(n);
  }
  function sizeScene() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    if (!ctx || !cloudContext || !width || !height) return;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    cloud.width = width;
    cloud.height = Math.ceil(height * .34);
    const cell = width >= 600 ? 5 : 4;
    for (let x = 0; x < width; x += cell) {
      const position = x / width;
      const edge = height * (.115 + .035*Math.sin(position*14+1) + .018*Math.cos(position*27) + .012*Math.sin(position*43));
      for (let y = 0; y < cloud.height; y += cell) {
        const density = Math.min(1,(edge + 20 - y)/32);
        const random = grain(x+1,y+1);
        if (density < random * .83) continue;
        const size = Math.max(1, Math.min(cell,cell*(density+.13)));
        cloudContext.fillStyle = ['#2a4cdd','#4466ea','#3057e5','#5877f0'][Math.floor(random*4)];
        cloudContext.fillRect(x,y,size-.5,size-.5);
      }
    }
    drops = Array.from({length:Math.min(230, Math.round(width*.16))},(_,i) => ({
      x:grain(i,2)*width, start:grain(i,7)*height, speed:95+grain(i,3)*90,
      length:2+Math.round(grain(i,11)*4), color:grain(i,5)>.63?'#7990eb':'#4968d1'
    }));
    draw();
  }
  function draw() {
    if (!ctx || !width || !height) return;
    ctx.clearRect(0,0,width,height);
    ctx.drawImage(cloud,0,0);
    const unit = width < 500 ? 2 : 2.5;
    const floor = height - 14;
    const x = Math.round(avatar*width);
    for (const drop of drops) {
      const y = (drop.start+tick*drop.speed) % floor;
      const dx = drop.x-x;
      if (shelter && Math.abs(dx)<9*unit && y>floor-19*unit) continue;
      ctx.fillStyle=drop.color;
      ctx.fillRect(Math.round(drop.x),Math.round(y),1,drop.length);
      if (y>floor-9) {
        ctx.fillRect(drop.x-3,floor-3,2,1);
        ctx.fillRect(drop.x+3,floor-2,2,1);
      }
    }
    ctx.fillStyle='#5372da';
    for (let gx=0;gx<width;gx+=4) {
      const bars = Math.floor(1+grain(gx,9)*3);
      for(let i=0;i<bars;i++) ctx.fillRect(gx,floor+3+i*4,2,2);
    }
    function pixel(px,py,w,h,color) {
      ctx.fillStyle=color;
      ctx.fillRect(Math.round(x+px*unit),Math.round(floor+py*unit),Math.ceil(w*unit),Math.ceil(h*unit));
    }
    const ink='#1c2751', coat='#3c56c4';
    pixel(-2,-12,4,4,ink); pixel(0,-10,2,2,'#c5a17c');
    pixel(-2,-8,4,6,coat); pixel(-3,-7,1,4,ink);
    pixel(2,-7,2,1,ink); pixel(-2,-2,1,2,ink); pixel(1,-2,1,2,ink);
    if (shelter) {
      pixel(4,-17,1,11,ink); pixel(1,-20,6,1,ink);
      pixel(-2,-19,12,1,'#ef7340'); pixel(-4,-18,16,1,'#ed7744');
      pixel(-5,-17,18,1,'#ef7340'); pixel(-6,-16,20,1,ink);
      pixel(3,-20,2,4,'#f9b46a');
    } else {
      pixel(4,-7,1,7,ink); pixel(3,-5,3,4,'#ee7643');
    }
  }
  function stopped() { return pausedByUser || preference.matches; }
  function animate(time) {
    frame=0;
    if (!visible || document.hidden || stopped()) return;
    const delta = previousTime ? (time-previousTime)/1000 : 1/30;
    if (delta>=.032) {
      tick += Math.min(delta,.09);
      avatar += (destination-avatar)*Math.min(1,delta*10);
      previousTime=time;
      draw();
    }
    frame=requestAnimationFrame(animate);
  }
  function schedule() {
    cancelAnimationFrame(frame);
    frame=0;
    previousTime=0;
    if (visible && !document.hidden && !stopped()) frame=requestAnimationFrame(animate);
    else draw();
  }
  function syncMotion() {
    document.documentElement.dataset.motion=stopped()?'paused':'active';
    motion.setAttribute('aria-pressed',String(stopped()));
    motion.disabled=preference.matches;
    motion.querySelector('span').textContent=preference.matches?'Movimiento reducido':pausedByUser?'Activar efectos':'Pausar efectos';
    motion.querySelector('i').textContent=stopped()?'▷':'Ⅱ';
    document.dispatchEvent(new Event('atelier-motion',{bubbles:true}));
    schedule();
  }
  function toggleUmbrella() {
    shelter=!shelter;
    umbrella.setAttribute('aria-pressed',String(shelter));
    umbrella.textContent=shelter?'Cerrar paraguas':'Abrir paraguas';
    draw();
  }
  function move(relative) {
    destination=Math.min(.96,Math.max(.04,relative));
    if (stopped()) { avatar=destination; draw(); }
  }
  function follow(event) {
    const bounds=stage.getBoundingClientRect();
    move((event.clientX-bounds.left)/bounds.width);
  }
  stage.addEventListener('pointermove',event=>{
    if (event.pointerType==='mouse' && !event.target.closest('button')) follow(event);
  });
  stage.addEventListener('click',event=>{
    if (event.target.closest('button')) return;
    follow(event);
    toggleUmbrella();
  });
  stage.addEventListener('keydown',event=>{
    if (event.target!==stage) return;
    if (event.key==='ArrowLeft' || event.key==='ArrowRight') {
      event.preventDefault();
      move(destination+(event.key==='ArrowLeft'?-.065:.065));
    }
    if (event.key===' ' || event.key==='Enter') {event.preventDefault();toggleUmbrella();}
  });
  umbrella.addEventListener('click',toggleUmbrella);
  motion.addEventListener('click',()=>{pausedByUser=!pausedByUser;syncMotion();});
  document.addEventListener('visibilitychange',schedule);
  preference.addEventListener('change',syncMotion);
  new ResizeObserver(sizeScene).observe(stage);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule();}).observe(stage);
  syncMotion();
})();
