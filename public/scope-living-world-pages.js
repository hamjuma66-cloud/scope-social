(function(){
'use strict';
const $=id=>document.getElementById(id);
function getDb(){try{return typeof db!=='undefined'?db:(window.db||null)}catch(_){return window.db||null}}
function getUser(){try{return typeof currentUser!=='undefined'?currentUser:(window.currentUser||null)}catch(_){return window.currentUser||null}}
const episodes=[
 {n:1,title:'The Door Beneath the Lake',subtitle:'The first discovery',question:'The city greeted each new day by facing the horizon. Which symbol opens the submerged door?',answers:['The moon','The rising sun','The leaf'],correct:1,objective:'Find the ancient seal beneath the lake.'},
 {n:2,title:'The Sunken Archive',subtitle:'The records below',question:'The archive says: “I have pages but no voice, a spine but no bones.” What restores the mechanism?',answers:['A book','A compass','A lantern'],correct:0,objective:'Restore the archive mechanism and recover its record.'},
 {n:3,title:'The Heart of the City',subtitle:'The final signal',question:'The beacon needs knowledge, direction and light. Which set completes the circuit?',answers:['Book, compass and lantern','Crown, sword and shield','Shell, feather and stone'],correct:0,objective:'Reach the tower and restore the signal beacon.'}
];
let completed=[],unlocked=1,selected=1,avatar=.5,raf=0,scene=1,started=0,answerChosen=null;
let lwScore=0,lwFinds=[],lwTargets=[],lwKeysBound=false,lwLastTime=0,lwRole='explorer';
const roles=[['explorer','Explorer'],['detective','Detective'],['actor','Actor'],['strategist','Strategist'],['creator','Creator']];
const roleBriefs={
 explorer:'Explorer · Survey the ruins and recover the three hidden artefacts.',
 detective:'Detective · Examine evidence carefully and earn 150 points for each clue.',
 actor:'Actor · Reconstruct the city’s story as you uncover its lost clues.',
 strategist:'Strategist · Plan your route and earn 125 points for each discovery.',
 creator:'Creator · Study the artefacts and earn 125 points for each discovery.'
};
const rolePoints={explorer:100,detective:150,actor:100,strategist:125,creator:125};
function nav(id){
 const worldPages=()=>Array.from(document.querySelectorAll('#dashboard > .scope-view[id^="lw"]'));
 if(id==='live'||id==='liveSection'){
  worldPages().forEach(el=>{el.classList.add('hidden');el.classList.remove('active','scope-route-active');el.style.setProperty('display','none','important')});
  if(typeof window.navigateScope==='function')window.navigateScope('liveSection');
  if(typeof window.scopeSetLiveBrowseMode==='function')window.scopeSetLiveBrowseMode('solo');
  return true;
 }
 const target=$(id);if(!target)return false;
 // Living Worlds screens are full-screen subpages, not registered SCOPE tabs.
 if(typeof window.navigateScope==='function')window.navigateScope('liveSection');
 worldPages().forEach(el=>{el.classList.add('hidden');el.classList.remove('active','scope-route-active');el.style.setProperty('display','none','important')});
 $('liveSection')?.classList.add('hidden');
 $('liveSection')?.style.setProperty('display','none','important');
 target.classList.remove('hidden','scope-route-hidden');
 target.classList.add('active','scope-route-active');
 target.style.setProperty('display','block','important');
 const main=document.querySelector('body.scope-app main');if(main)main.scrollTop=0;
 window.scrollTo?.({top:0,behavior:'instant'});
 return true;
}
function page(id,title,body){
 const dash=$('dashboard');if(!dash)return null;let el=$(id);
 if(!el){el=document.createElement('section');el.id=id;el.className='section scope-view';dash.appendChild(el)}
 el.innerHTML='<div class="lw-page-head"><button type="button" class="lw-back" data-lw-back>← Back</button><div><small>SCOPE ORIGINAL · THE LOST CITY</small><h2>'+title+'</h2></div></div>'+body;
 el.querySelector('[data-lw-back]')?.addEventListener('click',()=>{if(id==='lwGame')stop();nav(id==='lwIntro'?'live':id==='lwEpisodes'?'lwIntro':id==='lwGame'?'lwEpisodes':'lwEpisodes')});
 return el;
}
function build(){
 page('lwIntro','Choose your world',`
  <div class="lw-hero"><div class="lw-orb"></div><div class="lw-ruins"><i></i><i></i><i></i><i></i><i></i></div><div class="lw-water"></div><div class="lw-hero-copy"><small>WORLD 01 · SEASON 01</small><h3>THE LOST CITY</h3><p>A vanished city lies beneath the lake. Choose your character, enter the ruins, investigate clues and uncover the signal that disappeared centuries ago.</p><div class="lw-role-picker"><label for="lwRoleSelect">CHOOSE YOUR CHARACTER</label><select id="lwRoleSelect"><option value="explorer">Explorer</option><option value="detective">Detective</option><option value="actor">Actor</option><option value="strategist">Strategist</option><option value="creator">Creator</option></select><small id="lwRoleBrief">Explorer · Survey the ruins and recover the three hidden artefacts.</small></div><button class="lw-gold" id="lwExplore">Explore episodes →</button></div></div>
  <div class="lw-future"><b>More worlds will be added separately</b><span>Each future world will have its own episodes, characters and independent progress.</span></div>`);
 page('lwEpisodes','The Lost City · Episodes','<p class="lw-sub">Tap an episode to open its own page. Locked episodes can be viewed but cannot be played until the previous episode is completed.</p><div id="lwEpisodeCards" class="lw-episode-grid"></div>');
 page('lwLocked','Episode locked','<div class="lw-lock-scene"><div>🔒</div><h3 id="lwLockedTitle">This episode is locked</h3><p id="lwLockedReason">Complete the previous episode first.</p><button class="lw-gold" id="lwLockedReturn">Return to episodes</button></div>');
 page('lwGame','The Lost City',`
  <div class="lw-game">
   <div class="lw-hud"><div><small id="lwEpisodeLabel">EPISODE 01</small><b id="lwGameTitle">The Door Beneath the Lake</b></div><span id="lwGameState">EXPEDITION ACTIVE</span></div>
   <div class="lw-canvas-wrap"><canvas id="lwCanvas" aria-label="Animated Lost City world"></canvas><div id="lwCaption" class="lw-caption">Explore the ruins and find the ancient seal.</div></div>
   <div class="lw-mission"><div><small>YOUR OBJECTIVE</small><b id="lwMissionText">Search the submerged ruins for three ancient clues.</b></div><div class="lw-score"><small>SCORE</small><strong id="lwScore">0</strong></div></div>
   <div class="lw-progress-track"><span id="lwProgressBar"></span></div>
   <div class="lw-controls"><div><button data-lw-move="-1" aria-label="Move left">◀</button><button data-lw-move="1" aria-label="Move right">▶</button></div><button class="lw-gold" id="lwObjective">◎ Inspect nearby object</button></div>
   <div class="lw-inventory" id="lwInventory"><span>DISCOVERIES</span><b id="lwFindCount">0 / 3 clues</b><small id="lwNearby">Move your character towards a glowing object.</small></div>
   <div id="lwChallenge" class="lw-challenge" hidden></div>
   <div class="lw-game-foot"><span>Character: <b id="lwRoleName">Explorer</b></span><button id="lwGameEpisodes">Episodes</button></div>
  </div>`);
 $('lwExplore')?.addEventListener('click',()=>{loadProgress().then(()=>{renderCards();nav('lwEpisodes')})});
 $('lwLockedReturn')?.addEventListener('click',()=>nav('lwEpisodes'));
 $('lwGameEpisodes')?.addEventListener('click',()=>{stop();nav('lwEpisodes')});
 $('lwObjective')?.addEventListener('click',()=>{if(lwFinds.length===3)challenge();else interactNearby()});
 $('lwRoleSelect')?.addEventListener('change',e=>{lwRole=e.target.value;$('lwRoleBrief').textContent=roleBriefs[lwRole]||'Choose your character.'});
 $('lwGame')?.querySelectorAll('[data-lw-move]').forEach(b=>b.addEventListener('click',()=>moveCharacter(Number(b.dataset.lwMove))));
 $('lwEpisodes')?.querySelector('#lwEpisodeCards')?.addEventListener('click',e=>{const b=e.target.closest('[data-lw-episode]');if(b)openEpisode(Number(b.dataset.lwEpisode))});

 $('lwChallenge')?.addEventListener('click',chooseAnswer);
}
async function loadProgress(){
 const client=getDb(),me=getUser();
 if(!client||!me?.id){completed=[];unlocked=1;return}
 try{const {data,error}=await client.from('scope_living_world_episode_progress').select('episode_number,completed_at').eq('user_id',me.id).eq('world_slug','the-lost-city').order('episode_number',{ascending:true});if(error)throw error;completed=[...new Set((data||[]).map(x=>Number(x.episode_number)))].sort((a,b)=>a-b);unlocked=1;while(completed.includes(unlocked))unlocked++}
 catch(e){console.warn('Living Worlds progress:',e);window.notify?.('Could not sync episode progress. Please check your connection.',true)}
}
function renderCards(){
 const el=$('lwEpisodeCards');if(!el)return;
 el.innerHTML=episodes.map(ep=>{const done=completed.includes(ep.n),locked=ep.n>unlocked;return '<button class="lw-episode '+(locked?'locked':done?'done':'ready')+'" data-lw-episode="'+ep.n+'"><span>EPISODE '+String(ep.n).padStart(2,'0')+'</span><b>'+ep.title+'</b><small>'+ep.subtitle+'</small><em>'+(locked?'🔒 Locked · tap to view':done?'✓ Completed · Replay':'▶ Play episode')+'</em></button>'}).join('');
}
function openEpisode(n){
 const ep=episodes.find(x=>x.n===n);if(!ep)return;selected=n;
 if(n>unlocked){$('lwLockedTitle').textContent='Episode '+String(n).padStart(2,'0')+' · '+ep.title;$('lwLockedReason').textContent='This episode is locked. Complete Episode '+(n-1)+' first. Your progress is saved to your SCOPE account.';nav('lwLocked');return}
 $('lwEpisodeLabel').textContent='EPISODE '+String(n).padStart(2,'0');$('lwGameTitle').textContent=ep.title;lwRole=$('lwRoleSelect')?.value||'explorer';$('lwRoleName').textContent=roles.find(x=>x[0]===lwRole)?.[1]||'Explorer';$('lwObjective').textContent='◎ Inspect nearby object';$('lwGameState').textContent=completed.includes(n)?'REPLAY MODE':'EXPEDITION ACTIVE';$('lwCaption').textContent=ep.objective;$('lwChallenge').hidden=true;$('lwChallenge').innerHTML='';avatar=.5;lwScore=0;lwFinds=[];lwTargets=[{id:'seal',x:.22,label:'Ancient seal',detail:'A circular stone seal with five carved symbols. The rising sun is worn smooth.'},{id:'tablet',x:.51,label:'Stone tablet',detail:'A waterlogged inscription: “The city greets the horizon before it wakes.”'},{id:'crystal',x:.79,label:'Luminous crystal',detail:'A crystal hums softly. Its light points towards the sealed doorway.'}];updateMission();nav('lwGame');start(n);
}
function challenge(){
 const ep=episodes.find(x=>x.n===selected),box=$('lwChallenge');if(!ep||!box||lwFinds.length!==3)return;
 box.hidden=false;box.innerHTML='<b>EXPEDITION OBJECTIVE</b><p>'+ep.question+'</p><div class="lw-answers">'+ep.answers.map((a,i)=>'<button data-lw-answer="'+i+'">'+a+'</button>').join('')+'</div><div id="lwFeedback">Choose the action that solves the clue.</div>';
}
async function chooseAnswer(e){
 const b=e.target.closest('[data-lw-answer]');if(!b)return;const ep=episodes.find(x=>x.n===selected),idx=Number(b.dataset.lwAnswer),box=$('lwChallenge'),feedback=$('lwFeedback');
 if(idx!==ep.correct){feedback.textContent='The mechanism does not respond. Try another choice.';lwScore=Math.max(0,lwScore-10);updateMission();return}
 box.querySelectorAll('[data-lw-answer]').forEach(x=>x.disabled=true);lwScore+=250;updateMission();feedback.textContent='The ancient mechanism awakens. Your expedition has solved the clue.';
 if(completed.includes(selected)){feedback.textContent='This episode is already complete. You can replay it any time.';return}
 const done=document.createElement('button');done.className='lw-gold';done.textContent='Complete episode and save progress';done.addEventListener('click',saveCompletion);box.appendChild(done);
}
async function saveCompletion(){
 const client=getDb(),me=getUser(),ep=episodes.find(x=>x.n===selected);
 if(!client||!me?.id){window.notify?.('Sign in to save your episode progress.',true);return}
 const button=$('lwChallenge')?.querySelector('.lw-gold');if(button){button.disabled=true;button.textContent='Saving progress…'}
 try{
  const {data,error}=await client.functions.invoke('scope-living-worlds',{body:{action:'complete',episodeNumber:selected,answerIndex:ep.correct}});
  if(error||data?.error)throw new Error(data?.error||error?.message||'Could not save progress');
  if(!completed.includes(selected))completed.push(selected);completed.sort((a,b)=>a-b);unlocked=1;while(completed.includes(unlocked))unlocked++;
  $('lwGameState').textContent='EPISODE COMPLETED';$('lwCaption').textContent='The scene changes. A new path is revealed in the Lost City.';
  if(button){button.textContent='✓ Saved to your SCOPE account';button.disabled=true}
  window.notify?.('Episode '+selected+' completed. The next episode is now unlocked.');
 }catch(err){if(button){button.disabled=false;button.textContent='Retry saving progress'}window.notify?.(err.message||'Progress could not be saved.',true)}
}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0}
function start(n){
 stop();scene=n;started=performance.now();const canvas=$('lwCanvas'),ctx=canvas?.getContext('2d');if(!ctx)return;
 const draw=now=>{
  if(!$('lwGame')?.classList.contains('active')){stop();return}
  const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(2,devicePixelRatio||1);if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
  ctx.setTransform(dpr,0,0,dpr,0,0);const t=(now-started)/1000,pal=n===1?['#355a72','#b1a078','#1b3d50']:n===2?['#315c68','#8ca9a0','#172f46']:['#5c587b','#e2c27c','#252d4b'];
  const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1a2c49');g.addColorStop(.55,pal[0]);g.addColorStop(1,'#142538');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  ctx.fillStyle=pal[1];ctx.globalAlpha=.9;ctx.beginPath();ctx.arc(w*.77,h*.2,24+Math.sin(t)*2,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
  for(let i=0;i<8;i++){const x=i*w/7,ht=h*(.23+(i%3)*.055);ctx.fillStyle=i%2?'#263e50':'#20374a';ctx.fillRect(x,h*.56-ht,w*.06,ht);ctx.fillRect(x-w*.012,h*.56-ht-8,w*.085,10);ctx.fillStyle='#d4bc8c';ctx.fillRect(x+w*.02,h*.56-ht+12,4,ht*.45)}
  ctx.fillStyle='#19394c';ctx.beginPath();ctx.moveTo(0,h*.55);for(let x=0;x<=w;x+=7)ctx.lineTo(x,h*.55+Math.sin(x*.027+t*1.4)*5);ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.fill();
  for(let j=0;j<3;j++){ctx.beginPath();for(let x=0;x<=w;x+=5){const y=h*(.67+j*.085)+Math.sin(x*.035+t*(1+j*.1)+j)*4;x?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.strokeStyle='rgba(157,215,216,'+(.28-j*.05)+')';ctx.lineWidth=2;ctx.stroke()}
  for(let i=0;i<22;i++){const x=(i*71+t*(i%2?9:-8)+w*3)%(w||1),y=h*(.36+(i*13%45)/100)+Math.sin(t+i)*6;ctx.fillStyle='rgba(241,219,164,'+(.2+.25*Math.abs(Math.sin(t+i)))+')';ctx.beginPath();ctx.arc(x,y,1.2+i%2,0,Math.PI*2);ctx.fill()}
  const px=w*avatar,py=h*.78+Math.sin(t*3)*2;ctx.fillStyle='#09182788';ctx.beginPath();ctx.ellipse(px,py+7,19,6,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#e0c28b';ctx.beginPath();ctx.arc(px,py-34,9,0,Math.PI*2);ctx.fill();ctx.fillStyle='#344b5d';ctx.fillRect(px-8,py-25,16,25);ctx.strokeStyle='#e0c28b';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(px-4,py);ctx.lineTo(px-8+Math.sin(t*7)*4,py+11);ctx.moveTo(px+4,py);ctx.lineTo(px+8-Math.sin(t*7)*4,py+11);ctx.stroke();
  ctx.fillStyle='#f1dba5';ctx.font='10px system-ui';ctx.fillText('YOUR CHARACTER',Math.max(5,px-43),py+26);raf=requestAnimationFrame(draw)
 };raf=requestAnimationFrame(draw)
}
function hidePuzzleTab(){
 const remove=()=>{$('scopePuzzleLiveTab')?.remove();document.querySelectorAll('#liveSection [data-live-mode="puzzle"],#liveSection button').forEach(b=>{if(/puzzle arena/i.test(b.textContent||''))b.remove()});$('scopePuzzleArenaPanel')?.classList.add('hidden')};
 remove();const mo=new MutationObserver(remove);mo.observe($('liveSection')||document.body,{childList:true,subtree:true});
}

const lwStyle=document.createElement('style');
lwStyle.textContent=`
#lwIntro,#lwEpisodes,#lwLocked,#lwGame{background:#14283d;color:#f8f4e9;min-height:100%;padding:12px;overflow:auto}
.lw-page-head{display:flex;align-items:center;gap:12px;margin-bottom:14px}.lw-page-head>div{min-width:0}.lw-page-head small{font-size:9px;letter-spacing:1.4px;color:#f0d28f}.lw-page-head h2{font:700 19px Georgia,serif;color:#fff0c7;margin:4px 0}
.lw-back,.lw-game-foot button{border:1px solid #9d8a69;background:#334f68;color:#fff;border-radius:9px;padding:9px 12px}
.lw-hero{position:relative;min-height:390px;border:1px solid #c4a66a;border-radius:18px;overflow:hidden;background:linear-gradient(#243c5d,#668b9b 54%,#23495a 55%,#122c40)}
.lw-orb{position:absolute;right:17%;top:12%;width:58px;height:58px;border-radius:50%;background:#f7e2ad;box-shadow:0 0 55px 18px #edce8c66;animation:lwGlow 4s ease-in-out infinite}
.lw-ruins{position:absolute;inset:23% 0 35%;display:flex;align-items:flex-end;justify-content:space-around}.lw-ruins i{width:11%;height:72%;background:linear-gradient(90deg,#20374a,#b5a27e,#344a5a);clip-path:polygon(15% 0,85% 0,100% 100%,0 100%)}.lw-ruins i:nth-child(2){height:95%}.lw-ruins i:nth-child(3){height:83%}.lw-ruins i:nth-child(4){height:91%}
.lw-water{position:absolute;left:-10%;right:-10%;bottom:0;height:39%;background:repeating-linear-gradient(174deg,#315d70 0 3px,#23495f 4px 9px,#396579 10px 12px);animation:lwWater 5s ease-in-out infinite}
.lw-hero-copy{position:absolute;z-index:2;left:14px;right:14px;bottom:18px;padding:15px;border-radius:13px;background:linear-gradient(90deg,#14283df2,#14283dce);border:1px solid #e2c88d88}.lw-hero-copy small{color:#f5d996;letter-spacing:1.3px;font-size:9px}.lw-hero-copy h3{font:700 27px Georgia,serif;color:#fff0c7;margin:7px 0}.lw-hero-copy p{font-size:13px;line-height:1.5;color:#fff;margin:0 0 12px}
.lw-gold{border:1px solid #f1d391;border-radius:10px;padding:11px 15px;background:linear-gradient(120deg,#f3dca7,#bd9451);color:#1a2c40;font-weight:900}
.lw-future{display:flex;flex-direction:column;gap:5px;padding:14px;margin-top:12px;border:1px dashed #b99d69;border-radius:12px;color:#ffedc3}.lw-future span,.lw-sub{font-size:12px;line-height:1.5;color:#edf1f6}
.lw-episode-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.lw-episode{min-height:150px;display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-end;gap:7px;text-align:left;padding:12px;border:1px solid #c2a66e;border-radius:13px;color:#fff;background:linear-gradient(150deg,#4c6d80,#1c3b55 65%,#4b3b2b);position:relative;overflow:hidden}
.lw-episode:before{content:'';position:absolute;inset:0;background:radial-gradient(circle at 78% 18%,#f3d89555,transparent 35%);pointer-events:none}.lw-episode>*{position:relative}.lw-episode span{font-size:9px;letter-spacing:1.2px;color:#ffe2a0}.lw-episode b{font:700 15px Georgia,serif;color:#fff}.lw-episode small{font-size:10px;color:#e4eaf1}.lw-episode em{font-size:10px;color:#ffe2a0;font-style:normal}.lw-episode.locked{background:linear-gradient(145deg,#536373,#34495c);border-color:#a8b8c5}.lw-episode.done{border-color:#9bd2a8}
.lw-lock-scene{min-height:300px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:22px;border:1px solid #c2a66e;border-radius:16px;background:radial-gradient(circle at 50% 18%,#678496,#29465d 60%,#172e43)}.lw-lock-scene>div{font-size:52px}.lw-lock-scene h3{font:700 22px Georgia,serif;color:#fff0c7}.lw-lock-scene p{color:#fff;line-height:1.5}
.lw-game{border:1px solid #c2a66e;border-radius:14px;overflow:hidden;background:#203b52}.lw-hud{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:11px;background:#38566d}.lw-hud small{display:block;color:#ffe1a1;font-size:9px;letter-spacing:1px}.lw-hud b{display:block;color:#fff;font:700 15px Georgia,serif;margin-top:4px}.lw-hud span{font-size:9px;color:#c8f0d2;border:1px solid #a3d4af;border-radius:99px;padding:6px}
.lw-canvas-wrap{position:relative}.lw-canvas-wrap canvas{display:block;width:100%;height:clamp(270px,54vh,480px);background:#294b61}.lw-caption{position:absolute;bottom:10px;left:10px;right:10px;text-align:center;padding:9px;background:#0d2034e8;border:1px solid #e0c17d88;border-radius:9px;color:#fff;font-size:12px}
.lw-mission{display:flex;justify-content:space-between;gap:12px;align-items:center;padding:11px 13px 5px;background:#203b52;color:#fff}.lw-mission>div:first-child{display:flex;flex-direction:column;gap:4px;min-width:0}.lw-mission small,.lw-inventory>span{font-size:9px;letter-spacing:1.2px;color:#f3d79c}.lw-mission b{font-size:12px;line-height:1.4}.lw-score{min-width:64px;text-align:center;border:1px solid #c5a66d;border-radius:10px;padding:5px 9px}.lw-score strong{display:block;font-size:20px;color:#ffdf9a}.lw-role-picker{display:grid;gap:7px;max-width:340px;margin:14px auto;text-align:left}.lw-role-picker label{font-size:10px;letter-spacing:1.4px;font-weight:800;color:#f0d99f}.lw-role-picker select{width:100%;padding:11px;border:1px solid #b99755;border-radius:9px;background:#13243a;color:#fff;font:inherit}.lw-role-picker small{color:#e1d2ad;font-size:11px;line-height:1.4}
.lw-progress-track{height:5px;background:#10283b;margin:0 13px 7px;border-radius:9px;overflow:hidden}.lw-progress-track span{display:block;height:100%;width:0;background:linear-gradient(90deg,#c49b55,#ffe3a2);transition:width .25s}.lw-inventory{display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px;padding:0 13px 12px;color:#fff}.lw-inventory b{font-size:11px;color:#ffe2a0}.lw-inventory small{width:100%;font-size:10px;color:#d9e4ec}.lw-controls{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:12px}.lw-controls>div{display:flex;gap:8px}.lw-controls [data-lw-move]{width:48px;height:44px;border:1px solid #b5c2ce;border-radius:10px;background:#536f83;color:#fff;font-size:18px}
.lw-challenge{padding:14px;margin:0 12px 12px;border:1px solid #d9bd80;border-radius:12px;background:#35556c;color:#fff}.lw-challenge>b{color:#ffe2a0;font-size:10px;letter-spacing:1px}.lw-challenge p{font-size:13px;line-height:1.5}.lw-answers{display:grid;gap:8px}.lw-answers button{padding:11px;border:1px solid #b5c2ce;border-radius:9px;background:#526e83;color:#fff;text-align:left}.lw-challenge #lwFeedback{font-size:12px;color:#ffe2a0;margin-top:9px}
.lw-game-foot{display:flex;justify-content:space-between;align-items:center;padding:10px 12px;color:#fff;font-size:11px;border-top:1px solid #ffffff22}
@keyframes lwWater{0%,100%{transform:translateX(-2%) translateY(0)}50%{transform:translateX(2%) translateY(4px)}}@keyframes lwGlow{0%,100%{box-shadow:0 0 38px 13px #edce8c55}50%{box-shadow:0 0 65px 25px #edce8c99}}
@media(max-width:420px){.lw-episode-grid{grid-template-columns:1fr}.lw-episode{min-height:125px}.lw-hero{min-height:360px}.lw-hud{align-items:flex-start;flex-direction:column}}
@media(prefers-reduced-motion:reduce){.lw-orb,.lw-water{animation:none!important}}
`;
document.head.appendChild(lwStyle);


function updateMission(){
 const score=$('lwScore'),count=$('lwFindCount'),bar=$('lwProgressBar'),mission=$('lwMissionText');
 if(score)score.textContent=String(lwScore);
 if(count)count.textContent=lwFinds.length+' / 3 clues';
 if(bar)bar.style.width=(lwFinds.length/3*100)+'%';
 if(mission){const goals={explorer:'Survey the submerged ruins',detective:'Investigate every piece of evidence',actor:'Reconstruct the lost city’s story',strategist:'Plan your route through the ruins',creator:'Study the city’s ancient artefacts'};mission.textContent=lwFinds.length===3?'All clues recovered. Return to the ancient seal and solve its riddle.':(goals[lwRole]||'Explore the ruins')+' · inspect '+(3-lwFinds.length)+' remaining clue'+(3-lwFinds.length===1?'':'s')+'.'}
}
function moveCharacter(dir){
 avatar=Math.max(.08,Math.min(.92,avatar+dir*.055));
 const near=nearestTarget();
 $('lwNearby').textContent=near&&near.distance<.15?(lwFinds.includes(near.target.id)?near.target.label+' — already recorded':'Nearby: '+near.target.label+' · tap INSPECT'):'Move towards the glowing clues.';
 $('lwCaption').textContent=near&&near.distance<.15?'You are close to '+near.target.label+'. Inspect it to investigate.':'You wade through the flooded avenue. Watch for golden lights.';
}
function nearestTarget(){
 let best=null;
 lwTargets.forEach(target=>{if(lwFinds.includes(target.id))return;const distance=Math.abs(avatar-target.x);if(!best||distance<best.distance)best={target,distance}});
 return best;
}
function interactNearby(){
 const near=nearestTarget();
 if(!near||near.distance>.17){
  $('lwCaption').textContent='Nothing close enough to inspect. Move left or right to approach a golden clue.';
  $('lwNearby').textContent='No clue within reach.';return;
 }
 const {target}=near;lwFinds.push(target.id);
 const bonus=rolePoints[lwRole]||100;lwScore+=bonus;updateMission();
 $('lwCaption').textContent=target.label+': '+target.detail;
 $('lwNearby').textContent='✓ '+target.label+' added to your expedition journal.';
 if(lwFinds.length===3){
  $('lwCaption').textContent='All three clues are recorded. The ancient door is ready. Inspect objective to solve its riddle.';
  $('lwNearby').textContent='✓ All clues found. Open the expedition challenge.';
  $('lwObjective').textContent='✦ Solve the ancient seal';
  // Objective clicks route to the challenge after all three clues are found.
 }
}
function start(n){
 stop();scene=n;started=performance.now();const canvas=$('lwCanvas'),ctx=canvas?.getContext('2d');if(!ctx)return;
 if(!lwKeysBound){
  lwKeysBound=true;
  document.addEventListener('keydown',e=>{
   if(!$('lwGame')?.classList.contains('active'))return;
   if(['ArrowLeft','a','A'].includes(e.key)){e.preventDefault();moveCharacter(-1)}
   if(['ArrowRight','d','D'].includes(e.key)){e.preventDefault();moveCharacter(1)}
   if(e.key===' '||e.key==='Enter'){e.preventDefault();interactNearby()}
  });
  canvas.addEventListener('pointerdown',e=>{
   if(!$('lwGame')?.classList.contains('active'))return;
   const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width;
   avatar=Math.max(.08,Math.min(.92,x));moveCharacter(0);
  });
 }
 const draw=now=>{
  if(!$('lwGame')?.classList.contains('active')){stop();return}
  const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(2,devicePixelRatio||1);
  if(!w||!h){raf=requestAnimationFrame(draw);return}
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const t=(now-started)/1000,water=ctx.createLinearGradient(0,0,0,h);
  water.addColorStop(0,'#183a56');water.addColorStop(.38,'#286078');water.addColorStop(1,'#071e32');ctx.fillStyle=water;ctx.fillRect(0,0,w,h);
  // Sun shafts through the water
  for(let i=0;i<6;i++){ctx.save();ctx.globalAlpha=.055+Math.sin(t+i)*.018;ctx.fillStyle='#f8e2a9';ctx.beginPath();ctx.moveTo(w*(.08+i*.17),0);ctx.lineTo(w*(.13+i*.17),0);ctx.lineTo(w*(.38+i*.08),h*.73);ctx.lineTo(w*(.28+i*.08),h*.73);ctx.fill();ctx.restore()}
  // Distant city skyline and temple
  ctx.fillStyle='#102e43';ctx.beginPath();ctx.moveTo(0,h*.57);ctx.lineTo(0,h*.39);ctx.lineTo(w*.12,h*.32);ctx.lineTo(w*.2,h*.43);ctx.lineTo(w*.29,h*.28);ctx.lineTo(w*.39,h*.43);ctx.lineTo(w*.5,h*.25);ctx.lineTo(w*.62,h*.42);ctx.lineTo(w*.74,h*.3);ctx.lineTo(w*.88,h*.42);ctx.lineTo(w,h*.34);ctx.lineTo(w,h*.62);ctx.fill();
  const templeX=w*.39,templeY=h*.31,tw=w*.24,th=h*.31;
  ctx.fillStyle='#9b9a7d';ctx.fillRect(templeX,templeY+th*.25,tw,th*.75);
  ctx.fillStyle='#c2b68e';ctx.beginPath();ctx.moveTo(templeX-w*.025,templeY+th*.27);ctx.lineTo(templeX+tw*.5,templeY);ctx.lineTo(templeX+tw+w*.025,templeY+th*.27);ctx.closePath();ctx.fill();
  for(let i=0;i<4;i++){const x=templeX+tw*(.12+i*.23);ctx.fillStyle='#5e7180';ctx.fillRect(x,templeY+th*.34,tw*.1,th*.66);ctx.fillStyle='#d1c39a';ctx.fillRect(x-tw*.02,templeY+th*.31,tw*.14,5)}
  ctx.fillStyle='#071d2d';ctx.fillRect(templeX+tw*.39,templeY+th*.59,tw*.22,th*.41);
  // Foreground stone avenue
  ctx.fillStyle='#263e4b';ctx.beginPath();ctx.moveTo(w*.23,h);ctx.lineTo(w*.39,h*.62);ctx.lineTo(w*.61,h*.62);ctx.lineTo(w*.8,h);ctx.fill();
  ctx.strokeStyle='#a8a17f';ctx.lineWidth=2;for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(w*(.27+i*.11),h);ctx.lineTo(w*(.42+i*.04),h*.64);ctx.stroke()}
  // Columns on either side, with depth
  for(let i=0;i<7;i++){const y=h*(.49+(i%3)*.07),x=i%2?w*(.08+(i*.09)):w*(.84-(i*.07)),scale=.55+(i%3)*.2;ctx.fillStyle='#667d7c';ctx.fillRect(x,y,13*scale,h*.22*scale);ctx.fillStyle='#c3b58d';ctx.fillRect(x-4*scale,y-4*scale,21*scale,7*scale)}
  // Caustic water ripples and floating particles
  for(let j=0;j<7;j++){ctx.beginPath();for(let x=0;x<=w;x+=8){const y=h*(.69+j*.045)+Math.sin(x*.023+t*(.8+j*.04)+j)*3;x?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.strokeStyle='rgba(147,213,218,'+(.12+j*.012)+')';ctx.lineWidth=1.5;ctx.stroke()}
  for(let i=0;i<34;i++){const x=(i*67+t*(i%2?7:-5)+w*4)%(w||1),y=h*(.18+(i*17%69)/100)+Math.sin(t+i)*5;ctx.fillStyle='rgba(255,225,164,'+(.15+.35*Math.abs(Math.sin(t+i)))+')';ctx.beginPath();ctx.arc(x,y,1+i%3*.5,0,Math.PI*2);ctx.fill()}
  // Three discoverable artefacts with pulsing halos
  lwTargets.forEach((o,i)=>{if(lwFinds.includes(o.id))return;const x=w*o.x,y=h*(.59+(i%2)*.035),pulse=1+Math.sin(t*3+i)*.15;ctx.save();ctx.translate(x,y);ctx.globalAlpha=.22;ctx.fillStyle='#ffd779';ctx.beginPath();ctx.arc(0,0,22*pulse,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;ctx.strokeStyle='#ffe5a4';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,10*pulse,0,Math.PI*2);ctx.stroke();ctx.fillStyle=i===0?'#d8bb72':i===1?'#9fd6dc':'#d9f2ef';ctx.shadowColor='#ffe1a0';ctx.shadowBlur=14;ctx.beginPath();if(i===0){ctx.arc(0,0,7,0,Math.PI*2)}else if(i===1){ctx.moveTo(0,-9);ctx.lineTo(8,0);ctx.lineTo(0,9);ctx.lineTo(-8,0);ctx.closePath()}else{ctx.moveTo(0,-9);ctx.lineTo(7,7);ctx.lineTo(-7,7);ctx.closePath()}ctx.fill();ctx.restore()});
  // Player character with animated swimming stride
  const px=w*avatar,py=h*.81+Math.sin(t*3)*2;ctx.fillStyle='#06182799';ctx.beginPath();ctx.ellipse(px,py+8,19,6,0,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#d8bd8b';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(px-5,py-2);ctx.lineTo(px-12+Math.sin(t*7)*5,py+12);ctx.moveTo(px+5,py-2);ctx.lineTo(px+12-Math.sin(t*7)*5,py+12);ctx.stroke();
  ctx.fillStyle='#a9c1c4';ctx.fillRect(px-9,py-29,18,27);ctx.fillStyle='#d9bc91';ctx.beginPath();ctx.arc(px,py-39,10,0,Math.PI*2);ctx.fill();ctx.fillStyle='#233a4b';ctx.fillRect(px-10,py-45,20,7);
  ctx.fillStyle='#f5dfa9';ctx.font='bold 10px system-ui';ctx.textAlign='center';ctx.fillText(lwRole.toUpperCase(),px,py+28);ctx.textAlign='start';
  // Distance cue for closest clue
  const near=nearestTarget();if(near){ctx.fillStyle='#fff0c6';ctx.font='11px system-ui';ctx.fillText('CLUE '+Math.round(near.distance*100)+'m',Math.max(6,Math.min(w-80,px-30)),h*.94)}
  raf=requestAnimationFrame(draw);
 };raf=requestAnimationFrame(draw);
}

function init(){
 if(!$('dashboard'))return;
 build();loadProgress().then(renderCards);
 const old=window.scopeSetLiveBrowseMode;
 window.scopeSetLiveBrowseMode=function(mode){if(mode==='worlds'){loadProgress().then(renderCards);$('scopeLivingWorldsPanel')?.classList.add('hidden');nav('lwIntro');return true}if(mode==='puzzle'){return window.scopeOpenPuzzleArenaPage?.()}return old?.apply(this,arguments)};
 const oldNav=window.navigateScope;
 if(typeof oldNav==='function'&&!oldNav.__lwPageExit){const wrap=function(id){if(!String(id).startsWith('lw'))stop();return oldNav.apply(this,arguments)};wrap.__lwPageExit=true;window.navigateScope=wrap}
 hidePuzzleTab();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
