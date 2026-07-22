(() => {
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const screens = [...document.querySelectorAll('.screen')];
const hud = document.getElementById('fightHud');
const overlay = document.getElementById('fightOverlay');
const pausePanel = document.getElementById('pausePanel');
const movePanel = document.getElementById('movePanel');
const touchControls = document.getElementById('touchControls');

const fighters = [
 {id:'elephant',name:'Elephant',title:'The Living Fortress',emoji:'🐘',style:'Tank / Grappler',color:'#7f8a83',speed:3.1,power:12,health:125,bio:'For centuries, Elephant protected the ancient lands through patience and strength. He enters the King’s Tournament to prove that true power comes from discipline, not rage.',moves:[['Earth Stomp','down,forward,light'],['Tusk Charge','down,forward,heavy'],['Stone Hide','down,back,light'],['Stampede','forward,down,forward,heavy'],['Titan’s Wrath','down,forward,down,forward,special']]},
 {id:'tiger',name:'Tiger',title:'The Silent Hunter',emoji:'🐅',style:'Rushdown',color:'#d8892d',speed:4.8,power:9,health:100,bio:'Once feared as the deadliest predator in the eastern forests, Tiger believes speed and precision are the only paths to victory. He fights to reclaim his title as nature’s greatest hunter.',moves:[['Pounce','down,forward,light'],['Razor Claws','down,forward,heavy'],['Predator Roar','down,back,light'],['Savage Rush','forward,down,forward,heavy'],['King’s Judgment','down,forward,down,forward,special']]},
 {id:'mantis',name:'Mantis Shrimp',title:'The Ocean’s Fist',emoji:'🦐',style:'Counter / Burst',color:'#4dc9c1',speed:5.2,power:11,health:88,bio:'Small enough to be overlooked, powerful enough to shatter shells with a single strike. Mantis Shrimp enters the tournament to prove that size has never defined a king.',moves:[['Flash Jab','down,forward,light'],['Pressure Wave','down,forward,heavy'],['Counter Shell','down,back,light'],['Rapid Barrage','forward,down,forward,heavy'],['Ocean Breaker','down,forward,down,forward,special']]},
 {id:'wolf',name:'Wolf',title:'The Alpha Without a Pack',emoji:'🐺',style:'Mobility',color:'#9ba5ae',speed:5.0,power:8.5,health:96,bio:'After losing his pack in a brutal territorial war, Wolf wanders alone. Winning the tournament is his chance to become the leader he was always meant to be.',moves:[['Shadow Dash','down,forward,light'],['Pack Assault','down,forward,heavy'],['Lunar Howl','down,back,light'],['Moon Fang','forward,down,forward,heavy'],['Alpha Frenzy','down,forward,down,forward,special']]},
 {id:'eagle',name:'Harpy Eagle',title:'The Sky Sovereign',emoji:'🦅',style:'Air Control',color:'#8b6d42',speed:4.5,power:9.5,health:98,bio:'The ruler of the highest peaks has never known defeat in the skies. Harpy Eagle descends only when challenged by those bold enough to claim the throne.',moves:[['Sky Dive','down,forward,light'],['Wing Hurricane','down,forward,heavy'],['Talon Grab','down,back,light'],['Feather Storm','forward,down,forward,heavy'],['Judgment From Above','down,forward,down,forward,special']]},
 {id:'raccoon',name:'Raccoon',title:'The Street Survivor',emoji:'🦝',style:'Trickster',color:'#6c7478',speed:4.7,power:7.8,health:92,bio:'Raised in forgotten alleyways and abandoned cities, Raccoon learned that survival means using whatever the world throws away. Every trick is fair game.',moves:[['Trash Toss','down,forward,light'],['Pocket Sand','down,forward,heavy'],['Dumpster Dive','down,back,light'],['Rabid Rush','forward,down,forward,heavy'],['Garbage Day','down,forward,down,forward,special']]},
 {id:'gorilla',name:'Gorilla',title:'The Animal King',emoji:'🦍',style:'Final Boss',color:'#4f4b45',speed:3.4,power:14,health:145,bio:'Long before the tournament existed, Gorilla defeated every challenger who dared oppose him. He does not seek glory, revenge, or recognition. He simply waits for someone worthy enough to take his crown.',moves:[['Ground Pound','down,forward,light'],['Boulder Toss','down,forward,heavy'],['Primal Rage','down,back,light'],['Mountain Breaker','forward,down,forward,heavy'],['King of the Mountain','down,forward,down,forward,special']]}
];

const defaults = {
 keyboard:{left:'KeyA',right:'KeyD',jump:'KeyW',down:'KeyS',light:'KeyJ',heavy:'KeyK',special:'KeyI',grab:'KeyO',pause:'Escape'},
 controller:{left:'Axis 0 -',right:'Axis 0 +',jump:'Button 0',down:'Axis 1 +',light:'Button 2',heavy:'Button 3',special:'Button 1',grab:'Button 5',pause:'Button 9'},
 difficulty:'normal'
};
let settings = JSON.parse(localStorage.getItem('ak-settings')||'null') || structuredClone(defaults);
let unlocked = JSON.parse(localStorage.getItem('ak-unlocked')||'null') || ['elephant'];
let mode='tournament', selected='elephant', running=false, paused=false, last=0, roundTime=99, gameOver=false, currentEnemyIndex=1;
let bindTarget=null, settingsTab='keyboard';
const keys={}, touch={};

function save(){localStorage.setItem('ak-settings',JSON.stringify(settings));localStorage.setItem('ak-unlocked',JSON.stringify(unlocked));}
function show(id){screens.forEach(s=>s.classList.remove('active'));document.getElementById(id).classList.add('active');}
function fighter(id){return fighters.find(f=>f.id===id)}
function prettyKey(code){return code.replace('Key','').replace('Digit','').replace('Arrow','');}

function renderJungle(t=0){
 const w=canvas.width,h=canvas.height;
 let g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#173b29');g.addColorStop(1,'#07130d');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 ctx.fillStyle='#1e4d32';for(let i=0;i<13;i++){let x=(i*117+(t*.01)%140)-80;ctx.beginPath();ctx.arc(x,100+(i%3)*40,120,0,Math.PI*2);ctx.fill()}
 ctx.fillStyle='#33382f';ctx.fillRect(0,h-150,w,150);
 ctx.fillStyle='#5b5d4f';for(let i=0;i<7;i++){let x=80+i*190;ctx.fillRect(x,h-360,70,210);ctx.fillRect(x-25,h-380,120,28)}
 ctx.fillStyle='rgba(220,190,90,.18)';ctx.beginPath();ctx.moveTo(w*.45,0);ctx.lineTo(w*.64,h);ctx.lineTo(w*.76,h);ctx.lineTo(w*.58,0);ctx.fill();
 ctx.fillStyle='#20321f';for(let i=0;i<18;i++){ctx.beginPath();ctx.ellipse((i*83+t*.02)%w,60+(i%4)*40,30,12,.4,0,Math.PI*2);ctx.fill()}
 ctx.fillStyle='#273226';ctx.fillRect(0,h-88,w,88);
}

function renderCharacterGrid(){
 const grid=document.getElementById('characterGrid');grid.innerHTML='';
 fighters.forEach((f,i)=>{
   const locked=mode==='tournament' && !unlocked.includes(f.id);
   const d=document.createElement('div');d.className='character-card'+(selected===f.id?' selected':'')+(locked?' locked':'');
   d.innerHTML=`<div class="portrait">${locked?'❓':f.emoji}</div><strong>${locked?'Locked':f.name}</strong><div>${locked?'Complete the previous journey':f.title}</div>`;
   d.onclick=()=>{if(!locked){selected=f.id;renderCharacterGrid();renderBio()}};
   grid.appendChild(d);
 });
}
function renderBio(){
 const f=fighter(selected);
 document.getElementById('characterBio').innerHTML=`<h3>${f.emoji} ${f.name} — ${f.title}</h3><p>${f.bio}</p><p><strong>Style:</strong> ${f.style}</p><p><strong>Skins:</strong> Default · Skin 1 (15 wins) · Skin 2 (Hard tournament)</p>`;
}
function openCharacterSelect(m){
 mode=m;document.getElementById('characterModeTitle').textContent=m==='tournament'?'Choose Your Tournament Fighter':'Choose Your Practice Fighter';
 if(m==='tournament'&&!unlocked.includes(selected))selected=unlocked[0];
 renderCharacterGrid();renderBio();show('characterScreen');
}

function renderSettings(){
 const c=document.getElementById('settingsContent');c.innerHTML='';
 if(settingsTab==='gameplay'){
   c.innerHTML=`<div class="setting-row"><span>Difficulty</span><select id="difficulty"><option value="easy">Easy</option><option value="normal">Normal</option><option value="hard">Hard</option><option value="champion">Champion</option></select></div>
   <div class="setting-row"><span>Blocking</span><span>Hold back for high/mid · down-back for low</span></div>`;
   c.querySelector('#difficulty').value=settings.difficulty;c.querySelector('#difficulty').onchange=e=>{settings.difficulty=e.target.value;save()};
   return;
 }
 const map=settings[settingsTab];
 Object.keys(map).forEach(action=>{
  const row=document.createElement('div');row.className='setting-row';
  row.innerHTML=`<span>${action[0].toUpperCase()+action.slice(1)}</span><button data-bind="${action}">${settingsTab==='keyboard'?prettyKey(map[action]):map[action]}</button>`;
  row.querySelector('button').onclick=()=>{bindTarget={device:settingsTab,action};row.querySelector('button').textContent='Press input...'};
  c.appendChild(row);
 });
}
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.remove('active'));b.classList.add('active');settingsTab=b.dataset.tab;renderSettings()});

