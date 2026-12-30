/* SCOPE LIVING WORLDS — live shared story and role matchmaking */
(function(){
 'use strict';
 const ROOT_ID='scopeLivingWorldsPanel';
 const ROLES=[
  {id:'explorer',name:'Explorer',symbol:'✧',desc:'Search the Lost City and uncover hidden places.'},
  {id:'detective',name:'Detective',symbol:'⌕',desc:'Connect clues and reveal what really happened.'},
  {id:'actor',name:'Actor',symbol:'◈',desc:'Bring characters and story moments to life.'},
  {id:'strategist',name:'Strategist',symbol:'♜',desc:'Guide your team through difficult decisions.'},
  {id:'creator',name:'Creator',symbol:'✦',desc:'Build objects, scenes and new parts of the world.'}
 ];
 const EPISODES=[
  {number:1,title:'The Door Beneath the Lake',subtitle:'The first discovery',story:'At the edge of the vanished city, a stone doorway has appeared beneath the water. Five symbols glow across its surface. Your expedition must identify the sign that opens the ancient seal.',question:'The five carvings show a moon, a wave, a rising sun, a leaf and a star. The archivist says the city always began its day by greeting the horizon. Which symbol opens the door?',answers:['The moon','The rising sun','The leaf'],correct:1,success:'The seal releases. Water drains from the doorway and a stairway descends into the dark.'},
  {number:2,title:'The Sunken Archive',subtitle:'The records below',story:'Beyond the doorway lies an archive protected from the lake. A brass mechanism is missing one piece, and the city\'s last record is trapped behind it. Your expedition must restore the archive without destroying its memory.',question:'The archive inscription reads: “I have pages but no voice, a spine but no bones, and hold the memory of a city.” What belongs in the empty mechanism?',answers:['A book','A compass','A lantern'],correct:0,success:'The mechanism turns. The archive opens and reveals a map leading to the city\'s central tower.'},
  {number:3,title:'The Heart of the City',subtitle:'The final signal',story:'The map leads your team to a tower above the old city. A signal beacon is silent. Its power source is split between three chambers, and the city will remain hidden unless the beacon is restored.',question:'The tower can only be powered by joining the three things the city protected: knowledge, direction and light. Which set completes the circuit?',answers:['Book, compass and lantern','Crown, sword and shield','Shell, feather and stone'],correct:0,success:'The beacon shines across the lake. The Lost City is revealed, and your expedition completes its first great journey.'}
 ];
 let channel=null, joined=false, selectedRole='explorer', assignedTeam=null, lastPresenceKey='', messages=[], episodeProgress=[], selectedEpisode=1, progressUserId=null, progressLoading=false;
 const $=id=>document.getElementById(id);
 const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function user(){try{return typeof currentUser!=='undefined'?currentUser:null}catch(_){return null}}
 function database(){try{return typeof db!=='undefined'?db:null}catch(_){return null}}
 function nameOf(u){return u?.full_name||u?.name||u?.username||u?.email?.split('@')[0]||'SCOPE member'}
 function participants(){
  if(!channel)return [];
  const state=channel.presenceState?.()||{};
  return Object.entries(state).flatMap(([key,rows])=>(rows||[]).map(row=>({...row,_key:key})))
   .filter(x=>x.user_id&&ROLES.some(r=>r.id===x.role))
   .sort((a,b)=>(Number(a.joined_at)||0)-(Number(b.joined_at)||0)||String(a.user_id).localeCompare(String(b.user_id)));
 }
 // Deterministic role-balanced allocation: one of each character role per team.
 // A repeat role is assigned to the next team that does not already have that role.
 function teamsFrom(list){
  const teams=[];
  for(const member of list){
   let team=teams.find(t=>!t.members.some(m=>m.role===member.role));
   if(!team){team={id:'team-'+(teams.length+1),number:teams.length+1,members:[]};teams.push(team)}
   team.members.push(member);
  }
  return teams;
 }
 function currentAssignment(){
  const me=user(); if(!me)return null;
  const list=participants();
  const teams=teamsFrom(list);
  return teams.find(t=>t.members.some(m=>m.user_id===me.id))||null;
 }
 function render(){
  const panel=$(ROOT_ID); if(!panel)return;
  const list=participants(); assignedTeam=currentAssignment();
  const queue=$('scopeWorldQueueState'), teamBox=$('scopeWorldTeam');
  if(queue)queue.textContent=joined?(assignedTeam?'You are paired in Team '+assignedTeam.number+'. More characters can still join.':'Finding your team…'):'Choose a character and enter the world.';
  if(teamBox){
   if(!joined||!assignedTeam)teamBox.innerHTML='<div class="scope-world-empty">Your team will appear here when you enter the world.</div>';
   else teamBox.innerHTML='<div class="scope-world-team-head"><b>YOUR EXPEDITION · TEAM '+assignedTeam.number+'</b><span>'+assignedTeam.members.length+' member(s)</span></div><div class="scope-world-team-grid">'+ROLES.map(role=>{const member=assignedTeam.members.find(m=>m.role===role.id);return '<div class="scope-world-member '+(member?'is-filled':'is-open')+'"><span class="scope-world-member-symbol">'+role.symbol+'</span><div><b>'+role.name+'</b><small>'+(member?esc(nameOf(member)):'Character still open')+'</small></div></div>'}).join('')+'</div>';
  }
  const count=$('scopeWorldOnlineCount'); if(count)count.textContent=list.length+' player'+(list.length===1?'':'s')+' in this live world';
  const roster=$('scopeWorldRoster'); if(roster)roster.innerHTML=list.length?list.map(p=>{const role=ROLES.find(r=>r.id===p.role);return '<div class="scope-world-roster-item"><span>'+role.symbol+'</span><b>'+esc(nameOf(p))+'</b><small>'+role.name+'</small></div>'}).join(''):'<div class="scope-world-empty">Be the first to enter this world.</div>';
 }
 async function loadEpisodeProgress(){
  const me=user(),client=database();
  if(!me?.id||!client?.from)return;
  if(progressUserId===me.id&&!progressLoading)return;
  progressLoading=true;
  const list=$('scopeWorldEpisodeList');
  if(list)list.innerHTML='<div class="scope-world-empty">Syncing your saved episodes…</div>';
  try{
   const {data,error}=await client.from('scope_living_world_episode_progress').select('episode_number,completed_at').eq('user_id',me.id).eq('world_slug','the-lost-city').order('episode_number',{ascending:true});
   if(error)throw error;
   episodeProgress=Array.isArray(data)?data:[];
   progressUserId=me.id;
   const completed=new Set(episodeProgress.map(x=>Number(x.episode_number)));
   const next=EPISODES.find(x=>!completed.has(x.number));
   selectedEpisode=next?next.number:EPISODES.length;
   renderEpisodes();
  }catch(error){
   if(list)list.innerHTML='<div class="scope-world-empty">Your saved progress could not be loaded. Check your connection and reopen Living Worlds.</div>';
   console.warn('Living Worlds progress:',error);
  }finally{progressLoading=false}
 }
 function unlockedEpisode(){
  const completed=new Set(episodeProgress.map(x=>Number(x.episode_number)));
  let n=1;while(completed.has(n))n++;return n;
 }
 function renderEpisodes(){
  const list=$('scopeWorldEpisodeList');if(!list)return;
  const completed=new Set(episodeProgress.map(x=>Number(x.episode_number)));
  const unlocked=unlockedEpisode();
  list.innerHTML=EPISODES.map(ep=>{
   const done=completed.has(ep.number),locked=ep.number>unlocked;
   return '<button type="button" class="scope-world-episode-card '+(done?'is-complete':locked?'is-locked':'is-open')+(selectedEpisode===ep.number?' is-selected':'')+'" data-world-episode="'+ep.number+'" '+(locked?'disabled':'')+'><span class="scope-world-episode-number">EPISODE '+String(ep.number).padStart(2,'0')+'</span><b>'+esc(ep.title)+'</b><small>'+esc(ep.subtitle)+'</small><em>'+(done?'✓ Completed · Replay':locked?'🔒 Complete the previous episode':'Available · Start episode')+'</em></button>';
  }).join('');
  renderEpisodeStage();
 }
 function renderEpisodeStage(){
  const stage=$('scopeWorldEpisodeStage');if(!stage)return;
  const ep=EPISODES.find(x=>x.number===selectedEpisode);if(!ep)return;
  const done=episodeProgress.some(x=>Number(x.episode_number)===ep.number);
  const locked=ep.number>unlockedEpisode();
  if(locked){stage.innerHTML='<div class="scope-world-empty">This episode is locked. Complete the previous episode first.</div>';return}
  stage.innerHTML='<div class="scope-world-episode-story"><div class="scope-world-episode-kicker">THE LOST CITY · EPISODE '+String(ep.number).padStart(2,'0')+'</div><h3>'+esc(ep.title)+'</h3><p>'+esc(ep.story)+'</p><div class="scope-world-episode-challenge"><b>EXPEDITION CHALLENGE</b><p>'+esc(ep.question)+'</p><div class="scope-world-episode-answers">'+ep.answers.map((a,i)=>'<button type="button" class="btn secondary small" data-world-answer="'+i+'">'+esc(a)+'</button>').join('')+'</div><div id="scopeWorldAnswerFeedback" class="scope-world-answer-feedback">'+(done?'You have already completed this episode. You can replay its story.':'Choose the answer your expedition believes is correct.')+'</div></div>'+(done?'<div class="scope-world-episode-success">✓ Episode completed and saved to your SCOPE account.</div>':'<button type="button" class="btn" id="scopeWorldCompleteEpisode" disabled>Complete episode and save progress</button>')+'</div>';
  stage.dataset.episode=String(ep.number);
  stage.dataset.answerCorrect='false';
  stage.dataset.episodeDone=done?'true':'false';
 }
 async function completeEpisode(){
  const stage=$('scopeWorldEpisodeStage'),ep=EPISODES.find(x=>x.number===selectedEpisode);
  const me=user(),client=database();
  if(!ep||!me?.id||!client?.from)return;
  if(!joined){alert('Enter the live world with your character before completing an episode.');return}
  if(stage?.dataset.answerCorrect!=='true')return;
  if(episodeProgress.some(x=>Number(x.episode_number)===ep.number))return;
  const button=$('scopeWorldCompleteEpisode');if(button){button.disabled=true;button.textContent='Saving progress…'}
  try{
   const {data,error}=await client.functions.invoke('scope-living-worlds',{body:{action:'complete',episodeNumber:ep.number,answerIndex:Number(stage.dataset.selectedAnswer),teamId:assignedTeam?.id||null}});
   if(error||data?.error)throw new Error(data?.error||error?.message||'The server could not save this episode.');
   const savedAt=new Date().toISOString();
   if(!episodeProgress.some(x=>Number(x.episode_number)===ep.number))episodeProgress.push({episode_number:ep.number,completed_at:savedAt});
   postEvent('episode','Completed Episode '+ep.number+': '+ep.title);
   const next=EPISODES.find(x=>x.number===unlockedEpisode());
   selectedEpisode=next?next.number:ep.number;
   renderEpisodes();
  }catch(error){
   if(button){button.disabled=false;button.textContent='Complete episode and save progress'}
   const feedback=$('scopeWorldAnswerFeedback');if(feedback)feedback.textContent='Progress was not saved: '+(error?.message||'Please retry.');
  }
 }
 function postEvent(kind,value){
  if(!channel||!joined||!assignedTeam)return;
  const me=user();
  channel.send({type:'broadcast',event:'world_event',payload:{team_id:assignedTeam.id,kind,value:String(value||'').slice(0,240),user_id:me.id,name:nameOf(me),role:selectedRole,at:Date.now()}});
 }
 function addMessage(payload){
  if(!payload||!assignedTeam||payload.team_id!==assignedTeam.id)return;
  messages.push(payload); if(messages.length>35)messages.shift();
  const box=$('scopeWorldEvents'); if(!box)return;
  box.innerHTML=messages.map(m=>'<div class="scope-world-event"><b>'+esc(m.name)+'</b><small>'+esc(ROLES.find(r=>r.id===m.role)?.name||'Member')+'</small><p>'+esc(m.value)+'</p></div>').join('');
  box.scrollTop=box.scrollHeight;
 }
 async function enter(){
  const me=user(),client=database();
  if(!me?.id||!client?.channel){alert('Please sign in again before entering Living Worlds.');return}
  if(joined){render();loadEpisodeProgress();return}
  selectedRole=$('scopeWorldRole')?.value||selectedRole;
  $('scopeWorldEnterBtn').disabled=true;
  $('scopeWorldEnterBtn').textContent='Connecting…';
  try{
   channel=client.channel('scope-living-worlds-lost-city-season-1',{config:{presence:{key:String(me.id)},broadcast:{self:false}}});
   channel.on('presence',{event:'sync'},render);
   channel.on('broadcast',{event:'world_event'},({payload})=>addMessage(payload));
   await new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(new Error('Connection timed out. Please try again.')),12000);
    channel.subscribe(async status=>{
     if(status==='SUBSCRIBED'){
      clearTimeout(timer);
      try{await channel.track({user_id:me.id,full_name:nameOf(me),role:selectedRole,joined_at:Date.now()});joined=true;resolve()}
      catch(e){clearTimeout(timer);reject(e)}
     }else if(status==='CHANNEL_ERROR'||status==='TIMED_OUT'){clearTimeout(timer);reject(new Error('The live world connection is unavailable right now.'))}
    });
   });
   $('scopeWorldEnterBtn').textContent='You are in the world';
   $('scopeWorldEnterBtn').disabled=false;
   $('scopeWorldLeaveBtn').classList.remove('hidden');
   render();
   loadEpisodeProgress();
  }catch(error){
   if(channel){try{await client.removeChannel(channel)}catch(_){}}
   channel=null;joined=false;
   $('scopeWorldEnterBtn').disabled=false;$('scopeWorldEnterBtn').textContent='Enter the Living World';
   alert(error.message||'Could not enter the world.');
  }
 }
 async function leave(){
  const client=database();
  if(channel&&client){try{await channel.untrack();await client.removeChannel(channel)}catch(error){console.warn('Living Worlds leave:',error)}}
  channel=null;joined=false;assignedTeam=null;messages=[];
  if($('scopeWorldEnterBtn')){$('scopeWorldEnterBtn').disabled=false;$('scopeWorldEnterBtn').textContent='Enter the Living World'}
  $('scopeWorldLeaveBtn')?.classList.add('hidden');
  if($('scopeWorldEvents'))$('scopeWorldEvents').innerHTML='<div class="scope-world-empty">Your expedition messages will appear here.</div>';
  render();
 }
 function inject(){
  const section=$('liveSection'); if(!section)return;
  const bar=section.querySelector('.feed-pref-bar'); if(!bar)return;
  const duo=$('scopeDuoLiveTab'); if(duo&&!$('scopeLivingWorldsTab')){
   const tab=document.createElement('button');tab.type='button';tab.className='feed-pref-pill';tab.id='scopeLivingWorldsTab';tab.textContent='✦ Living Worlds';tab.addEventListener('click',()=>window.scopeSetLiveBrowseMode('worlds'));bar.appendChild(tab);
  }
  // The Live tab bar can be rebuilt independently of this panel.
  // Re-create the entry first, then avoid duplicating the existing panel.
  if($(ROOT_ID))return;
  const panel=document.createElement('section');panel.id=ROOT_ID;panel.className='card hidden';panel.setAttribute('aria-label','SCOPE Living Worlds');
  panel.innerHTML=`
   <div class="scope-world-hero">
    <div class="scope-world-topline"><div class="scope-world-eyebrow">SCOPE ORIGINAL · INTERACTIVE LIVE STORY</div><button type="button" class="scope-world-close" id="scopeWorldClose">← Back to Live</button></div>
    <div class="scope-world-emblem">✧</div>
    <h2>SCOPE LIVING WORLDS</h2>
    <p class="scope-world-tagline">The Lost City</p>
    <p class="scope-world-intro">A world that moves when its people do. Enter as a character, meet your expedition, uncover clues and shape a story together while other members are playing live.</p>
    <div class="scope-world-season"><span>SEASON 01</span><b>THE LOST CITY</b><span>SHARED WORLD · LIVE PLAY</span></div>
   </div>
   <div class="scope-world-library">
    <div class="scope-world-section-title"><span>✦</span><div><b>Choose your world</b><small>Each world will have its own characters, story and saved episodes. More worlds will be added as separate adventures.</small></div></div>
    <button type="button" class="scope-world-active-card"><span>THE FIRST WORLD</span><b>✧ The Lost City</b><small>The Door Beneath the Lake · Three story episodes</small><strong>AVAILABLE NOW · OPEN WORLD</strong></button>
    <div class="scope-world-coming-card"><b>More worlds are being prepared</b><small>Future adventures will have separate episode lists and independent progress.</small></div>
   </div>
   <div class="scope-world-play" id="scopeWorldEpisodes">
    <div class="scope-world-section-title"><span>01</span><div><b>Your Lost City episodes</b><small>Your progress belongs to your SCOPE account, not to a team. Finish an episode to unlock the next; completed episodes stay available to replay.</small></div></div>
    <div id="scopeWorldEpisodeList" class="scope-world-episode-list"><div class="scope-world-empty">Loading your episode progress…</div></div>
    <div id="scopeWorldEpisodeStage" class="scope-world-episode-stage"><div class="scope-world-empty">Choose Episode 1 to begin your expedition.</div></div>
   </div>
   <div class="scope-world-play">
    <div class="scope-world-section-title"><span>02</span><div><b>Choose your character</b><small>Each team needs different roles. If a role is already taken, you will be matched into another team with that same character.</small></div></div>
    <select id="scopeWorldRole" aria-label="Choose your character">${ROLES.map(r=>'<option value="'+r.id+'">'+r.symbol+' '+r.name+' — '+r.desc+'</option>').join('')}</select>
    <div class="scope-world-actions"><button type="button" class="btn" id="scopeWorldEnterBtn">Enter the Living World</button><button type="button" class="btn danger small hidden" id="scopeWorldLeaveBtn">Leave World</button></div>
    <div class="scope-world-status" id="scopeWorldQueueState">Choose a character and enter the world.</div>
    <div class="scope-world-online" id="scopeWorldOnlineCount">0 players in this live world</div>
    <div id="scopeWorldTeam" class="scope-world-team"><div class="scope-world-empty">Your team will appear here when you enter the world.</div></div>
   </div>
   <div class="scope-world-play">
    <div class="scope-world-section-title"><span>03</span><div><b>Expedition discussion</b><small>Share clues and choices with your live team.</small></div></div>
    <div class="scope-world-clue"><span>FIRST DISCOVERY</span><h3>The Door Beneath the Lake</h3><p>At the edge of the vanished city, a stone doorway has appeared beneath the water. Five symbols are carved into its surface. No one knows who opened it — or what is waiting on the other side.</p><div class="scope-world-choice"><button type="button" class="btn secondary small" data-world-choice="Search the shoreline for more symbols">Search the shoreline</button><button type="button" class="btn secondary small" data-world-choice="Investigate the five carved symbols">Investigate the symbols</button><button type="button" class="btn secondary small" data-world-choice="Ask the village archivist about the door">Question the archivist</button></div></div>
    <div class="scope-world-events-wrap"><b>YOUR TEAM'S LIVE STORY</b><div id="scopeWorldEvents"><div class="scope-world-empty">Your expedition messages will appear here.</div></div><div class="scope-world-chat"><input id="scopeWorldMessage" maxlength="240" placeholder="Share a clue or idea with your team"><button type="button" class="btn small" id="scopeWorldSend">Send</button></div></div>
   </div>
   <div class="scope-world-play">
    <div class="scope-world-section-title"><span>04</span><div><b>Players in the world</b><small>Characters currently connected to this live session.</small></div></div>
    <div id="scopeWorldRoster" class="scope-world-roster"><div class="scope-world-empty">Be the first to enter this world.</div></div>
    <div class="scope-world-safety">Respect other players. No harassment, explicit content, hate, threats or personal information. Use Report if something is wrong. You can leave at any time or switch back to Solo Live or Duo Live.</div>
   </div>`;
  section.insertBefore(panel,bar.nextSibling);
  panel.querySelector('#scopeWorldEpisodeList').addEventListener('click',event=>{const button=event.target.closest('[data-world-episode]');if(!button||button.disabled)return;selectedEpisode=Number(button.dataset.worldEpisode);renderEpisodes();});
  panel.querySelector('#scopeWorldEpisodeStage').addEventListener('click',event=>{
   const answer=event.target.closest('[data-world-answer]');
   if(answer){
    const ep=EPISODES.find(x=>x.number===selectedEpisode),feedback=$('scopeWorldAnswerFeedback');
    const correct=Number(answer.dataset.worldAnswer)===ep.correct;
    panel.querySelectorAll('[data-world-answer]').forEach(b=>{b.disabled=true;b.classList.toggle('is-correct',Number(b.dataset.worldAnswer)===ep.correct)});
    const stage=$('scopeWorldEpisodeStage');stage.dataset.answerCorrect=correct?'true':'false';
    stage.dataset.selectedAnswer=String(Number(answer.dataset.worldAnswer));
    if(feedback)feedback.textContent=correct?ep.success:'That answer does not open the next clue. Try the episode again.';
    if(!correct)panel.querySelectorAll('[data-world-answer]').forEach(b=>b.disabled=false);
    const complete=$('scopeWorldCompleteEpisode');if(complete)complete.disabled=!correct;
   }
   if(event.target.closest('#scopeWorldCompleteEpisode'))completeEpisode();
  });
  loadEpisodeProgress();
  panel.querySelector('.scope-world-active-card')?.addEventListener('click',()=> $('scopeWorldEpisodeList')?.scrollIntoView({behavior:'smooth',block:'center'}));
  panel.querySelector('#scopeWorldEnterBtn').addEventListener('click',enter);
  panel.querySelector('#scopeWorldLeaveBtn').addEventListener('click',leave);
  panel.querySelector('#scopeWorldClose').addEventListener('click',()=>window.scopeSetLiveBrowseMode('solo'));
  panel.querySelector('#scopeWorldSend').addEventListener('click',()=>{const input=$('scopeWorldMessage');const value=input?.value.trim();if(value){postEvent('message',value);input.value=''}});
  panel.querySelector('#scopeWorldMessage').addEventListener('keydown',e=>{if(e.key==='Enter')$('scopeWorldSend').click()});
  panel.querySelectorAll('[data-world-choice]').forEach(btn=>btn.addEventListener('click',()=>postEvent('choice',btn.dataset.worldChoice)));
  render();
 }
 const style=document.createElement('style');
 style.textContent=`
 #scopeLivingWorldsPanel{width:100%;max-width:100%;min-width:0;overflow:hidden;padding:0!important;background:#101a2a!important;color:#f7f3e9!important;border:1px solid #b99755!important;border-radius:16px!important}
 #scopeLivingWorldsPanel *{box-sizing:border-box}
 #scopeLivingWorldsPanel .scope-world-hero{position:relative;overflow:hidden;padding:24px 16px 20px;text-align:center;background:radial-gradient(ellipse at 50% 0%,#354767 0%,#17263e 48%,#0b1423 100%);border-bottom:1px solid #b99755}
 #scopeLivingWorldsPanel .scope-world-hero:before,#scopeLivingWorldsPanel .scope-world-hero:after{content:"";position:absolute;width:180px;height:180px;border:1px solid rgba(213,178,104,.18);border-radius:50%;top:30px;left:-110px}
 #scopeLivingWorldsPanel .scope-world-hero:after{left:auto;right:-110px}
 #scopeLivingWorldsPanel .scope-world-topline{display:flex;align-items:center;justify-content:space-between;gap:8px;max-width:680px;margin:0 auto 8px}
 #scopeLivingWorldsPanel .scope-world-eyebrow{font-size:10px;letter-spacing:2px;color:#d9bd80;font-weight:800;text-align:left}
 #scopeLivingWorldsPanel .scope-world-close{border:1px solid #9e8758;background:rgba(8,16,28,.65);color:#f2dfb2;border-radius:18px;padding:6px 10px;font-size:10px;white-space:nowrap}
 #scopeLivingWorldsPanel .scope-world-emblem{font-family:Georgia,serif;font-size:62px;line-height:1.2;color:#d9b86c;text-shadow:0 2px 14px #000}
 #scopeLivingWorldsPanel h2{font-family:Georgia,serif;letter-spacing:2px;font-size:clamp(22px,5vw,34px);color:#e5c77f;margin:4px 0}
 #scopeLivingWorldsPanel .scope-world-tagline{font-family:Georgia,serif;font-size:21px;color:#fff;margin:3px 0 12px}
 #scopeLivingWorldsPanel .scope-world-intro{max-width:560px;margin:0 auto;color:#e0e5ed;font-size:13px;line-height:1.55}
 #scopeLivingWorldsPanel .scope-world-season{display:flex;justify-content:center;align-items:center;gap:10px;flex-wrap:wrap;margin:18px auto 0;color:#d9bd80;font-size:9px;letter-spacing:1.2px}
 #scopeLivingWorldsPanel .scope-world-season b{border:1px solid #b99755;padding:7px 12px;border-radius:4px;color:#fff}
 #scopeLivingWorldsPanel .scope-world-play{padding:16px;border-bottom:1px solid rgba(217,189,128,.25)}
 #scopeLivingWorldsPanel .scope-world-episode-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;margin:10px 0}
 #scopeLivingWorldsPanel .scope-world-episode-card{display:flex;flex-direction:column;align-items:flex-start;gap:5px;min-width:0;padding:11px;border:1px solid #8c754b;border-radius:10px;background:#19283d;color:#f8f2e4;text-align:left}
 #scopeLivingWorldsPanel .scope-world-episode-card.is-selected{outline:2px solid #d9bd80;outline-offset:1px}
 #scopeLivingWorldsPanel .scope-world-episode-card.is-complete{border-color:#6caa87}
 #scopeLivingWorldsPanel .scope-world-episode-card.is-locked{opacity:.48}
 #scopeLivingWorldsPanel .scope-world-episode-number,#scopeLivingWorldsPanel .scope-world-episode-kicker{font-size:9px;letter-spacing:1.2px;color:#d9bd80;font-weight:800}
 #scopeLivingWorldsPanel .scope-world-episode-card b{font-size:12px}
 #scopeLivingWorldsPanel .scope-world-episode-card small{font-size:10px;color:#bdc8d7}
 #scopeLivingWorldsPanel .scope-world-episode-card em{font-size:9px;color:#d9bd80;font-style:normal}
 #scopeLivingWorldsPanel .scope-world-episode-story{padding:13px;border:1px solid #8c754b;border-radius:12px;background:linear-gradient(135deg,#1d3049,#172033 65%,#302719)}
 #scopeLivingWorldsPanel .scope-world-episode-story h3{font-family:Georgia,serif;color:#f0d99f;margin:6px 0}
 #scopeLivingWorldsPanel .scope-world-episode-story>p,#scopeLivingWorldsPanel .scope-world-episode-challenge p{color:#e0e5ed;font-size:13px;line-height:1.55}
 #scopeLivingWorldsPanel .scope-world-episode-challenge{margin-top:12px;padding:11px;border:1px solid rgba(217,189,128,.35);border-radius:9px;background:#101c2c}
 #scopeLivingWorldsPanel .scope-world-episode-challenge>b{font-size:9px;letter-spacing:1.2px;color:#e5c77f}
 #scopeLivingWorldsPanel .scope-world-episode-answers{display:flex;gap:7px;flex-wrap:wrap}
 #scopeLivingWorldsPanel .scope-world-episode-answers button{flex:1 1 120px;white-space:normal}
 #scopeLivingWorldsPanel .scope-world-episode-answers button.is-correct{border-color:#7cc69a;color:#baf0c9}
 #scopeLivingWorldsPanel .scope-world-answer-feedback{margin-top:8px;color:#d9bd80;font-size:11px;line-height:1.45}
 #scopeLivingWorldsPanel .scope-world-episode-success{margin-top:10px;color:#baf0c9;font-size:12px}
 #scopeLivingWorldsPanel .scope-world-section-title{display:flex;gap:11px;align-items:flex-start;margin-bottom:12px}
 #scopeLivingWorldsPanel .scope-world-section-title>span{font-family:Georgia,serif;color:#d9bd80;font-size:21px}
 #scopeLivingWorldsPanel .scope-world-section-title b{display:block;color:#f4dfad;font-family:Georgia,serif;font-size:17px}
 #scopeLivingWorldsPanel .scope-world-section-title small{display:block;color:#c4ccd8;line-height:1.45;margin-top:3px}
 #scopeLivingWorldsPanel select,#scopeLivingWorldsPanel input{width:100%;min-width:0;max-width:100%;padding:11px;border:1px solid #8c754b;border-radius:8px;background:#19283d;color:#fff}
 #scopeLivingWorldsPanel .scope-world-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
 #scopeLivingWorldsPanel .scope-world-status{color:#e5c77f;font-size:12px;margin-top:10px}
 #scopeLivingWorldsPanel .scope-world-online{color:#9fb2cb;font-size:11px;margin-top:5px}
 #scopeLivingWorldsPanel .scope-world-team{margin-top:12px;border:1px solid rgba(217,189,128,.35);border-radius:10px;padding:10px}
 #scopeLivingWorldsPanel .scope-world-team-head{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;color:#e5c77f;font-size:11px;margin-bottom:8px}
 #scopeLivingWorldsPanel .scope-world-team-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:7px}
 #scopeLivingWorldsPanel .scope-world-member{display:flex;align-items:center;gap:8px;padding:9px;border-radius:8px;background:#1c2c42;border:1px solid rgba(217,189,128,.22);min-width:0}
 #scopeLivingWorldsPanel .scope-world-member.is-open{opacity:.65;border-style:dashed}
 #scopeLivingWorldsPanel .scope-world-member-symbol{font-size:20px;color:#e5c77f}
 #scopeLivingWorldsPanel .scope-world-member b,#scopeLivingWorldsPanel .scope-world-member small{display:block;overflow-wrap:anywhere}
 #scopeLivingWorldsPanel .scope-world-member small{font-size:10px;color:#b8c5d6;margin-top:2px}
 #scopeLivingWorldsPanel .scope-world-clue{padding:14px;border:1px solid #8e7548;border-radius:12px;background:linear-gradient(135deg,#1d3049,#172033 65%,#302719)}
 #scopeLivingWorldsPanel .scope-world-clue>span{font-size:9px;letter-spacing:1.6px;color:#e5c77f;font-weight:800}
 #scopeLivingWorldsPanel .scope-world-clue h3{font-family:Georgia,serif;color:#f0d99f;margin:7px 0}
 #scopeLivingWorldsPanel .scope-world-clue p{color:#e0e5ed;font-size:13px;line-height:1.55}
 #scopeLivingWorldsPanel .scope-world-choice{display:flex;gap:7px;flex-wrap:wrap}
 #scopeLivingWorldsPanel .scope-world-choice button{flex:1 1 145px;white-space:normal}
 #scopeLivingWorldsPanel .scope-world-events-wrap{margin-top:14px;padding:12px;border:1px solid rgba(217,189,128,.3);border-radius:10px}
 #scopeLivingWorldsPanel .scope-world-events-wrap>b{font-size:10px;letter-spacing:1.2px;color:#e5c77f}
 #scopeLivingWorldsPanel #scopeWorldEvents{max-height:190px;overflow:auto;margin-top:8px}
 #scopeLivingWorldsPanel .scope-world-event{padding:8px;margin:6px 0;background:#1c2c42;border-radius:8px}
 #scopeLivingWorldsPanel .scope-world-event b{color:#f0d99f;font-size:12px}
 #scopeLivingWorldsPanel .scope-world-event small{margin-left:8px;color:#9fb2cb;font-size:10px}
 #scopeLivingWorldsPanel .scope-world-event p{margin:4px 0 0;font-size:12px;overflow-wrap:anywhere}
 #scopeLivingWorldsPanel .scope-world-chat{display:flex;gap:7px;margin-top:8px}
 #scopeLivingWorldsPanel .scope-world-chat input{flex:1}
 #scopeLivingWorldsPanel .scope-world-roster{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:7px}
 #scopeLivingWorldsPanel .scope-world-roster-item{display:flex;align-items:center;gap:7px;padding:9px;background:#1c2c42;border-radius:8px;min-width:0}
 #scopeLivingWorldsPanel .scope-world-roster-item>span{color:#e5c77f;font-size:18px}
 #scopeLivingWorldsPanel .scope-world-roster-item b{font-size:11px;min-width:0;overflow-wrap:anywhere}
 #scopeLivingWorldsPanel .scope-world-roster-item small{margin-left:auto;color:#b8c5d6;font-size:9px}
 #scopeLivingWorldsPanel .scope-world-empty{color:#aab7c8;font-size:12px;padding:8px}
 #scopeLivingWorldsPanel .scope-world-safety{margin-top:12px;padding:10px;border-radius:8px;background:#18263a;color:#b8c5d6;font-size:11px;line-height:1.5}
 @media(max-width:430px){#scopeLivingWorldsPanel .scope-world-play{padding:12px}#scopeLivingWorldsPanel .scope-world-hero{padding:20px 12px}#scopeLivingWorldsPanel .scope-world-season{gap:6px}}
 `;
 document.head.appendChild(style);
 const extraStyle=document.createElement('style');extraStyle.textContent=`#scopeLivingWorldsPanel .scope-world-library{padding:16px;border-bottom:1px solid rgba(217,189,128,.25)}
 #scopeLivingWorldsPanel .scope-world-active-card{display:flex;flex-direction:column;align-items:flex-start;width:100%;padding:15px;border:1px solid #b99755;border-radius:12px;background:linear-gradient(130deg,#243a56,#152238 72%,#302719);color:#fff;text-align:left;gap:6px}
 #scopeLivingWorldsPanel .scope-world-active-card>span{font-size:9px;letter-spacing:1.5px;color:#d9bd80}
 #scopeLivingWorldsPanel .scope-world-active-card>b{font-family:Georgia,serif;font-size:21px;color:#f4dfad}
 #scopeLivingWorldsPanel .scope-world-active-card>small{color:#d0d9e6;font-size:11px}
 #scopeLivingWorldsPanel .scope-world-active-card>strong{color:#d9bd80;font-size:9px;letter-spacing:1px}
 #scopeLivingWorldsPanel .scope-world-coming-card{margin-top:8px;padding:12px;border:1px dashed rgba(217,189,128,.35);border-radius:10px;color:#d9bd80}
 #scopeLivingWorldsPanel .scope-world-coming-card b,#scopeLivingWorldsPanel .scope-world-coming-card small{display:block}
 #scopeLivingWorldsPanel .scope-world-coming-card small{color:#aab7c8;font-size:10px;margin-top:4px}`;document.head.appendChild(extraStyle);
 const original=window.scopeSetLiveBrowseMode;
 window.scopeSetLiveBrowseMode=function(mode){
  if(mode==='worlds'){
   if(joined)render();
   loadEpisodeProgress();
   const section=$('liveSection');if(!section)return;
   ['scopeSoloLiveControls','liveStageWrap','scopeSoloLiveHeading','activeLivesList','scopeDuelPanel','scopePuzzleArenaPanel'].forEach(id=>$(id)?.classList.add('hidden'));
   $(ROOT_ID)?.classList.remove('hidden');
   ['scopeSoloLiveTab','scopeDuoLiveTab'].forEach(id=>$(id)?.classList.remove('active'));
   $('scopeLivingWorldsTab')?.classList.add('active');
   return;
  }
  if(joined)leave();
  $(ROOT_ID)?.classList.add('hidden');
  $('scopeLivingWorldsTab')?.classList.remove('active');
  if(typeof original==='function')return original.apply(this,arguments);
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',inject,{once:true});
 else inject();
 const observer=new MutationObserver(()=>{if($('liveSection')&&!$('scopeLivingWorldsTab'))inject()});
 observer.observe(document.documentElement,{childList:true,subtree:true});
 const originalNavigate=window.navigateScope;
 if(typeof originalNavigate==='function'&&!originalNavigate.__scopeWorldExitGuard){
  const guardedNavigate=function(target){if(joined&&target!=='live')leave();return originalNavigate.apply(this,arguments)};
  guardedNavigate.__scopeWorldExitGuard=true;
  window.navigateScope=guardedNavigate;
 }
 const originalSwitchFeedView=window.switchFeedView;
 if(typeof originalSwitchFeedView==='function'&&!originalSwitchFeedView.__scopeWorldExitGuard){
  const guardedSwitchFeedView=function(tab){
   if(joined&&tab!=='live')leave();
   return originalSwitchFeedView.apply(this,arguments);
  };
  guardedSwitchFeedView.__scopeWorldExitGuard=true;
  window.switchFeedView=guardedSwitchFeedView;
 }
 window.scopeLivingWorldsLeave=leave;
})();