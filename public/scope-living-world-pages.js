(function(){
'use strict';
const $=id=>document.getElementById(id);
const episodes=[
 {n:1,title:'The Door Beneath the Lake',subtitle:'The first discovery',question:'The city greeted each new day by facing the horizon. Which symbol opens the submerged door?',answers:['The moon','The rising sun','The leaf'],correct:1,objective:'Find the ancient seal beneath the lake.'},
 {n:2,title:'The Sunken Archive',subtitle:'The records below',question:'The archive says: “I have pages but no voice, a spine but no bones.” What restores the mechanism?',answers:['A book','A compass','A lantern'],correct:0,objective:'Restore the archive mechanism and recover its record.'},
 {n:3,title:'The Heart of the City',subtitle:'The final signal',question:'The beacon needs knowledge, direction and light. Which set completes the circuit?',answers:['Book, compass and lantern','Crown, sword and shield','Shell, feather and stone'],correct:0,objective:'Reach the tower and restore the signal beacon.'}
];
let completed=[],unlocked=1,selected=1,avatar=.5,raf=0,scene=1,started=0,answerChosen=null;
const roles=[['explorer','Explorer'],['detective','Detective'],['actor','Actor'],['strategist','Strategist'],['creator','Creator']];
function nav(id){if(typeof window.navigateScope==='function')window.navigateScope(id)}
function page(id,title,body){
 const dash=$('dashboard');if(!dash)return null;let el=$(id);
 if(!el){el=document.createElement('section');el.id=id;el.className='section scope-view';dash.appendChild(el)}
 el.innerHTML='<div class="lw-page-head"><button type="button" class="lw-back" data-lw-back>← Back</button><div><small>SCOPE ORIGINAL · THE LOST CITY</small><h2>'+title+'</h2></div></div>'+body;
 el.querySelector('[data-lw-back]')?.addEventListener('click',()=>nav(id==='lwEpisodes'?'lwIntro':id==='lwGame'?'lwEpisodes':'lwEpisodes'));
 return el;
}
function build(){
 page('lwIntro','Choose your world',`
  <div class="lw-hero"><div class="lw-orb"></div><div class="lw-ruins"><i></i><i></i><i></i><i></i><i></i></div><div class="lw-water"></div><div class="lw-hero-copy"><small>WORLD 01 · SEASON 01</small><h3>THE LOST CITY</h3><p>A vanished city lies beneath the lake. Enter its animated world, explore its ruins and uncover the signal that disappeared centuries ago.</p><button class="lw-gold" id="lwExplore">Explore episodes →</button></div></div>
  <div class="lw-future"><b>More worlds will be added separately</b><span>Each future world will have its own episodes, characters and independent progress.</span></div>`);
 page('lwEpisodes','The Lost City · Episodes','<p class="lw-sub">Tap an episode to open its own page. Locked episodes can be viewed but cannot be played until the previous episode is completed.</p><div id="lwEpisodeCards" class="lw-episode-grid"></div>');
 page('lwLocked','Episode locked','<div class="lw-lock-scene"><div>🔒</div><h3 id="lwLockedTitle">This episode is locked</h3><p id="lwLockedReason">Complete the previous episode first.</p><button class="lw-gold" id="lwLockedReturn">Return to episodes</button></div>');
 page('lwGame','The Lost City',`
  <div class="lw-game">
   <div class="lw-hud"><div><small id="lwEpisodeLabel">EPISODE 01</small><b id="lwGameTitle">The Door Beneath the Lake</b></div><span id="lwGameState">EXPEDITION ACTIVE</span></div>
   <div class="lw-canvas-wrap"><canvas id="lwCanvas" aria-label="Animated Lost City world"></canvas><div id="lwCaption" class="lw-caption">Explore the ruins and find the ancient seal.</div></div>
   <div class="lw-controls"><div><button data-lw-move="-1" aria-label="Move left">◀</button><button data-lw-move="1" aria-label="Move right">▶</button></div><button class="lw-gold" id="lwObjective">✦ Inspect objective</button></div>
   <div id="lwChallenge" class="lw-challenge" hidden></div>
   <div class="lw-game-foot"><span>Character: <b id="lwRoleName">Explorer</b></span><button id="lwGameEpisodes">Episodes</button></div>
  </div>`);
 $('lwExplore')?.addEventListener('click',()=>{loadProgress().then(()=>{renderCards();nav('lwEpisodes')})});
 $('lwLockedReturn')?.addEventListener('click',()=>nav('lwEpisodes'));
 $('lwGameEpisodes')?.addEventListener('click',()=>{stop();nav('lwEpisodes')});
 $('lwObjective')?.addEventListener('click',challenge);
 $('lwEpisodes')?.querySelector('#lwEpisodeCards')?.addEventListener('click',e=>{const b=e.target.closest('[data-lw-episode]');if(b)openEpisode(Number(b.dataset.lwEpisode))});
 $('lwGame')?.querySelectorAll('[data-lw-move]').forEach(b=>b.addEventListener('click',()=>{avatar=Math.max(.12,Math.min(.88,avatar+Number(b.dataset.lwMove)*.07));$('lwCaption').textContent=avatar<.3?'You discover a carved passage between the pillars.':avatar>.7?'The ancient markings shimmer beneath the water.':'You move deeper into the drowned city.'}));
 $('lwChallenge')?.addEventListener('click',chooseAnswer);
}
async function loadProgress(){
 const client=window.db,me=window.currentUser;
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
 $('lwEpisodeLabel').textContent='EPISODE '+String(n).padStart(2,'0');$('lwGameTitle').textContent=ep.title;$('lwRoleName').textContent=roles.find(x=>x[0]===($('scopeWorldRole')?.value||'explorer'))?.[1]||'Explorer';$('lwGameState').textContent=completed.includes(n)?'REPLAY MODE':'EXPEDITION ACTIVE';$('lwCaption').textContent=ep.objective;$('lwChallenge').hidden=true;$('lwChallenge').innerHTML='';avatar=.5;nav('lwGame');start(n);
}
function challenge(){
 const ep=episodes.find(x=>x.n===selected),box=$('lwChallenge');if(!ep||!box)return;
 box.hidden=false;box.innerHTML='<b>EXPEDITION OBJECTIVE</b><p>'+ep.question+'</p><div class="lw-answers">'+ep.answers.map((a,i)=>'<button data-lw-answer="'+i+'">'+a+'</button>').join('')+'</div><div id="lwFeedback">Choose the action that solves the clue.</div>';
}
async function chooseAnswer(e){
 const b=e.target.closest('[data-lw-answer]');if(!b)return;const ep=episodes.find(x=>x.n===selected),idx=Number(b.dataset.lwAnswer),box=$('lwChallenge'),feedback=$('lwFeedback');
 if(idx!==ep.correct){feedback.textContent='The mechanism does not respond. Try another choice.';return}
 box.querySelectorAll('[data-lw-answer]').forEach(x=>x.disabled=true);feedback.textContent='The ancient mechanism awakens. Your expedition has solved the clue.';
 if(completed.includes(selected)){feedback.textContent='This episode is already complete. You can replay it any time.';return}
 const done=document.createElement('button');done.className='lw-gold';done.textContent='Complete episode and save progress';done.addEventListener('click',saveCompletion);box.appendChild(done);
}
async function saveCompletion(){
 const client=window.db,me=window.currentUser,ep=episodes.find(x=>x.n===selected);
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
  for(let i=0;i<22;i++){const x=(i*71+t*(i%2?9:-8)+w*3)%(w||1),y=h*(.36+(i*13%45)/100)+Math.sin(t+i)*6;ctx.fillStyle='rgba(241,219,164,'+(.2+.25*Math.abs(Math.sin(t+i))+')';ctx.beginPath();ctx.arc(x,y,1.2+i%2,0,Math.PI*2);ctx.fill()}
  const px=w*avatar,py=h*.78+Math.sin(t*3)*2;ctx.fillStyle='#09182788';ctx.beginPath();ctx.ellipse(px,py+7,19,6,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#e0c28b';ctx.beginPath();ctx.arc(px,py-34,9,0,Math.PI*2);ctx.fill();ctx.fillStyle='#344b5d';ctx.fillRect(px-8,py-25,16,25);ctx.strokeStyle='#e0c28b';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(px-4,py);ctx.lineTo(px-8+Math.sin(t*7)*4,py+11);ctx.moveTo(px+4,py);ctx.lineTo(px+8-Math.sin(t*7)*4,py+11);ctx.stroke();
  ctx.fillStyle='#f1dba5';ctx.font='10px system-ui';ctx.fillText('YOUR CHARACTER',Math.max(5,px-43),py+26);raf=requestAnimationFrame(draw)
 };raf=requestAnimationFrame(draw)
}
function hidePuzzleTab(){
 const remove=()=>{$('scopePuzzleLiveTab')?.remove();document.querySelectorAll('#liveSection [data-live-mode="puzzle"],#liveSection button').forEach(b=>{if(/puzzle arena/i.test(b.textContent||''))b.remove()});$('scopePuzzleArenaPanel')?.classList.add('hidden')};
 remove();const mo=new MutationObserver(remove);mo.observe($('liveSection')||document.body,{childList:true,subtree:true});setTimeout(()=>mo.disconnect(),10000);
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