function makePlayer(f,x,side,isCPU=false){
 return {f,x,y:560,vx:0,vy:0,w:f.id==='gorilla'?110:82,h:f.id==='gorilla'?150:125,side,isCPU,health:f.health,maxHealth:f.health,meter:0,attack:0,attackType:null,stun:0,onGround:true,cooldown:0,block:false,crouch:false};
}
let p1,p2,particles=[],projectiles=[];

function startFight(){
 const pf=fighter(selected);
 let enemy;
 if(mode==='tournament'){
   let start=Math.max(1,fighters.findIndex(f=>f.id===selected)+1);
   currentEnemyIndex=Math.min(start,fighters.length-1);
   enemy=fighters[currentEnemyIndex];
 } else enemy=fighters[(fighters.findIndex(f=>f.id===selected)+1)%fighters.length];
 p1=makePlayer(pf,280,1,false);p2=makePlayer(enemy,1000,-1,true);
 roundTime=99;gameOver=false;running=true;paused=false;hud.classList.remove('hidden');overlay.classList.add('hidden');pausePanel.classList.add('hidden');movePanel.classList.add('hidden');
 if(matchMedia('(pointer:coarse)').matches)touchControls.classList.remove('hidden');
 showNone();updateHUD();last=performance.now();requestAnimationFrame(loop);
}
function showNone(){screens.forEach(s=>s.classList.remove('active'))}
function updateHUD(){
 document.getElementById('p1Name').textContent=p1.f.name;document.getElementById('p2Name').textContent=p2.f.name;
 document.getElementById('p1Health').style.width=(p1.health/p1.maxHealth*100)+'%';document.getElementById('p2Health').style.width=(p2.health/p2.maxHealth*100)+'%';
 document.getElementById('p1Meter').style.width=Math.min(100,p1.meter)+'%';document.getElementById('p2Meter').style.width=Math.min(100,p2.meter)+'%';
 document.getElementById('roundTimer').textContent=Math.max(0,Math.ceil(roundTime));
}
function inputActive(action){
 const code=settings.keyboard[action];
 if(keys[code]||touch[action])return true;
 const gp=navigator.getGamepads?.()[0];if(!gp)return false;
 const m=settings.controller[action];
 if(m.startsWith('Button ')){const i=+m.split(' ')[1];return gp.buttons[i]?.pressed}
 if(m==='Axis 0 -')return gp.axes[0]<-.45;if(m==='Axis 0 +')return gp.axes[0]>.45;if(m==='Axis 1 +')return gp.axes[1]>.45;
 return false;
}
function attack(a,type){
 if(a.cooldown>0||a.stun>0)return;
 a.attack=type==='light'?10:type==='heavy'?16:type==='special'?24:14;
 a.attackType=type;a.cooldown=type==='special'?50:28;
}
function controlPlayer(a,b){
 let left=inputActive('left'), right=inputActive('right'), down=inputActive('down');
 a.crouch=down;a.block=false;
 let away=(a.x<b.x)?left:right;
 if(away){a.block=true}
 if(!a.block){if(left)a.vx=-a.f.speed;if(right)a.vx=a.f.speed}
 if(inputActive('jump')&&a.onGround){a.vy=-11;a.onGround=false}
 if(inputActive('light'))attack(a,'light');
 if(inputActive('heavy'))attack(a,'heavy');
 if(inputActive('special')&&a.meter>=25){a.meter-=25;attack(a,'special');if(a.f.id==='raccoon')projectiles.push({x:a.x+a.side*55,y:a.y-60,vx:a.side*7,life:120,owner:a})}
 if(inputActive('grab'))attack(a,'grab');
}
function ai(a,b){
 if(a.stun>0)return;
 let d=b.x-a.x, dist=Math.abs(d), skill={easy:.45,normal:.65,hard:.82,champion:.94}[settings.difficulty];
 if(Math.random()<.02*skill){
   if(dist>150)a.vx=Math.sign(d)*a.f.speed*.8;
   else if(Math.random()<.32){a.vx=-Math.sign(d)*a.f.speed*.5;a.block=true;a.crouch=Math.random()<.4}
   else {let r=Math.random();attack(a,r<.5?'light':r<.82?'heavy':a.meter>=25?'special':'grab')}
 }
 if(Math.random()<.006*skill&&a.onGround){a.vy=-10;a.onGround=false}
}
function hitTest(a,b){
 if(a.attack<=0)return;
 const range=a.attackType==='special'?125:a.attackType==='heavy'?95:75;
 if(Math.abs((a.x+a.side*40)-b.x)<range && Math.abs(a.y-b.y)<90){
   const low=a.attackType==='light'&&a.crouch, overhead=a.attackType==='heavy'&&!a.onGround;
   const correctBlock=b.block && ((low&&b.crouch)||(!low&&!overhead&&!b.crouch));
   if(correctBlock){b.health-=2;b.meter+=5;spawn(b.x,b.y-70,5)}
   else {
     let dmg=(a.attackType==='light'?a.f.power*.55:a.attackType==='heavy'?a.f.power:a.attackType==='special'?a.f.power*1.55:a.f.power*.9);
     b.health-=dmg;b.vx=a.side*(a.attackType==='special'?8:4);b.stun=a.attackType==='special'?28:14;a.meter+=8;spawn(b.x,b.y-70,a.attackType==='special'?18:10);
   }
   a.attack=0;a.attackType=null;
 }
}
function spawn(x,y,n){for(let i=0;i<n;i++)particles.push({x,y,vx:(Math.random()-.5)*8,vy:(Math.random()-.5)*8,life:25})}
function physics(a){
 if(a.stun>0)a.stun--;if(a.cooldown>0)a.cooldown--;if(a.attack>0)a.attack--;
 a.x+=a.vx;a.vx*=.82;a.vy+=.55;a.y+=a.vy;
 if(a.y>=560){a.y=560;a.vy=0;a.onGround=true}
 a.x=Math.max(55,Math.min(1225,a.x));
}
function update(dt){
 if(paused||gameOver)return;
 roundTime-=dt/1000;controlPlayer(p1,p2);ai(p2,p1);
 p1.side=p1.x<p2.x?1:-1;p2.side=-p1.side;
 physics(p1);physics(p2);hitTest(p1,p2);hitTest(p2,p1);
 projectiles.forEach(pr=>{pr.x+=pr.vx;pr.life--;let target=pr.owner===p1?p2:p1;if(Math.abs(pr.x-target.x)<45&&Math.abs(pr.y-(target.y-60))<65){target.health-=10;target.stun=16;pr.life=0;spawn(target.x,target.y-70,12)}});projectiles=projectiles.filter(p=>p.life>0&&p.x>0&&p.x<1280);
 particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.life--});particles=particles.filter(p=>p.life>0);
 if(p1.health<=0||p2.health<=0||roundTime<=0)endFight(p1.health>p2.health);
 updateHUD();
}
function drawFighter(a){
 ctx.save();ctx.translate(a.x,a.y);if(a.side<0)ctx.scale(-1,1);
 if(a.block){ctx.globalAlpha=.75;ctx.fillStyle='#d1b85b';ctx.beginPath();ctx.arc(0,-70,60,0,Math.PI*2);ctx.fill()}
 ctx.fillStyle=a.f.color;ctx.beginPath();ctx.ellipse(0,-65,a.w*.42,a.h*.48,0,0,Math.PI*2);ctx.fill();
 ctx.font=`${a.f.id==='gorilla'?74:62}px serif`;ctx.textAlign='center';ctx.fillText(a.f.emoji,0,-55);
 if(a.attack>0){ctx.strokeStyle='#f2cf5c';ctx.lineWidth=10;ctx.beginPath();ctx.moveTo(15,-78);ctx.lineTo(85,-86);ctx.stroke()}
 ctx.restore();
}
function draw(){
 renderJungle(performance.now());
 ctx.fillStyle='#3d4835';ctx.fillRect(0,590,1280,130);ctx.fillStyle='#776b49';ctx.fillRect(0,590,1280,8);
 drawFighter(p1);drawFighter(p2);
 projectiles.forEach(p=>{ctx.font='38px serif';ctx.fillText('🗑️',p.x,p.y)});
 particles.forEach(p=>{ctx.fillStyle='#f4d65b';ctx.fillRect(p.x,p.y,5,5)});
 if(p1.block)drawBlockHint(p1);if(p2.block)drawBlockHint(p2);
}
function drawBlockHint(a){ctx.fillStyle='#e7d179';ctx.font='18px Georgia';ctx.textAlign='center';ctx.fillText(a.crouch?'LOW BLOCK':'HIGH BLOCK',a.x,a.y-a.h-18)}
function loop(t){if(!running)return;const dt=Math.min(32,t-last);last=t;update(dt);draw();requestAnimationFrame(loop)}
function endFight(win){
 gameOver=true;
 document.getElementById('fightMessage').textContent=win?'VICTORY':'DEFEAT';
 overlay.classList.remove('hidden');
 const btn=document.getElementById('fightContinueBtn');
 btn.onclick=()=>{
   overlay.classList.add('hidden');
   if(mode==='tournament'&&win){
     const defeated=p2.f.id;
     if(!unlocked.includes(defeated)){unlocked.push(defeated);save()}
     if(defeated!=='gorilla'){
       selected=defeated;openCharacterSelect('tournament');
     } else {running=false;hud.classList.add('hidden');touchControls.classList.add('hidden');show('mainMenu')}
   } else {running=false;hud.classList.add('hidden');touchControls.classList.add('hidden');show('mainMenu')}
 };
}

