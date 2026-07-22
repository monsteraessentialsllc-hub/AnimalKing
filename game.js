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
let settings = JSON.parse(localStorage.getItem('ak-settings')||'null') || JSON.parse(JSON.stringify(defaults));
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
 return {f,x,y:560,vx:0,vy:0,w:f.id==='gorilla'?110:82,h:f.id==='gorilla'?150:125,side,isCPU,health:f.health,maxHealth:f.health,meter:0,attack:0,attackType:null,stun:0,onGround:true,cooldown:0,block:false,crouch:false,anim:'idle',animFrame:0,walkCycle:0,hitFlash:0,lastHit:false};
}
let p1,p2,particles=[],projectiles=[],impactRings=[],floatingText=[];
let screenShake=0, hitStop=0, flashFrames=0;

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
 a.attack=type==='light'?10:type==='heavy'?18:type==='special'?28:15;
 a.attackType=type;
 a.anim=type;
 a.animFrame=0;
 a.lastHit=false;
 a.cooldown=type==='special'?58:type==='heavy'?36:30;
 if(type==='heavy')a.vx+=a.side*1.5;
 if(type==='special')a.vx+=a.side*2.5;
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
 if(a.attack<=0||a.lastHit)return;
 const activeWindow=a.attackType==='light'?a.attack<=7:a.attackType==='heavy'?a.attack<=11:a.attackType==='special'?a.attack<=18:a.attack<=9;
 if(!activeWindow)return;
 const range=a.attackType==='special'?145:a.attackType==='heavy'?108:a.attackType==='grab'?78:82;
 const strikeX=a.x+a.side*(a.attackType==='special'?62:44);
 if(Math.abs(strikeX-b.x)<range && Math.abs(a.y-b.y)<100){
   const low=a.attackType==='light'&&a.crouch, overhead=a.attackType==='heavy'&&!a.onGround;
   const correctBlock=b.block && ((low&&b.crouch)||(!low&&!overhead&&!b.crouch));
   a.lastHit=true;
   if(correctBlock){
     b.health-=2;b.meter+=6;
     impact(b.x-a.side*34,b.y-72,'block',7);
     floatingText.push({x:b.x,y:b.y-145,text:'BLOCK',life:35});
     hitStop=3;screenShake=Math.max(screenShake,3);
   } else {
     let dmg=(a.attackType==='light'?a.f.power*.55:a.attackType==='heavy'?a.f.power:a.attackType==='special'?a.f.power*1.65:a.f.power*.92);
     b.health-=dmg;
     b.vx=a.side*(a.attackType==='special'?10:a.attackType==='heavy'?7:4.5);
     b.vy=a.attackType==='special'?-3:b.vy;
     b.stun=a.attackType==='special'?31:a.attackType==='heavy'?22:15;
     b.hitFlash=8;b.anim='hit';b.animFrame=0;
     a.meter+=a.attackType==='special'?12:8;
     impact(b.x-a.side*26,b.y-72,a.attackType,a.attackType==='special'?22:a.attackType==='heavy'?15:10);
     floatingText.push({x:b.x,y:b.y-150,text:a.attackType==='special'?'CRITICAL!':Math.round(dmg),life:42});
     hitStop=a.attackType==='special'?8:a.attackType==='heavy'?5:3;
     screenShake=Math.max(screenShake,a.attackType==='special'?14:a.attackType==='heavy'?8:4);
     flashFrames=a.attackType==='special'?4:0;
   }
 }
}
function impact(x,y,type,n){
 const palette=type==='block'?['#b9e7ff','#f6ffff']:type==='special'?['#fff5a8','#ff8a3d','#ffffff']:type==='heavy'?['#ffd65a','#ffffff','#d6652b']:['#fff4a8','#ffffff'];
 for(let i=0;i<n;i++){
   const ang=Math.random()*Math.PI*2, speed=2+Math.random()*(type==='special'?11:7);
   particles.push({x,y,vx:Math.cos(ang)*speed,vy:Math.sin(ang)*speed,life:18+Math.random()*16,size:2+Math.random()*5,color:palette[i%palette.length]});
 }
 impactRings.push({x,y,r:5,life:type==='special'?18:12,max:type==='special'?60:36,color:palette[0]});
}
function physics(a){
 if(a.stun>0)a.stun--;
 if(a.cooldown>0)a.cooldown--;
 if(a.attack>0)a.attack--;
 if(a.hitFlash>0)a.hitFlash--;
 a.animFrame++;
 if(Math.abs(a.vx)>.5&&a.onGround)a.walkCycle+=Math.abs(a.vx)*.13;
 a.x+=a.vx;
 a.vx*=.82;
 a.vy+=.55;
 a.y+=a.vy;
 if(a.y>=560){a.y=560;a.vy=0;a.onGround=true}else a.onGround=false;
 a.x=Math.max(55,Math.min(1225,a.x));
 if(a.stun>0)a.anim='hit';
 else if(a.attack>0)a.anim=a.attackType;
 else if(a.block)a.anim=a.crouch?'crouchBlock':'block';
 else if(!a.onGround)a.anim='jump';
 else if(a.crouch)a.anim='crouch';
 else if(Math.abs(a.vx)>.35)a.anim='walk';
 else a.anim='idle';
}
function update(dt){
 if(paused||gameOver)return;
 if(hitStop>0){hitStop--;return}
 roundTime-=dt/1000;controlPlayer(p1,p2);ai(p2,p1);
 p1.side=p1.x<p2.x?1:-1;p2.side=-p1.side;
 physics(p1);physics(p2);hitTest(p1,p2);hitTest(p2,p1);
 projectiles.forEach(pr=>{
   pr.x+=pr.vx;pr.life--;
   let target=pr.owner===p1?p2:p1;
   if(Math.abs(pr.x-target.x)<45&&Math.abs(pr.y-(target.y-60))<65){
     target.health-=10;target.stun=16;target.hitFlash=8;target.anim='hit';
     pr.life=0;impact(target.x,target.y-70,'special',14);
     screenShake=Math.max(screenShake,8);hitStop=5;
   }
 });
 projectiles=projectiles.filter(p=>p.life>0&&p.x>0&&p.x<1280);
 particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vx*=.92;p.vy*=.92;p.life--});
 particles=particles.filter(p=>p.life>0);
 impactRings.forEach(r=>{r.r+=(r.max-r.r)*.28;r.life--});
 impactRings=impactRings.filter(r=>r.life>0);
 floatingText.forEach(t=>{t.y-=1.3;t.life--});
 floatingText=floatingText.filter(t=>t.life>0);
 if(screenShake>0)screenShake*=.78;
 if(flashFrames>0)flashFrames--;
 if(p1.health<=0||p2.health<=0||roundTime<=0)endFight(p1.health>p2.health);
 updateHUD();
}
function px(x,y,w,h,c){
 ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
}
function shade(hex,amount){
 const n=parseInt(hex.slice(1),16),r=Math.max(0,Math.min(255,(n>>16)+amount)),g=Math.max(0,Math.min(255,((n>>8)&255)+amount)),b=Math.max(0,Math.min(255,(n&255)+amount));
 return `rgb(${r},${g},${b})`;
}
function limb(x,y,w,h,c,outline='#151915'){
 px(x-2,y-2,w+4,h+4,outline);px(x,y,w,h,c);
}
function spritePose(a){
 const bob=a.anim==='idle'?Math.sin(performance.now()/170)*2:0;
 const walk=Math.sin(a.walkCycle)*7;
 const pose={bob,bodyY:-88,headY:-132,frontArm:0,backArm:0,frontLeg:0,backLeg:0,lean:0,squash:1};
 if(a.anim==='walk'){pose.frontLeg=walk;pose.backLeg=-walk;pose.frontArm=-walk*.65;pose.backArm=walk*.65}
 if(a.anim==='jump'){pose.bodyY=-94;pose.headY=-139;pose.frontLeg=-8;pose.backLeg=8}
 if(a.anim==='crouch'||a.anim==='crouchBlock'){pose.bodyY=-64;pose.headY=-101;pose.squash=.82}
 if(a.anim==='block'||a.anim==='crouchBlock'){pose.frontArm=-24;pose.backArm=-12;pose.lean=-5}
 if(a.anim==='light'){pose.frontArm=44;pose.backArm=-7;pose.lean=4}
 if(a.anim==='heavy'){pose.frontArm=65;pose.backArm=18;pose.lean=10}
 if(a.anim==='special'){pose.frontArm=78;pose.backArm=42;pose.lean=14}
 if(a.anim==='grab'){pose.frontArm=50;pose.backArm=50}
 if(a.anim==='hit'){pose.lean=-16;pose.frontArm=-12;pose.backArm=20}
 return pose;
}
function drawPixelAnimal(a){
 const p=spritePose(a), base=a.f.color, dark=shade(base,-45), light=shade(base,38), outline='#111711';
 ctx.save();ctx.translate(Math.round(a.x),Math.round(a.y+p.bob));if(a.side<0)ctx.scale(-1,1);
 if(a.block){
   ctx.globalAlpha=.45;ctx.strokeStyle='#bde8ff';ctx.lineWidth=5;ctx.beginPath();ctx.arc(8,-78,a.crouch?52:68,-1.15,1.15);ctx.stroke();ctx.globalAlpha=1;
 }
 ctx.translate(p.lean,0);
 const scale = a.f.id === 'gorilla' ? 1.18 : (a.f.id === 'mantis' ? 0.84 : 1);
 ctx.scale(scale,scale*p.squash);
 // shadow
 ctx.globalAlpha=.25;px(-42,-4,84,10,'#000');ctx.globalAlpha=1;
 // back limbs
 limb(-25+p.backLeg,-54,18,50,dark,outline);
 limb(-34+p.backArm*.25,p.bodyY+15+p.backArm*.3,16,48,dark,outline);
 // tail/wings or species silhouette details
 if(a.f.id==='tiger'||a.f.id==='wolf'||a.f.id==='raccoon'){limb(-54,p.bodyY+22,38,12,dark,outline)}
 if(a.f.id==='eagle'){limb(-48,p.bodyY+4,35,54,dark,outline);limb(13,p.bodyY+4,35,54,dark,outline)}
 // body
 limb(-31,p.bodyY,62,70,base,outline);px(-23,p.bodyY+8,46,19,light);
 // front leg
 limb(9+p.frontLeg,-54,18,50,base,outline);
 // head
 limb(-28,p.headY,56,47,base,outline);
 // muzzle / beak / trunk
 if(a.f.id==='elephant'){limb(15,p.headY+19,15,54,light,outline);px(-22,p.headY-9,15,23,dark);px(7,p.headY-9,15,23,dark)}
 else if(a.f.id==='eagle'){px(22,p.headY+16,24,13,'#d9ad3d');px(30,p.headY+25,12,7,'#9d6b24')}
 else if(a.f.id==='mantis'){px(-42,p.headY+11,84,11,light);px(-33,p.headY-9,18,18,'#e96f91');px(15,p.headY-9,18,18,'#5ee4db')}
 else {limb(14,p.headY+20,28,18,light,outline)}
 // ears/horns
 if(a.f.id==='tiger'||a.f.id==='wolf'||a.f.id==='raccoon'){px(-22,p.headY-13,14,16,dark);px(8,p.headY-13,14,16,dark)}
 if(a.f.id==='gorilla'){px(-38,p.headY+8,13,22,dark);px(25,p.headY+8,13,22,dark)}
 // face
 px(-13,p.headY+12,7,7,'#f7e79b');px(8,p.headY+12,7,7,'#f7e79b');px(-10,p.headY+14,3,3,'#161616');px(11,p.headY+14,3,3,'#161616');
 // species markings
 if(a.f.id==='tiger'){for(let i=0;i<3;i++){px(-24+i*18,p.bodyY+12,6,28,dark);px(-20+i*18,p.headY+3,5,16,dark)}}
 if(a.f.id==='raccoon'){px(-26,p.headY+7,52,15,dark);px(-10,p.headY+18,20,7,light)}
 if(a.f.id==='wolf'){px(-22,p.bodyY+44,44,10,light)}
 if(a.f.id==='gorilla'){px(-42,p.bodyY+4,84,25,dark);px(-21,p.bodyY+27,42,35,light)}
 if(a.f.id==='eagle'){px(-19,p.headY-7,38,16,'#e8e2c9')}
 // arms on top; extension changes with attack
 let armReach=p.frontArm;
 limb(20,p.bodyY+13,18+Math.max(0,armReach),18,base,outline);
 limb(-37,p.bodyY+15,18+Math.max(0,p.backArm),18,dark,outline);
 if(a.anim==='special'){
   ctx.globalAlpha=.75;ctx.strokeStyle='#ffe475';ctx.lineWidth=7;ctx.beginPath();ctx.arc(42,-79,48,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;
 }
 if(a.hitFlash>0){ctx.globalCompositeOperation='source-atop';ctx.globalAlpha=.75;px(-70,-175,170,180,'#fff');ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
 ctx.restore();
}
function draw(){
 const sx=screenShake>0?(Math.random()-.5)*screenShake:0, sy=screenShake>0?(Math.random()-.5)*screenShake*.55:0;
 ctx.save();ctx.translate(sx,sy);
 renderJungle(performance.now());
 // pixel stone floor
 px(0,590,1280,130,'#3d4835');px(0,590,1280,8,'#8d8155');
 for(let x=0;x<1280;x+=42){px(x,620+(x%84?18:0),35,6,'#293326')}
 drawPixelAnimal(p1);drawPixelAnimal(p2);
 projectiles.forEach(p=>{px(p.x-13,p.y-13,26,26,'#4b514a');px(p.x-8,p.y-10,6,7,'#d8be66');px(p.x+2,p.y+1,8,8,'#222')});
 impactRings.forEach(r=>{ctx.globalAlpha=r.life/18;ctx.strokeStyle=r.color;ctx.lineWidth=5;ctx.beginPath();ctx.arc(r.x,r.y,r.r,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1});
 particles.forEach(p=>{ctx.globalAlpha=Math.min(1,p.life/12);px(p.x,p.y,p.size||4,p.size||4,p.color||'#f4d65b');ctx.globalAlpha=1});
 floatingText.forEach(t=>{ctx.globalAlpha=Math.min(1,t.life/12);ctx.fillStyle='#fff0a2';ctx.strokeStyle='#25170b';ctx.lineWidth=5;ctx.font='bold 25px monospace';ctx.textAlign='center';ctx.strokeText(t.text,t.x,t.y);ctx.fillText(t.text,t.x,t.y);ctx.globalAlpha=1});
 if(p1.block)drawBlockHint(p1);if(p2.block)drawBlockHint(p2);
 if(flashFrames>0){ctx.globalAlpha=.2;px(0,0,1280,720,'#fff7d0');ctx.globalAlpha=1}
 ctx.restore();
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
 if(a==='reset-controls'){settings=JSON.parse(JSON.stringify(defaults));save();renderSettings()}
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
