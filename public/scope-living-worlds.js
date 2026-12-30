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
 let channel=null, joined=false, selectedRole='explorer', assignedTeam=null, lastPresenceKey='', messages=[];
 let currentRunId=null, storyBusy=false;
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

 async function worldApi(payload){
  const client=database();
  if(!client?.functions?.invoke)throw new Error('The Living Worlds service is not available. Please refresh SCOPE.');
  const {data,error}=await client.functions.invoke('scope-living-worlds',{body:payload});
  if(error)throw new Error(error.message||'Could not reach the Living Worlds service.');
  if(data?.error)throw new Error(data.error);
  return data;
 }
 function renderEpisodes(data){
  const box=$('scopeWorldEpisodes');if(!box)return;
  const episodes=Array.isArray(data.episodes)?data.episodes:[];
  const progress=data.progress||{highestUnlockedEpisode:1,completedEpisodes:[]};
  const cards=episodes.map(ep=>{
   const state=ep.completed?'COMPLETED':ep.playable?(data.activeRun&&Number(data.activeRun.episode_number)===Number(ep.episode_number)?'IN PROGRESS':'READY TO PLAY'):(ep.unlocked?'UNLOCKED · CONTENT PREPARING':'LOCKED');
   const action=ep.playable
    ?'<button type="button" class="btn small" data-world-start="'+Number(ep.episode_number)+'">'+(ep.completed?'Replay episode':'Play episode')+'</button>'
    :'';
   return '<article class="scope-world-episode-card"><div class="scope-world-episode-number">EPISODE '+String(ep.episode_number).padStart(2,'0')+'</div><b>'+esc(ep.title)+'</b><p>'+esc(ep.summary||'A new chapter in The Lost City.')+'</p><small>'+state+'</small>'+action+'</article>';
  }).join('');
  const next=Number(progress.highestUnlockedEpisode||1);
  const teaser=next>episodes.length
   ?'<article class="scope-world-episode-card scope-world-episode-next"><div class="scope-world-episode-number">EPISODE '+String(next).padStart(2,'0')+'</div><b>The City Beneath</b><p>Your previous chapter has unlocked this next chapter. Its playable story is being prepared.</p><small>UNLOCKED · COMING SOON</small></article>'
   :'<article class="scope-world-episode-card scope-world-episode-next"><div class="scope-world-episode-number">NEXT CHAPTER</div><b>The City Beneath</b><p>Complete Episode 1 to unlock the next chapter in your personal journey.</p><small>LOCKED</small></article>';
  box.innerHTML='<div class="scope-world-progress"><b>YOUR PERSONAL PROGRESS</b><span>'+((progress.completedEpisodes||[]).length)+' episode(s) completed · Episode '+next+' unlocked</span></div><div class="scope-world-episode-grid">'+(cards||'<div class="scope-world-empty">No episodes are available yet.</div>')+teaser+'</div>';
 }
 async function loadWorldCatalog(){
  const box=$('scopeWorldEpisodes');if(!box)return;
  box.innerHTML='<div class="scope-world-empty">Loading your saved episodes…</div>';
  try{
   const data=await worldApi({action:'catalog'});
   renderEpisodes(data);
   if(data.activeRun){
    const resumed=await worldApi({action:'resume',runId:data.activeRun.run_id});
    currentRunId=resumed.run?.run_id||null;renderStory(resumed);
   }else{currentRunId=null;$('scopeWorldStory')?.classList.add('hidden')}
  }catch(error){
   box.innerHTML='<div class="scope-world-error">'+esc(error.message||'Could not load your saved progress.')+'</div>';
  }
 }
 function renderStory(data){
  const panel=$('scopeWorldStory');if(!panel)return;
  const node=data.node;
  panel.classList.remove('hidden');
  if(data.completed||!node){
   panel.innerHTML='<div class="scope-world-story-finish"><span>✦ EXPEDITION COMPLETE</span><h3>The Door Beneath the Lake</h3><p>'+esc(data.result||'Your expedition has completed the first chapter.')+'</p><p>Your Episode 1 completion has been saved to your SCOPE account. Episode 2 is now unlocked and will become playable when its story is released.</p><button type="button" class="btn small" id="scopeWorldEpisodesRefresh">View episode progress</button></div>';
   panel.querySelector('#scopeWorldEpisodesRefresh')?.addEventListener('click',loadWorldCatalog);
   return;
  }
  currentRunId=data.run?.run_id||currentRunId;
  const choices=(node.choices||[]).map(choice=>'<button type="button" class="btn secondary small scope-world-story-choice" data-world-story-choice="'+esc(choice.id)+'">'+esc(choice.label)+'</button>').join('');
  const progress=Math.round((Number(node.index||0)/4)*100);
  panel.innerHTML='<div class="scope-world-story-head"><span>THE LOST CITY · EPISODE 01</span><b>SCENE '+(Number(node.index)+1)+' OF 4</b></div><div class="scope-world-story-progress"><i style="width:'+progress+'%"></i></div><h3>'+esc(node.title)+'</h3><p class="scope-world-scene">'+esc(node.scene)+'</p><blockquote>'+esc(node.dialogue)+'</blockquote><b class="scope-world-story-prompt">'+esc(node.prompt)+'</b><div class="scope-world-story-choices">'+choices+'</div><small class="scope-world-save-note">Your choices and progress save to your SCOPE account.</small>';
 }
 async function startEpisode(episodeNumber){
  if(storyBusy)return;
  if(!joined){await enter();if(!joined)return}
  storyBusy=true;
  try{
   selectedRole=$('scopeWorldRole')?.value||selectedRole;
   const data=await worldApi({action:'start',episodeNumber,roleId:selectedRole,teamId:assignedTeam?.id||null});
   currentRunId=data.run?.run_id||null;renderStory(data);
  }catch(error){alert(error.message||'Could not start this episode.')}
  finally{storyBusy=false}
 }
 async function chooseStory(choiceId){
  if(storyBusy||!currentRunId)return;
  storyBusy=true;
  const panel=$('scopeWorldStory');panel?.querySelectorAll('button').forEach(b=>b.disabled=true);
  try{
   const data=await worldApi({action:'choose',runId:currentRunId,choiceId});
   if(data.completed){currentRunId=null;await loadWorldCatalog();renderStory(data)}
   else renderStory(data);
  }catch(error){alert(error.message||'Your choice could not be saved.');await loadWorldCatalog()}
  finally{storyBusy=false}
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
  if(joined){render();return}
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
   await loadWorldCatalog();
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
  channel=null;joined=false;assignedTeam=null;messages=[];currentRunId=null;
  if($('scopeWorldEnterBtn')){$('scopeWorldEnterBtn').disabled=false;$('scopeWorldEnterBtn').textContent='Enter the Living World'}
  $('scopeWorldLeaveBtn')?.classList.add('hidden');
  if($('scopeWorldEvents'))$('scopeWorldEvents').innerHTML='<div class="scope-world-empty">Your expedition messages will appear here.</div>';
  render();
 }
 function inject(){
  const section=$('liveSection'); if(!section||$(ROOT_ID))return;
  const bar=section.querySelector('.feed-pref-bar'); if(!bar)return;
  const duo=$('scopeDuoLiveTab'); if(duo&&!$('scopeLivingWorldsTab')){
   const tab=document.createElement('button');tab.type='button';tab.className='feed-pref-pill';tab.id='scopeLivingWorldsTab';tab.textContent='✦ Living Worlds';tab.addEventListener('click',()=>window.scopeSetLiveBrowseMode('worlds'));bar.appendChild(tab);
  }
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
   <div class="scope-world-library"><div class="scope-world-section-title"><span>✦</span><div><b>Choose your world</b><small>Each world has its own characters, story and saved episodes. More worlds will be added as separate adventures.</small></div></div><button type="button" class="scope-world-active-card"><span>THE FIRST WORLD</span><b>✧ The Lost City</b><small>The Door Beneath the Lake · Episode-based live adventure</small><strong>AVAILABLE NOW</strong></button><div class="scope-world-coming-card"><b>More worlds are coming</b><small>New worlds will have independent stories, characters and episode progress.</small></div></div>
   <div class="scope-world-play">
    <div class="scope-world-section-title"><span>01</span><div><b>Choose your character</b><small>Each team needs different roles. If a role is already taken, you will be matched into another team with that same character.</small></div></div>
    <select id="scopeWorldRole" aria-label="Choose your character">${ROLES.map(r=>'<option value="'+r.id+'">'+r.symbol+' '+r.name+' — '+r.desc+'</option>').join('')}</select>
    <div class="scope-world-actions"><button type="button" class="btn" id="scopeWorldEnterBtn">Enter the Living World</button><button type="button" class="btn danger small hidden" id="scopeWorldLeaveBtn">Leave World</button></div>
    <div class="scope-world-status" id="scopeWorldQueueState">Choose a character and enter the world.</div>
    <div class="scope-world-online" id="scopeWorldOnlineCount">0 players in this live world</div>
    <div id="scopeWorldTeam" class="scope-world-team"><div class="scope-world-empty">Your team will appear here when you enter the world.</div></div>
   </div>
   <div class="scope-world-play">
    <div class="scope-world-section-title"><span>02</span><div><b>The Lost City · Episodes</b><small>Choose an available chapter. Your progress belongs to your account, not to a temporary team.</small></div></div>
    <div id="scopeWorldEpisodes"><div class="scope-world-empty">Your saved episodes will appear here.</div></div>
    <div id="scopeWorldStory" class="hidden"></div>
    <div class="scope-world-events-wrap"><b>YOUR TEAM'S LIVE CHAT</b><div id="scopeWorldEvents"><div class="scope-world-empty">Your expedition messages will appear here.</div></div><div class="scope-world-chat"><input id="scopeWorldMessage" maxlength="240" placeholder="Share a clue or idea with your team"><button type="button" class="btn small" id="scopeWorldSend">Send</button></div></div>
   </div>
   <div class="scope-world-play">
    <div class="scope-world-section-title"><span>03</span><div><b>Players in the world</b><small>Characters currently connected to this live session.</small></div></div>
    <div id="scopeWorldRoster" class="scope-world-roster"><div class="scope-world-empty">Be the first to enter this world.</div></div>
    <div class="scope-world-safety">Respect other players. No harassment, explicit content, hate, threats or personal information. Use Report if something is wrong. You can leave at any time or switch back to Solo Live or Duo Live.</div>
   </div>`;
  section.insertBefore(panel,bar.nextSibling);
  panel.querySelector('#scopeWorldEnterBtn').addEventListener('click',enter);
  panel.querySelector('.scope-world-active-card')?.addEventListener('click',()=> $('scopeWorldRole')?.scrollIntoView({behavior:'smooth',block:'center'}));
  panel.addEventListener('click',event=>{const start=event.target.closest('[data-world-start]');if(start)startEpisode(Number(start.dataset.worldStart));const choice=event.target.closest('[data-world-story-choice]');if(choice)chooseStory(choice.dataset.worldStoryChoice)});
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

 const extraStyle=document.createElement('style');
 extraStyle.textContent=`#scopeLivingWorldsPanel .scope-world-episode-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:9px;margin-top:10px}
 #scopeLivingWorldsPanel .scope-world-episode-card{min-width:0;padding:12px;border:1px solid rgba(217,189,128,.35);border-radius:10px;background:#18283e;display:flex;flex-direction:column;align-items:flex-start;gap:7px}
 #scopeLivingWorldsPanel .scope-world-episode-card b{color:#f4dfad;font-family:Georgia,serif;font-size:15px}
 #scopeLivingWorldsPanel .scope-world-episode-card p{color:#d0d9e6;font-size:11px;line-height:1.5;margin:0}
 #scopeLivingWorldsPanel .scope-world-episode-card small{color:#d9bd80;font-size:9px;letter-spacing:.7px;font-weight:800}
 #scopeLivingWorldsPanel .scope-world-episode-number{font-size:9px;letter-spacing:1.3px;color:#b9c7d8}
 #scopeLivingWorldsPanel .scope-world-episode-next{border-style:dashed;background:#131f31}
 #scopeLivingWorldsPanel .scope-world-progress{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;color:#d9bd80;font-size:10px}
 #scopeLivingWorldsPanel .scope-world-progress span{color:#b9c7d8}
 #scopeLivingWorldsPanel #scopeWorldStory{margin-top:12px;padding:14px;border:1px solid #b99755;border-radius:12px;background:linear-gradient(145deg,#1b2d45,#101b2b)}
 #scopeLivingWorldsPanel .scope-world-story-head{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;color:#d9bd80;font-size:9px;letter-spacing:1px}
 #scopeLivingWorldsPanel .scope-world-story-progress{height:4px;background:#34455b;border-radius:5px;margin:10px 0}
 #scopeLivingWorldsPanel .scope-world-story-progress i{display:block;height:100%;background:#d9bd80;border-radius:5px}
 #scopeLivingWorldsPanel #scopeWorldStory h3{font-family:Georgia,serif;color:#f4dfad;font-size:21px;margin:10px 0}
 #scopeLivingWorldsPanel .scope-world-scene{font-size:13px;line-height:1.65;color:#f0f3f8}
 #scopeLivingWorldsPanel #scopeWorldStory blockquote{margin:12px 0;padding:10px 12px;border-left:3px solid #d9bd80;background:#26374c;color:#e2d2a8;font-size:12px;line-height:1.55}
 #scopeLivingWorldsPanel .scope-world-story-prompt{display:block;color:#fff;font-size:13px;margin:12px 0 8px}
 #scopeLivingWorldsPanel .scope-world-story-choices{display:grid;grid-template-columns:1fr;gap:8px}
 #scopeLivingWorldsPanel .scope-world-story-choices button{white-space:normal;text-align:left;justify-content:flex-start}
 #scopeLivingWorldsPanel .scope-world-save-note{display:block;color:#9fb2cb;font-size:10px;margin-top:10px}
 #scopeLivingWorldsPanel .scope-world-story-finish{padding:8px 0}
 #scopeLivingWorldsPanel .scope-world-story-finish>span{color:#d9bd80;font-size:10px;letter-spacing:1.5px;font-weight:800}
 #scopeLivingWorldsPanel .scope-world-story-finish p{font-size:12px;line-height:1.6;color:#e0e5ed}
 #scopeLivingWorldsPanel .scope-world-error{padding:12px;border:1px solid #a76c5e;border-radius:8px;color:#ffd4c9;background:#3a2425;font-size:12px}


 #scopeLivingWorldsPanel .scope-world-library{padding:16px;border-bottom:1px solid rgba(217,189,128,.25)}
 #scopeLivingWorldsPanel .scope-world-active-card{display:flex;flex-direction:column;align-items:flex-start;width:100%;padding:15px;border:1px solid #b99755;border-radius:12px;background:linear-gradient(130deg,#243a56,#152238 72%,#302719);color:#fff;text-align:left;gap:6px}
 #scopeLivingWorldsPanel .scope-world-active-card>span{font-size:9px;letter-spacing:1.5px;color:#d9bd80}
 #scopeLivingWorldsPanel .scope-world-active-card>b{font-family:Georgia,serif;font-size:21px;color:#f4dfad}
 #scopeLivingWorldsPanel .scope-world-active-card>small{color:#d0d9e6;font-size:11px}
 #scopeLivingWorldsPanel .scope-world-active-card>strong{color:#d9bd80;font-size:9px;letter-spacing:1px}
 #scopeLivingWorldsPanel .scope-world-coming-card{margin-top:8px;padding:12px;border:1px dashed rgba(217,189,128,.35);border-radius:10px;color:#d9bd80}
 #scopeLivingWorldsPanel .scope-world-coming-card b,#scopeLivingWorldsPanel .scope-world-coming-card small{display:block}
 #scopeLivingWorldsPanel .scope-world-coming-card small{color:#aab7c8;font-size:10px;margin-top:4px}`;
 document.head.appendChild(extraStyle);

 const original=window.scopeSetLiveBrowseMode;
 window.scopeSetLiveBrowseMode=function(mode){
  if(mode==='worlds'){
   if(joined)render();
   const section=$('liveSection');if(!section)return;
   ['scopeSoloLiveControls','liveStageWrap','scopeSoloLiveHeading','activeLivesList','scopeDuelPanel','scopePuzzleArenaPanel'].forEach(id=>$(id)?.classList.add('hidden'));
   $(ROOT_ID)?.classList.remove('hidden');
   ['scopeSoloLiveTab','scopeDuoLiveTab'].forEach(id=>$(id)?.classList.remove('active'));
   $('scopeLivingWorldsTab')?.classList.add('active');
   loadWorldCatalog();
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