function showMoves(){
 const f=p1?.f||fighter(selected), map=settings.keyboard;
 document.getElementById('moveTitle').textContent=`${f.name} Move List`;
 const labels={down:'↓',forward:'→',back:'←',light:prettyKey(map.light),heavy:prettyKey(map.heavy),special:prettyKey(map.special),grab:prettyKey(map.grab)};
 document.getElementById('moveList').innerHTML=f.moves.map(([n,s])=>`<div class="move-line"><strong>${n}</strong><br>${s.split(',').map(x=>labels[x]||x).join(' + ')}</div>`).join('');
 movePanel.classList.remove('hidden');
}
document.addEventListener('keydown',e=>{
 keys[e.code]=true;
 if(bindTarget?.device==='keyboard'){settings.keyboard[bindTarget.action]=e.code;bindTarget=null;save();renderSettings();return}
 if(running&&e.code===settings.keyboard.pause){paused=!paused;pausePanel.classList.toggle('hidden',!paused)}
});
document.addEventListener('keyup',e=>keys[e.code]=false);
window.addEventListener('gamepadconnected',()=>{});
function pollBind(){
 if(bindTarget?.device==='controller'){
  const gp=navigator.getGamepads?.()[0];
  if(gp){
   gp.buttons.forEach((b,i)=>{if(b.pressed&&bindTarget){settings.controller[bindTarget.action]=`Button ${i}`;bindTarget=null;save();renderSettings()}});
  }
 }
 requestAnimationFrame(pollBind);
}pollBind();

