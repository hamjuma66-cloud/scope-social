(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const leagues = [
    ['Premier League','https://www.premierleague.com/'],['LaLiga','https://www.laliga.com/en-GB'],
    ['Bundesliga','https://www.bundesliga.com/en/bundesliga'],['Serie A','https://www.legaseriea.it/en'],
    ['Ligue 1','https://ligue1.com/'],['UEFA Champions League','https://www.uefa.com/uefachampionsleague/'],
    ['CAF competitions','https://www.cafonline.com/'],['FKF Premier League','https://footballkenya.org/'],['AFCON','https://www.cafonline.com/']
  ];
  const collections = {
    sports:{title:'Sports Center',intro:'Football, leagues, match centres, live coverage and sports stories.',note:'Live video depends on official broadcast rights in each country. SCOPE will only embed or link to authorised streams; it cannot promise every league match is free.',items:[
      ['FIFA+','Selected live football, full-match replays, highlights and documentaries. Availability varies by country and competition.','https://www.plus.fifa.com/','Official football streaming'],
      ['UEFA.tv','Free registration for selected youth, women and futsal live matches, draws, highlights and archive content. Some live content is geo-restricted.','https://www.uefa.tv/','Free account · territory restrictions'],
      ['SuperSport Football','Regional sports coverage and broadcast information. Some content requires a subscription.','https://supersport.com/football','Broadcaster'],
      ['Sofascore Football','Live scores, fixtures, tables and match statistics.','https://www.sofascore.com/football','Scores & statistics'],
      ['ESPN Soccer','Scores, fixtures, tables, news and match coverage.','https://www.espn.com/soccer/scoreboard','Scores & news'],
      ['UEFA Match Calendar','Official match schedules and authorised broadcast partner information for UEFA competitions.','https://www.uefa.com/uefachampionsleague/fixtures/','Official schedule']
    ]},
    movies:{title:'Movie Center',intro:'Discover films, documentaries, classic cinema and freely accessible screenings.',note:'The catalogue prioritises public-domain and openly licensed films. New commercial films are included only where a rights-holder or licensed provider makes them available.',items:[
      ['Internet Archive · Feature Films','A large collection of films. Rights and reuse status vary by individual item; check each title rights information.','https://archive.org/details/feature_films','Free archive · check title rights'],
      ['Library of Congress · National Screening Room','Curated films from the Library of Congress collections, with historical context.','https://www.loc.gov/collections/national-screening-room/','Public collection'],
      ['National Film Board of Canada','Documentaries, animation and films; availability may vary by location and title.','https://www.nfb.ca/','Selected free films'],
      ['Wikimedia Commons · Films','Freely licensed and public-domain film and video files; check each file licence.','https://commons.wikimedia.org/wiki/Category:Films','Open media']
    ]},
    music:{title:'Music Center',intro:'Search music, discover artists and listen through authorised music services.',note:'Mainstream catalogue access depends on each service licensing, account and territory rules. SCOPE will not host or copy copyrighted tracks without permission.',items:[
      ['Jamendo Music','Independent music shared under Creative Commons licences; each track has its own licence terms.','https://www.jamendo.com/','Independent & open-licence music'],
      ['Internet Archive · Audio','A broad archive of audio recordings. Rights and access conditions vary by item.','https://archive.org/details/audio','Audio archive'],
      ['YouTube Music','Search mainstream music and official artist releases through YouTube licensed service. Some features require an account or subscription.','https://music.youtube.com/','Mainstream catalogue'],
      ['Wikimedia Commons · Audio','Openly licensed audio files; check the licence on each file page.','https://commons.wikimedia.org/wiki/Category:Audio_files','Open audio']
    ]},
    culture:{title:'Cultural Center',intro:'Explore living heritage, languages, traditions, oral histories and African stories.',items:[
      ['UNESCO Intangible Cultural Heritage','Traditions, performing arts, rituals, craftsmanship and community heritage from around the world.','https://ich.unesco.org/','Heritage archive'],
      ['National Museums of Kenya','Kenyan heritage, exhibitions, research, museums and heritage sites across the country.','https://nmk.go.ke/','Kenya'],
      ['African Storybook','Open-access African picture storybooks in many African languages.','https://www.africanstorybook.org/','Free stories & languages'],
      ['Google Arts & Culture','Digital exhibitions and cultural collections from institutions worldwide.','https://artsandculture.google.com/','Global exhibitions']
    ]},
    museum:{title:'Museum',intro:'A digital museum for history, art, archaeology, natural history and open collections.',items:[
      ['Kenyan Museum & Heritage Collection','Start with the National Museums of Kenya: Nairobi National Museum, Fort Jesus, Gedi, Lamu and regional heritage sites.','https://nmk.go.ke/museums-and-heritage-sites/','Kenya & East Africa'],
      ['Smithsonian Open Access','Millions of digital collection items; CC0 assets can be reused freely. Check item labels for rights and restrictions.','https://www.si.edu/openaccess','Global · CC0 items'],
      ['The Met Open Access','Hundreds of thousands of public-domain artwork images and collection data under CC0.','https://www.metmuseum.org/hubs/open-access','Art & history · CC0 images'],
      ['Europeana','Cultural heritage collections from European museums, libraries, archives and galleries; rights vary by item.','https://www.europeana.eu/en','World collections'],
      ['Wikimedia Commons','Images, audio and video files with item-level licences and source information.','https://commons.wikimedia.org/','Open media']
    ]}
  };
  function installStyles(){
    if(document.getElementById('scopeTheaterStyles'))return;
    const style=document.createElement('style');style.id='scopeTheaterStyles';
    style.textContent='.scope-theater-hero{padding:18px;margin:0 0 16px;border:1px solid #ead7a4;border-radius:18px;background:linear-gradient(135deg,#fffdf7,#fff)}.scope-theater-hero h1{margin:8px 0}.scope-theater-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:12px;margin:14px 0}.scope-theater-card{display:flex;min-height:150px;flex-direction:column;align-items:flex-start;justify-content:center;gap:9px;padding:18px;border:1px solid #e6d7b4;border-radius:16px;background:#fff;color:#171717;text-align:left;box-shadow:0 3px 12px #1018280b}.scope-theater-card>span{font-size:30px}.scope-theater-card b{font-size:17px}.scope-theater-card small{color:#5d6470;line-height:1.45}.scope-theater-card:active{transform:scale(.99)}.scope-theater-note{margin:12px 0;padding:12px 14px;border-left:4px solid #d4a638;border-radius:8px;background:#fff9e9;color:#343434;line-height:1.55}.scope-theater-sources{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px;margin-top:14px}.scope-theater-source{margin:0!important;min-width:0}.scope-theater-source p{line-height:1.5}.scope-theater-leagues{display:flex;flex-wrap:wrap;gap:8px}.scope-theater-leagues button.active{border-color:#d4a638;background:#fff5d9;color:#694b08}.scope-theater-viewer-actions{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.scope-theater-frame-wrap{width:100%;min-height:65vh;overflow:hidden;border:1px solid #d9dee7;border-radius:14px;background:#f6f7f9}.scope-theater-frame-wrap iframe{display:block;width:100%;height:65vh;min-height:460px;border:0;background:#fff}#theater input{width:100%;margin:8px 0}.scope-theater-card:focus-visible,#theater button:focus-visible{outline:3px solid #d4a638;outline-offset:2px}@media(max-width:560px){.scope-theater-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.scope-theater-card{min-height:130px;padding:13px}.scope-theater-sources{grid-template-columns:1fr}.scope-theater-frame-wrap iframe{height:68vh;min-height:400px}}';
    document.head.appendChild(style);
  }
  function buildPage(){
    const dashboard=$('dashboard'),sidebar=$('appSidebar');if(!dashboard||!sidebar)return false;installStyles();
    if(!$('theater')){
      const page=document.createElement('section');page.id='theater';page.className='section scope-view';
      page.innerHTML='<div class="scope-theater-hero"><span class="badge">SCOPE ENTERTAINMENT</span><h1 class="section-title">Theater</h1><p class="sub">One destination for sports, movies, music, culture and museums — with source links and in-app viewing where providers permit it.</p></div><div id="scopeTheaterHome" class="scope-theater-grid"><button class="scope-theater-card" data-theater-category="sports"><span>⚽</span><b>Sports Center</b><small>Football · leagues · live coverage · scores</small></button><button class="scope-theater-card" data-theater-category="movies"><span>🎬</span><b>Movie Center</b><small>Films · documentaries · classic cinema</small></button><button class="scope-theater-card" data-theater-category="music"><span>🎧</span><b>Music Center</b><small>Music search · artists · listening</small></button><button class="scope-theater-card" data-theater-category="culture"><span>🌍</span><b>Cultural Center</b><small>Heritage · traditions · languages · stories</small></button><button class="scope-theater-card" data-theater-category="museum"><span>🏛️</span><b>Museum</b><small>Kenyan · African · world collections</small></button><button class="scope-theater-card" data-theater-category="gamepark"><span>🎮</span><b>Game Park</b><small>Puzzles · quizzes · live challenges · games</small></button></div><div id="scopeTheaterCategory" class="hidden"></div><div id="scopeTheaterViewer" class="hidden"></div>';
      dashboard.appendChild(page);
      page.addEventListener('click',event=>{
        const category=event.target.closest('[data-theater-category]');if(category)window.scopeTheaterOpenCategory(category.dataset.theaterCategory);
        const source=event.target.closest('[data-theater-source]');if(source)window.scopeTheaterOpenSource(source.dataset.title,source.dataset.url);
        const league=event.target.closest('[data-theater-league]');if(league)window.scopeTheaterToggleLeague(league.dataset.theaterLeague);
        const game=event.target.closest('[data-theater-game-launch]');if(game)window.scopeTheaterLaunchGame(game.dataset.theaterGameLaunch);
      });
    }
    if(!sidebar.querySelector('[data-view="theater"]')){
      const button=document.createElement('button');button.type='button';button.dataset.view='theater';button.innerHTML='<span class="ico">🎭</span><span>Theater</span>';button.setAttribute('onclick',"scopeMoreGo('theater')");
      const library=sidebar.querySelector('[data-view="library"]');if(library)library.insertAdjacentElement('beforebegin',button);else sidebar.appendChild(button);
    }
    return true;
  }
  window.scopeTheaterOpenCategory=function(key){
    const item=collections[key],home=$('scopeTheaterHome'),panel=$('scopeTheaterCategory'),viewer=$('scopeTheaterViewer');if((!item&&key!=='gamepark')||!panel)return;
    home?.classList.add('hidden');viewer?.classList.add('hidden');panel.classList.remove('hidden');
    if(key==='gamepark'){
      panel.innerHTML='<div class="split"><div><span class="badge">PLAY · LEARN · CONNECT</span><h2 class="section-title">Game Park</h2><p class="sub">Choose a game and jump into the fun. Multiplayer activities only start when you choose to join or invite someone.</p></div><button class="btn secondary small" type="button" onclick="scopeTheaterHome()">← Theater</button></div><div class="scope-theater-grid"><button class="scope-theater-card" type="button" data-theater-game-launch="daily"><span>🧩</span><b>Daily Puzzle Studio</b><small>Quick brain teasers and personal practice.</small></button><button class="scope-theater-card" type="button" data-theater-game-launch="arena"><span>🏆</span><b>Live Puzzle Arena</b><small>Interactive timed puzzles and saved scores.</small></button><button class="scope-theater-card" type="button" data-theater-game-launch="duo"><span>⚔️</span><b>Duo Quiz & Challenges</b><small>Find a member or invite a friend for a live challenge.</small></button></div><div class="scope-theater-note">More games can be added here without changing SCOPE navigation. Existing puzzle scores and member records are not modified by opening Game Park.</div>';
      return;
    }
    const sources=item.items.map(source=>'<article class="card scope-theater-source"><div class="split"><b>'+esc(source[0])+'</b><span class="badge">'+esc(source[3])+'</span></div><p>'+esc(source[1])+'</p><button class="btn small" type="button" data-theater-source="1" data-title="'+esc(source[0])+'" data-url="'+esc(source[2])+'">Open in SCOPE ↗</button> <a class="btn secondary small" href="'+esc(source[2])+'" target="_blank" rel="noopener noreferrer">Open source directly</a></article>').join('');
    const leaguesHtml=key==='sports'?'<div class="card"><h3>Follow leagues</h3><p class="scope-mini">Choose the competitions you follow. Your choices are saved on this device; live personalised fixtures and alerts need a sports-data connection.</p><div class="scope-theater-leagues">'+leagues.map(l=>'<button type="button" class="btn secondary small" data-theater-league="'+esc(l[0])+'">'+esc(l[0])+' <span data-league-mark="'+esc(l[0])+'">＋ Follow</span></button>').join('')+'</div></div>':'';
    let searchHtml='';
    if(key==='music')searchHtml='<div class="card"><h3>Search music</h3><input id="scopeMusicSearch" placeholder="Artist, song or genre"><div class="actions"><button class="btn small" type="button" onclick="scopeTheaterSearchMusic(\'jamendo\')">Search Jamendo</button><button class="btn secondary small" type="button" onclick="scopeTheaterSearchMusic(\'youtube\')">Search YouTube Music</button></div></div>';
    if(key==='movies')searchHtml='<div class="card"><h3>Find a film</h3><input id="scopeMovieSearch" placeholder="Film title, actor or subject"><button class="btn small" type="button" onclick="scopeTheaterSearchMovies()">Search open film collections</button></div>';
    if(key==='museum')searchHtml='<div class="card"><h3>Search collections</h3><input id="scopeMuseumSearch" placeholder="Person, place, artwork or historical subject"><div class="actions"><button class="btn small" type="button" onclick="scopeTheaterSearchMuseum(\'met\')">Search The Met</button><button class="btn secondary small" type="button" onclick="scopeTheaterSearchMuseum(\'smithsonian\')">Search Smithsonian</button></div></div>';
    panel.innerHTML='<div class="split"><div><span class="badge">THEATER</span><h2 class="section-title">'+esc(item.title)+'</h2><p class="sub">'+esc(item.intro)+'</p></div><button class="btn secondary small" type="button" onclick="scopeTheaterHome()">← Theater</button></div>'+(item.note?'<div class="scope-theater-note">'+esc(item.note)+'</div>':'')+leaguesHtml+searchHtml+'<div class="scope-theater-sources">'+sources+'</div>';
    if(key==='sports')window.scopeTheaterRefreshLeagues();
  };
  window.scopeTheaterHome=function(){$('scopeTheaterViewer')?.classList.add('hidden');$('scopeTheaterCategory')?.classList.add('hidden');$('scopeTheaterHome')?.classList.remove('hidden')};
  window.scopeTheaterLaunchGame=function(game){
    if(game==='daily'){
      if(typeof window.navigateScope!=='function'||typeof window.scopeSetLiveBrowseMode!=='function')return window.notify?.('SCOPE navigation is not ready yet.',true);
      window.navigateScope('feed');window.switchFeedView?.('live');window.scopeSetLiveBrowseMode('duo');setTimeout(()=>$('scopePuzzleStudio')?.scrollIntoView({behavior:'smooth',block:'center'}),350);return;
    }
    if(game==='arena'||game==='duo'){
      if(typeof window.navigateScope!=='function'||typeof window.scopeSetLiveBrowseMode!=='function')return window.notify?.('Live activities are not ready yet. Please try again.',true);
      window.navigateScope('feed');window.switchFeedView?.('live');window.scopeSetLiveBrowseMode('duo');
      setTimeout(()=>{
        if(game==='arena'){
          if(typeof window.scopeToggleDuoPuzzleArena==='function')window.scopeToggleDuoPuzzleArena();
          else window.notify?.('Puzzle Arena is not available right now.',true);
        }else $('scopeDuelPanel')?.scrollIntoView({behavior:'smooth',block:'start'});
      },350);return;
    }
  };
  window.scopeTheaterOpenSource=function(title,url){
    const panel=$('scopeTheaterCategory'),viewer=$('scopeTheaterViewer');if(!viewer||!/^https:\/\/[a-z0-9.-]+\//i.test(url))return;
    panel?.classList.add('hidden');viewer.classList.remove('hidden');
    viewer.innerHTML='<div class="split"><div><span class="badge">SCOPE VIEWER</span><h2 class="section-title">'+esc(title)+'</h2></div><button class="btn secondary small" type="button" onclick="scopeTheaterBackToCategory()">← Back</button></div><div class="scope-theater-viewer-actions"><button class="btn small" type="button" onclick="scopeTheaterFullscreen()">⛶ Full screen</button><a class="btn secondary small" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">Open source directly ↗</a></div><div class="scope-theater-frame-wrap"><iframe id="scopeTheaterFrame" src="'+esc(url)+'" title="'+esc(title)+'" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen></iframe></div><p class="scope-mini">The source is displayed inside SCOPE when its provider permits embedding. If it blocks in-app display, use “Open source directly”; SCOPE does not bypass provider restrictions.</p>';
  };
  window.scopeTheaterBackToCategory=function(){$('scopeTheaterViewer')?.classList.add('hidden');$('scopeTheaterCategory')?.classList.remove('hidden')};
  window.scopeTheaterFullscreen=function(){const frame=$('scopeTheaterFrame'),target=frame?.parentElement;if(target?.requestFullscreen)target.requestFullscreen().catch(()=>{})};
  window.scopeTheaterSearchMusic=function(provider){
    const query=($('scopeMusicSearch')?.value||'').trim();if(!query)return window.notify?.('Enter an artist, song or genre first.',true);
    const url=provider==='youtube'?'https://music.youtube.com/search?q='+encodeURIComponent(query):'https://www.jamendo.com/search?q='+encodeURIComponent(query);
    window.scopeTheaterOpenSource(provider==='youtube'?'YouTube Music search':'Jamendo search',url);
  };
  window.scopeTheaterSearchMovies=function(){
    const query=($('scopeMovieSearch')?.value||'').trim();if(!query)return window.notify?.('Enter a film title or subject first.',true);
    window.scopeTheaterOpenSource('Internet Archive film search','https://archive.org/search?query='+encodeURIComponent(query)+'&and%5B%5D=mediatype%3A%22movies%22');
  };
  window.scopeTheaterSearchMuseum=function(provider){
    const query=($('scopeMuseumSearch')?.value||'').trim();if(!query)return window.notify?.('Enter a collection search first.',true);
    const url=provider==='smithsonian'?'https://www.si.edu/search/collection-images?edan_q='+encodeURIComponent(query):'https://www.metmuseum.org/art/collection/search?search='+encodeURIComponent(query);
    window.scopeTheaterOpenSource(provider==='smithsonian'?'Smithsonian collection search':'The Met collection search',url);
  };
  window.scopeTheaterToggleLeague=function(name){
    let saved=[];try{saved=JSON.parse(localStorage.getItem('scope_theater_followed_leagues')||'[]')}catch(_){}
    saved=Array.isArray(saved)?saved:[];saved=saved.includes(name)?saved.filter(x=>x!==name):[...saved,name];
    try{localStorage.setItem('scope_theater_followed_leagues',JSON.stringify(saved))}catch(_){}
    window.scopeTheaterRefreshLeagues();
  };
  window.scopeTheaterRefreshLeagues=function(){
    let saved=[];try{saved=JSON.parse(localStorage.getItem('scope_theater_followed_leagues')||'[]')}catch(_){}
    document.querySelectorAll('[data-theater-league]').forEach(button=>{
      const name=button.dataset.theaterLeague,mark=button.querySelector('[data-league-mark]');
      if(mark)mark.textContent=saved.includes(name)?'✓ Following':'＋ Follow';button.classList.toggle('active',saved.includes(name));
    });
  };
  window.scopeTheaterEnsureReady=function(){return buildPage()};

  // SCOPE Theatre in-app experience upgrade: no external navigation or third-party iframe.
  const thState={gallery:[],archive:[],category:''};
  const thCss=document.createElement('style');
  thCss.id='scopeTheaterInAppUpgrade';
  thCss.textContent='.scope-th-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:12px 0}.scope-th-tile{border:1px solid #e4d7b7;border-radius:15px;background:#fff;padding:12px;color:#171717;min-width:0}.scope-th-tile img{width:100%;height:145px;object-fit:cover;border-radius:10px;background:#eee}.scope-th-tile b{display:block;margin:7px 0}.scope-th-tile small{display:block;color:#666;line-height:1.4}.scope-th-tools{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.scope-th-tools input,.scope-th-tools select{flex:1 1 160px;min-width:0;padding:11px;border:1px solid #ccc;border-radius:9px;background:#fff;color:#171717}.scope-th-tools button,.scope-th-action{padding:9px 12px;border:1px solid #d2ad55;border-radius:9px;background:#fff5db;color:#44320b;font-weight:650}.scope-th-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.scope-th-player{padding:12px;border:1px solid #e3dfd5;border-radius:13px;background:#fff;margin:12px 0}.scope-th-player video,.scope-th-player audio,.scope-th-player img{display:block;width:100%;max-height:65vh;object-fit:contain;background:#111;border-radius:9px}.scope-th-match{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center;padding:12px;border:1px solid #e5e0d6;border-radius:11px;margin:8px 0;background:#fff}.scope-th-score{font-size:19px;font-weight:800;text-align:center}.scope-th-team{font-size:13px;font-weight:650;overflow-wrap:anywhere}.scope-th-team:last-child{text-align:right}.scope-th-live{font-size:10px;text-align:center;color:#9b5b00}.scope-th-empty{padding:18px;text-align:center;border:1px dashed #d7d0c1;border-radius:12px;color:#666}.scope-th-back{margin:4px 0 12px}.scope-th-heading{font-size:20px;margin:12px 0 7px}.scope-th-note{padding:11px 13px;margin:12px 0;background:#fff8e8;border-left:4px solid #d2a33c;border-radius:8px;line-height:1.5;color:#433b2d}@media(min-width:650px){.scope-th-list{grid-template-columns:repeat(3,minmax(0,1fr))}.scope-th-tile img{height:180px}}';
  document.head.appendChild(thCss);
  const thEscape=esc;
  async function thCommons(query,limit=16){
    const url='https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch='+encodeURIComponent(query)+'&gsrnamespace=6&gsrlimit='+limit+'&prop=imageinfo&iiprop=url%7Cextmetadata&iiurlwidth=720&format=json&origin=*';
    const response=await fetch(url,{headers:{Accept:'application/json'}});
    if(!response.ok)throw new Error('The picture collection is temporarily unavailable.');
    const json=await response.json();
    return Object.values(json.query?.pages||{}).map(p=>{const info=p.imageinfo?.[0]||{},m=info.extmetadata||{};return {title:String(p.title||'Collection image').replace(/^File:/,''),thumb:info.thumburl||info.url||'',url:info.url||info.thumburl||'',description:String(m.ImageDescription?.value||m.ObjectName?.value||'').replace(/<[^>]*>/g,'').slice(0,300),artist:String(m.Artist?.value||'').replace(/<[^>]*>/g,'').slice(0,120),license:m.LicenseShortName?.value||m.UsageTerms?.value||'Check item rights'}}).filter(x=>x.thumb)}
  async function thLoadHero(){
    const hero=$('scopeTheaterHome');if(!hero||hero.dataset.thPictures)return;hero.dataset.thPictures='1';
    try{const items=await thCommons('African culture museum art heritage',3);if(!hero.isConnected)return;const strip=document.createElement('div');strip.className='scope-th-list';strip.style.margin='12px 0';strip.innerHTML=items.slice(0,3).map(x=>'<div class="scope-th-tile"><img loading="lazy" src="'+thEscape(x.thumb)+'" alt="'+thEscape(x.title)+'"><small>'+thEscape(x.title)+'</small></div>').join('');hero.insertAdjacentElement('afterend',strip)}catch(_){}
  }
  const thOriginalOpenCategory=window.scopeTheaterOpenCategory;
  function thPanel(key,body){
    const home=$('scopeTheaterHome'),panel=$('scopeTheaterCategory'),viewer=$('scopeTheaterViewer');
    if(!panel)return;home?.classList.add('hidden');viewer?.classList.add('hidden');panel.classList.remove('hidden');
    panel.innerHTML='<button class="scope-th-action scope-th-back" data-th-back>← Theatre home</button><h2 class="scope-th-heading">'+thEscape(({sports:'⚽ Sports Center',movies:'🎬 Movie Center',music:'🎧 Music Center',culture:'🌍 Cultural Center',museum:'🏛️ Digital Museum'})[key]||'Theatre')+'</h2>'+body;
    thState.category=key;
  }
  function thViewer(title,html){
    const viewer=$('scopeTheaterViewer'),panel=$('scopeTheaterCategory');if(!viewer)return;
    panel?.classList.add('hidden');viewer.classList.remove('hidden');
    viewer.innerHTML='<button class="scope-th-action scope-th-back" data-th-back>← Back to Theatre</button><h2 class="scope-th-heading">'+thEscape(title)+'</h2>'+html;
    viewer.querySelectorAll('video,audio').forEach(media=>media.addEventListener('play',()=>document.querySelectorAll('#theater video,#theater audio').forEach(other=>{if(other!==media)other.pause()})));
  }
  window.scopeTheaterBackToCategory=function(){$('scopeTheaterViewer')?.classList.add('hidden');$('scopeTheaterCategory')?.classList.remove('hidden')};
  window.scopeTheaterHome=function(){$('scopeTheaterViewer')?.classList.add('hidden');$('scopeTheaterCategory')?.classList.add('hidden');$('scopeTheaterHome')?.classList.remove('hidden')};
  window.scopeTheaterOpenSource=function(title,url){thViewer(title,'<div class="scope-th-empty">This provider does not expose an authorised in-app media player. SCOPE will not redirect you to an outside website.</div>')};
  window.scopeTheaterOpenCategory=function(key){
    if(key==='gamepark')return thOriginalOpenCategory?.(key);
    if(key==='sports')return thSports();
    if(key==='museum'||key==='culture')return thGallery(key,key==='museum'?'National Museums of Kenya Fort Jesus Gedi museum art archaeology':'African cultural heritage traditional dance crafts');
    if(key==='movies'||key==='music')return thArchive(key);
    return thOriginalOpenCategory?.(key);
  };
  async function thGallery(key,query){
    thPanel(key,'<p class="sub">'+(key==='museum'?'Browse art, objects, archaeology, natural history and museum collections. Featured institutions and collections include National Museums of Kenya, Smithsonian Open Access and The Met.':'Explore traditions, performing arts, crafts, languages and living heritage, including Kenyan and African heritage.')+'</p><div class="scope-th-tools"><input id="scopeThSearch" placeholder="Search pictures, places or subjects"><button class="scope-th-action" data-th-action="gallery-search">Search</button></div><div class="scope-th-tools"><button class="scope-th-action" data-th-action="gallery-topic" data-query="Kenya heritage museum culture">Kenya</button><button class="scope-th-action" data-th-action="gallery-topic" data-query="African art heritage traditions">Africa</button><button class="scope-th-action" data-th-action="gallery-topic" data-query="world art museum collection">World</button></div><div id="scopeThResults">Loading collection pictures…</div><div class="scope-th-note">Pictures are displayed inside SCOPE from Wikimedia Commons, with available titles, descriptions and licence details. The source is not misrepresented as an official museum catalogue.</div>');
    await thLoadGallery(query);
  }
  async function thLoadGallery(query){
    const box=$('scopeThResults');if(!box)return;box.innerHTML='Searching picture collections…';
    try{const items=await thCommons(query,18);if(!box.isConnected)return;thState.gallery=items;if(!items.length){box.innerHTML='<div class="scope-th-empty">No pictures found. Try another subject.</div>';return}
      box.innerHTML='<div class="scope-th-list">'+items.map((x,i)=>'<article class="scope-th-tile"><img loading="lazy" src="'+thEscape(x.thumb)+'" alt="'+thEscape(x.title)+'"><b>'+thEscape(x.title)+'</b><small>'+thEscape(x.description||'Collection image')+'</small><small>By: '+thEscape(x.artist||'Not listed')+' · Rights: '+thEscape(x.license)+'</small><button class="scope-th-action" data-th-action="gallery-view" data-index="'+i+'">View picture</button></article>').join('')+'</div>';
    }catch(e){box.innerHTML='<div class="scope-th-empty">'+thEscape(e.message||'Picture collection unavailable')+'</div>'}
  }
  async function thSports(){
    const choices=[['Premier League','eng.1'],['LaLiga','esp.1'],['Bundesliga','ger.1'],['Serie A','ita.1'],['Ligue 1','fra.1'],['Champions League','uefa.champions'],['AFCON','africa.cup_of_nations']];
    thPanel('sports','<p class="sub">Live match-centre scores, fixtures and recent results. Choose a competition and refresh.</p><div class="scope-th-tools"><select id="scopeThLeague">'+choices.map(x=>'<option value="'+x[1]+'">'+x[0]+'</option>').join('')+'</select><button class="scope-th-action" data-th-action="sports-refresh">Refresh scores</button><button class="scope-th-action" data-th-action="follow-league">＋ Follow competition</button></div><div id="scopeThFollowed"></div><div id="scopeThResults">Loading match centre…</div><div class="scope-th-note">SCOPE shows match information and scores here. It does not promise access to subscription broadcasts or unlicensed live video.</div>');
    const select=$('scopeThLeague');if(select)select.value=localStorage.getItem('scope_theater_league')||'eng.1';await thLoadScores(select?.value||'eng.1');thRenderFollowed();
  }
  function thRenderFollowed(){const box=$('scopeThFollowed');if(!box)return;let saved=[];try{saved=JSON.parse(localStorage.getItem('scope_theater_followed_leagues')||'[]')}catch(_){}box.innerHTML='<div class="scope-th-heading">Your followed competitions</div>'+(saved.length?saved.map(name=>{const league=({ 'Premier League':'eng.1','LaLiga':'esp.1','Bundesliga':'ger.1','Serie A':'ita.1','Ligue 1':'fra.1','Champions League':'uefa.champions','AFCON':'africa.cup_of_nations'})[name]||'eng.1';return '<button class="scope-th-action" data-th-action="open-followed" data-league="'+league+'">'+thEscape(name)+'</button>'}).join(' '):'<small class="scope-mini">Follow competitions to keep them here.</small>')}
  async function thLoadScores(key){
    const box=$('scopeThResults');if(!box)return;box.innerHTML='Updating scores…';
    try{const r=await fetch('https://site.api.espn.com/apis/site/v2/sports/soccer/'+encodeURIComponent(key)+'/scoreboard');if(!r.ok)throw new Error('Score service unavailable');const j=await r.json(),events=j.events||[];
      if(!events.length){box.innerHTML='<div class="scope-th-empty">No fixtures are listed right now. Try another competition or refresh later.</div>';return}
      box.innerHTML=events.slice(0,30).map(ev=>{const c=ev.competitions?.[0]||{},t=c.competitors||[],h=t.find(x=>x.homeAway==='home')||t[0]||{},a=t.find(x=>x.homeAway==='away')||t[1]||{},st=c.status?.type||ev.status?.type||{};return '<div class="scope-th-match"><div class="scope-th-team">'+thEscape(h.team?.displayName||'Home')+'</div><div><div class="scope-th-score">'+thEscape(h.score??'–')+' : '+thEscape(a.score??'–')+'</div><div class="scope-th-live">'+(st.state==='in'?'● LIVE · ':'')+thEscape(st.shortDetail||st.detail||'Scheduled')+'</div></div><div class="scope-th-team">'+thEscape(a.team?.displayName||'Away')+'</div></div>'}).join('');
    }catch(_){box.innerHTML='<div class="scope-th-empty">The match-centre feed is unavailable at the moment. Try again later.</div>'}
  }
  async function thArchive(key){
    const movie=key==='movies';
    thPanel(key,'<p class="sub">'+(movie?'Search films and documentaries. Compatible openly licensed or public-domain video files play here in SCOPE.':'Search music recordings and listen to compatible openly licensed or public-domain audio here in SCOPE.')+'</p><div class="scope-th-tools"><input id="scopeThSearch" placeholder="'+(movie?'Film, actor, country or subject':'Artist, song, instrument or genre')+'"><button class="scope-th-action" data-th-action="archive-search" data-kind="'+key+'">Search</button></div><div class="scope-th-tools">'+(movie?['documentary','animation','classic film','African cinema']:['African music','jazz','classical music','traditional music']).map(q=>'<button class="scope-th-action" data-th-action="archive-topic" data-kind="'+key+'" data-query="'+q+'">'+q+'</button>').join('')+'</div><div id="scopeThResults">Search to discover available titles.</div><div class="scope-th-note">Only files with a clear public-domain or Creative Commons/open-licence indication are enabled for in-app playback. SCOPE does not unlock paid catalogues or copy protected media.</div>');
  }
  async function thSearchArchive(key,query){
    const box=$('scopeThResults');if(!box)return;box.innerHTML='Searching the open archive…';const type=key==='movies'?'movies':'audio';
    try{const url='https://archive.org/advancedsearch.php?q='+encodeURIComponent('mediatype:'+type+' AND '+query)+'&fl[]=identifier&fl[]=title&fl[]=year&fl[]=description&fl[]=rights&fl[]=licenseurl&rows=16&page=1&output=json';
      const r=await fetch(url);if(!r.ok)throw new Error('Archive search unavailable');const data=await r.json(),docs=data.response?.docs||[];if(!docs.length){box.innerHTML='<div class="scope-th-empty">No matching items found. Try a broader search.</div>';return}
      const items=[];for(const d of docs.slice(0,12)){let meta={};try{const mr=await fetch('https://archive.org/metadata/'+encodeURIComponent(d.identifier));if(mr.ok)meta=await mr.json()}catch(_){}
        const rights=String(d.rights||d.licenseurl||meta.metadata?.rights||meta.metadata?.licenseurl||'').toLowerCase(),open=/public domain|creativecommons|creative commons|cc0|cc-by|cc-by-sa|cc by/.test(rights);
        const files=meta.files||[],file=files.find(f=>key==='movies'?/^(mpeg4|h\.264|ogv|webm|mp4)$/i.test(String(f.format||'')):/^(mp3|ogg vorbis|flac|wav|ogg)$/i.test(String(f.format||'')));
        items.push({title:d.title||d.identifier,year:d.year||'',description:String(d.description||'').replace(/<[^>]*>/g,'').slice(0,200),rights,open,media:file?'https://archive.org/download/'+encodeURIComponent(d.identifier)+'/'+String(file.name).split('/').map(encodeURIComponent).join('/'):'',thumb:'https://archive.org/services/img/'+encodeURIComponent(d.identifier),key});
      }thState.archive=items;
      box.innerHTML='<div class="scope-th-list">'+items.map((x,i)=>'<article class="scope-th-tile"><img loading="lazy" src="'+thEscape(x.thumb)+'" alt="'+thEscape(x.title)+'"><b>'+thEscape(x.title)+'</b><small>'+thEscape(x.year)+' '+thEscape(x.description)+'</small><small>'+(x.open?'Open-licence indication found':'Rights not confirmed')+' · '+(x.media?'Media file available':'No compatible file')+'</small><button class="scope-th-action" data-th-action="archive-play" data-index="'+i+'" '+(x.open&&x.media?'':'disabled')+'>'+(x.open&&x.media?'▶ Play in SCOPE':'Unavailable for in-app playback')+'</button></article>').join('')+'</div>';
    }catch(e){box.innerHTML='<div class="scope-th-empty">'+thEscape(e.message||'Archive unavailable')+'</div>'}
  }
  function thAction(action,data){
    if(action==='daily'||action==='arena'||action==='duo')return window.scopeTheaterAction?.(action);
    if(action==='gallery-search')return thLoadGallery(($('scopeThSearch')?.value||'').trim()||'museum collection');
    if(action==='gallery-topic')return thLoadGallery(data.query);
    if(action==='gallery-view'){const x=thState.gallery[Number(data.index)];if(!x)return;return thViewer(x.title,'<div class="scope-th-player"><img id="scopeThMedia" src="'+thEscape(x.url)+'" alt="'+thEscape(x.title)+'"><p>'+thEscape(x.description)+'</p><small>Attribution: '+thEscape(x.artist||'Not listed')+' · Rights: '+thEscape(x.license)+'</small><p><button class="scope-th-action" onclick="document.getElementById(\'scopeThMedia\').requestFullscreen?.()">⛶ Full screen</button></p></div>')}
    if(action==='follow-league'){const select=$('scopeThLeague'),key=select?.value||'eng.1',names={'eng.1':'Premier League','esp.1':'LaLiga','ger.1':'Bundesliga','ita.1':'Serie A','fra.1':'Ligue 1','uefa.champions':'Champions League','africa.cup_of_nations':'AFCON'},name=names[key]||key;let saved=[];try{saved=JSON.parse(localStorage.getItem('scope_theater_followed_leagues')||'[]')}catch(_){}if(!saved.includes(name))saved.push(name);localStorage.setItem('scope_theater_followed_leagues',JSON.stringify(saved));thRenderFollowed();window.notify?.('Following '+name+'.');return}
    if(action==='open-followed'){const select=$('scopeThLeague');if(select)select.value=data.league;return thLoadScores(data.league)}
    if(action==='sports-refresh')return thLoadScores($('scopeThLeague')?.value||'eng.1');
    if(action==='archive-search'){const q=($('scopeThSearch')?.value||'').trim();if(!q)return window.notify?.('Enter a title or subject first.',true);return thSearchArchive(data.kind,q)}
    if(action==='archive-topic')return thSearchArchive(data.kind,data.query);
    if(action==='archive-play'){const x=thState.archive[Number(data.index)];if(!x?.open||!x.media)return;const player=x.key==='movies'?'<video id="scopeThMedia" controls playsinline preload="metadata" poster="'+thEscape(x.thumb)+'" src="'+thEscape(x.media)+'"></video>':'<audio id="scopeThMedia" controls preload="metadata" src="'+thEscape(x.media)+'"></audio>';return thViewer(x.title,'<div class="scope-th-player">'+player+'<p>'+thEscape(x.description)+'</p><small>Rights information: '+thEscape(x.rights)+'</small></div>')}
  }
  window.scopeTheaterEnsureReady=function(){const ready=buildPage();thLoadHero();return ready};
  window.scopeTheaterRefreshLeagues=function(){try{return JSON.parse(localStorage.getItem('scope_theater_followed_leagues')||'[]')}catch(_){return []}};
  window.scopeTheaterToggleLeague=function(name){let a=[];try{a=JSON.parse(localStorage.getItem('scope_theater_followed_leagues')||'[]')}catch(_){}a=a.includes(name)?a.filter(x=>x!==name):a.concat(name);localStorage.setItem('scope_theater_followed_leagues',JSON.stringify(a));window.notify?.('Competition preferences updated.')};
  window.scopeTheaterSearchMusic=q=>thSearchArchive('music',q);
  window.scopeTheaterSearchMovies=q=>thSearchArchive('movies',q);
  window.scopeTheaterSearchMuseum=q=>thLoadGallery(q||'museum collection art');
  const thPage=$('theater');
  if(thPage&&!thPage.dataset.scopeThInAppBound){thPage.dataset.scopeThInAppBound='1';thPage.addEventListener('click',e=>{const a=e.target.closest('[data-th-action]');if(a){e.preventDefault();thAction(a.dataset.thAction,a.dataset);return}if(e.target.closest('[data-th-back]')){window.scopeTheaterBackToCategory();return}})}
  thLoadHero();

  function bindTheatreInApp(){const p=$('theater');if(!p||p.dataset.scopeThInAppBound)return;p.dataset.scopeThInAppBound='1';p.addEventListener('click',e=>{const a=e.target.closest('[data-th-action]');if(a){e.preventDefault();thAction(a.dataset.thAction,a.dataset);return}if(e.target.closest('[data-th-back]')){window.scopeTheaterBackToCategory();return}});thLoadHero()}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{buildPage();bindTheatreInApp()},{once:true});else{buildPage();bindTheatreInApp()}
})();
