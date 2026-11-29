(() => {
  'use strict';
  const W=960,H=540, ctx=document.querySelector('#canvas').getContext('2d');
  const scoreEl=document.querySelector('#score'), essenceEl=document.querySelector('#essence'), stageEl=document.querySelector('#stage');
  const intro=document.querySelector('#intro'), end=document.querySelector('#end'), hint=document.querySelector('#hint');
  const assets={}; const names=['bg_fire.jpg','cartoon_prey_atlas.png','fire_hunt_atlas.png'];
  for(const stage of ['hatch','young','adult','cosmic']) for(const pose of [1,2]) names.push(`dragon_fire_${stage}_${pose}.png`);
  for(const name of names){const image=new Image();image.src=`assets/${name}`;assets[name]=image;}
  const music=new Audio('assets/music_fire.ogg'); music.loop=true; music.volume=.27;
  const flapSound=new Audio('assets/flap.ogg'), catchSound=new Audio('assets/spark.ogg');
  const state={mode:'intro',y:270,vy:0,score:0,essence:0,time:0,gateId:0,spawnIn:0,gates:[],shots:[],prey:null,shotCd:0,preyWait:0,flash:0,stage:0,muted:false, hintUntil:0};
  const stageNames=['HATCHLING','YOUNG DRAGON','ADULT DRAGON','COSMIC DRAGON'];
  const stageKeys=['hatch','young','adult','cosmic'];
  const dragonX=205, speed=170, gravity=950, flapVelocity=-355, gap=188, gateWidth=54, floor=482, ceiling=30;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const random=(a,b)=>a+Math.random()*(b-a);
  let away=false;
  function sound(audio,volume){if(state.muted||away)return;audio.pause();audio.currentTime=0;audio.volume=volume;audio.play().catch(()=>{});}
  function say(message,seconds=2.3){hint.textContent=message;hint.classList.remove('hidden');state.hintUntil=state.time+seconds;}
  function stageFor(essence){return essence>=60?3:essence>=30?2:essence>=12?1:0;}
  function reset(){Object.assign(state,{mode:'playing',y:270,vy:0,score:0,essence:0,time:0,gateId:0,spawnIn:0,gates:[],shots:[],prey:null,shotCd:0,preyWait:0,flash:0,stage:0,hintUntil:0});
    scoreEl.textContent='0';essenceEl.textContent='0';stageEl.textContent=stageNames[0];intro.classList.add('hidden');end.classList.add('hidden');
    spawnGate(660);say('Click or tap once to flap · release and gravity pulls you down',4);
    if(!state.muted){music.currentTime=0;music.play().catch(()=>{});}}
  function spawnGate(x){const previous=state.gates[state.gates.length-1];const prior=previous?previous.center:266;
    const center=clamp(prior+random(-130,130),ceiling+gap/2+22,floor-gap/2-22);
    state.gates.push({x,center,id:state.gateId++,scored:false});
    if(!state.prey&&state.preyWait<=0) spawnPrey(Math.min(x-125,dragonX+245),center);}
  function spawnPrey(x,y){state.prey={x,y,prevX:x,prevY:y,age:0,phase:random(0,Math.PI*2)};}
  function flap(){if(state.mode!=='playing')return;state.vy=flapVelocity;sound(flapSound,.38);}
  function hitGate(g,x,y,r){return x+r>g.x-gateWidth/2 && x-r<g.x+gateWidth/2 && (y-r<g.center-gap/2 || y+r>g.center+gap/2);}
  function lineClear(ax,ay,bx){return state.gates.every(g=>g.x<ax||g.x>bx||ay>g.center-gap/2+10&&ay<g.center+gap/2-10);}
  function fire(){if(!state.prey||state.shotCd>0)return;const p=state.prey, dx=p.x-(dragonX+40);
    if(dx<32||dx>310||Math.abs(p.y-state.y)>33||!lineClear(dragonX+40,state.y,p.x))return;
    state.shots.push({x:dragonX+40,y:state.y,life:0});state.shotCd=.5;state.flash=.14;}
  function catchPrey(){state.prey=null;state.preyWait=.85;state.essence+=3;essenceEl.textContent=state.essence;
    sound(catchSound,.55);const next=stageFor(state.essence);if(next>state.stage){state.stage=next;stageEl.textContent=stageNames[next];say(`${stageNames[next]}!  +3 ESSENCE`,2.3);}else say('+3 ESSENCE · keep chasing!',1.25);}
  function finish(){state.mode='ended';music.pause();document.querySelector('#result').textContent=state.score>=5?'Great flight!':'Try another flight';
    document.querySelector('#summary').textContent=`${state.score} gates passed · ${state.essence} essence caught. Each pass adds score; only an ember moth adds essence.`;
    end.classList.remove('hidden');}
  function update(dt){if(state.mode!=='playing')return;state.time+=dt;state.shotCd=Math.max(0,state.shotCd-dt);state.flash=Math.max(0,state.flash-dt);
    if(state.hintUntil>0&&state.time>state.hintUntil){hint.classList.add('hidden');state.hintUntil=0;}
    state.vy=Math.min(450,state.vy+gravity*dt);state.y+=state.vy*dt;
    if(state.y<ceiling+30||state.y>floor-25){finish();return;}
    for(const g of state.gates){g.x-=speed*dt;if(hitGate(g,dragonX,state.y,19)){finish();return;}
      if(!g.scored&&g.x<dragonX-25){g.scored=true;state.score++;scoreEl.textContent=state.score;if(state.score===1)say('The moth gives essence when your shot hits it',2.5);}}
    state.gates=state.gates.filter(g=>g.x>-80);
    const last=state.gates[state.gates.length-1];if(!last||last.x<730)spawnGate(last?last.x+230:W+40);
    state.preyWait=Math.max(0,state.preyWait-dt);
    if(!state.prey&&state.preyWait===0){const gate=state.gates.find(g=>g.x>dragonX+90);spawnPrey(Math.min(dragonX+245,gate?gate.x-110:dragonX+245),gate?gate.center:state.y);}
    const p=state.prey;if(p){p.prevX=p.x;p.prevY=p.y;p.age+=dt;
      const goalX=dragonX+240+Math.sin(p.age*.8+p.phase)*22;p.x+=clamp(goalX-p.x,-90*dt,90*dt);
      const gate=state.gates.find(g=>g.x+gateWidth/2+21>p.x),center=gate?gate.center:260;
      const desired=clamp(center+Math.sin(p.age*1.9+p.phase)*35,ceiling+32,floor-32);
      p.y+=clamp(desired-p.y,-Math.max(290,speed*2.8)*dt,Math.max(290,speed*2.8)*dt);
      for(const g of state.gates){if(Math.abs(p.x-g.x)>gateWidth/2+28)continue;
        const lo=g.center-gap/2+28,hi=g.center+gap/2-28;
        p.y=clamp(p.y,lo,hi);}}
    fire();
    for(const shot of state.shots){const old=shot.x;shot.x+=700*dt;shot.life+=dt;
      const blocked=state.gates.some(g=>g.x>=old-10&&g.x<=shot.x+10&&hitGate(g,g.x,shot.y,10));
      if(blocked){shot.life=99;continue;}
      if(p&&old-20<=p.x&&shot.x+22>=p.x&&Math.abs(shot.y-p.y)<27){shot.life=99;catchPrey();}}
    state.shots=state.shots.filter(s=>s.life<2&&s.x<W+40);
  }
  function drawImageCover(img){if(!img.complete||!img.naturalWidth)return;const scale=Math.max(W/img.width,H/img.height),w=img.width*scale,h=img.height*scale;ctx.drawImage(img,(W-w)/2,(H-h)/2,w,h);}
  function drawGate(g){const top=g.center-gap/2,bottom=g.center+gap/2;
    ctx.fillStyle='#28181b';ctx.strokeStyle='#e88445';ctx.lineWidth=4;
    for(const [y,h] of [[-10,top+10],[bottom,floor-bottom+20]]){ctx.beginPath();ctx.roundRect(g.x-gateWidth/2,y,gateWidth,h,11);ctx.fill();ctx.stroke();
      ctx.fillStyle='#71362b';ctx.fillRect(g.x-9,y+10,8,Math.max(0,h-20));ctx.fillStyle='#28181b';}
    ctx.fillStyle='#e97835';ctx.fillRect(g.x-gateWidth/2-8,top-11,gateWidth+16,11);ctx.fillRect(g.x-gateWidth/2-8,bottom,gateWidth+16,11);}
  function drawCrop(img,sx,sy,sw,sh,x,y,w,h){if(img.complete&&img.naturalWidth)ctx.drawImage(img,sx,sy,sw,sh,x-w/2,y-h/2,w,h);}
  function render(){ctx.clearRect(0,0,W,H);drawImageCover(assets['bg_fire.jpg']);
    ctx.fillStyle='#1a0a0a70';ctx.fillRect(0,0,W,H);
    for(const g of state.gates)drawGate(g);
    const p=state.prey;if(p){const img=assets['cartoon_prey_atlas.png'];if(img.naturalWidth){const cw=img.width/3,ch=img.height/3;drawCrop(img,(Math.floor(p.age*12)%3)*cw,0,cw,ch,p.x,p.y,88,82);}}
    for(const shot of state.shots){const img=assets['fire_hunt_atlas.png'];if(img.naturalWidth){drawCrop(img,0,0,img.width/2,img.height/2,shot.x,shot.y,63,63);}}
    if(state.flash){ctx.fillStyle=`rgba(255,182,72,${state.flash*3})`;ctx.beginPath();ctx.arc(dragonX+35,state.y,16+state.flash*100,0,Math.PI*2);ctx.fill();}
    const st=stageKeys[state.stage],pose=Math.floor(state.time*8)%2+1;
    const dragon=assets[`dragon_fire_${st}_${pose}.png`];if(dragon?.complete&&dragon.naturalWidth){const size=state.stage===0?112:state.stage===1?126:state.stage===2?145:160;ctx.drawImage(dragon,dragonX-size/2,state.y-size/2,size,size);}
    ctx.fillStyle='#d95327';ctx.fillRect(0,floor,W,H-floor);ctx.fillStyle='#ff9d45';ctx.fillRect(0,floor,W,6);
    if(state.mode==='intro'){ctx.fillStyle='#160b15a8';ctx.fillRect(0,0,W,H);} }
  let last=0;function loop(t){const dt=Math.min(.033,(t-last)/1000||0);last=t;update(dt);render();requestAnimationFrame(loop);}requestAnimationFrame(loop);
  document.querySelector('#start').addEventListener('click',reset);document.querySelector('#restart').addEventListener('click',reset);
  document.querySelector('#mute').addEventListener('click',e=>{state.muted=!state.muted;music.muted=state.muted;e.currentTarget.textContent=state.muted?'Sound off':'Sound on';e.currentTarget.setAttribute('aria-label',state.muted?'Unmute sound':'Mute sound');});
  document.querySelector('#canvas').addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();flap();});
  window.addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='ArrowUp'){e.preventDefault();if(!e.repeat)flap();}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)music.pause();else if(state.mode==='playing'&&!state.muted)music.play().catch(()=>{});});
  // The music stops when the game frame loses focus (click outside, leaving fullscreen) and returns when it is clicked again.
  window.addEventListener('blur',()=>{away=true;music.pause();});
  window.addEventListener('focus',()=>{away=false;if(state.mode==='playing'&&!state.muted)music.play().catch(()=>{});});
})();