document.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{
 const a=b.dataset.action;
 if(a==='tournament')openCharacterSelect('tournament');
 if(a==='practice')openCharacterSelect('practice');
 if(a==='settings'){show('settingsScreen');renderSettings()}
 if(a==='credits')show('creditsScreen');
 if(a==='back-main')show('mainMenu');
 if(a==='reset-controls'){settings=structuredClone(defaults);save();renderSettings()}
 if(a==='resume'){paused=false;pausePanel.classList.add('hidden')}
 if(a==='show-moves')showMoves();
 if(a==='close-moves')movePanel.classList.add('hidden');
 if(a==='quit-fight'){running=false;paused=false;hud.classList.add('hidden');pausePanel.classList.add('hidden');touchControls.classList.add('hidden');show('mainMenu')}
});
document.getElementById('startFightBtn').onclick=startFight;
document.querySelectorAll('[data-touch]').forEach(b=>{
 const a=b.dataset.touch;
 const on=e=>{e.preventDefault();touch[a]=true};const off=e=>{e.preventDefault();touch[a]=false};
 b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('pointerleave',off);
});
let load=0;const timer=setInterval(()=>{load+=10+Math.random()*14;document.getElementById('vineFill').style.width=Math.min(100,load)+'%';if(load>=100){clearInterval(timer);setTimeout(()=>show('mainMenu'),300)}},120);
function idle(){if(!running)renderJungle(performance.now());requestAnimationFrame(idle)}idle();
})();
