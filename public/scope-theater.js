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
    museum:{title:'Museum',intro:'A digital museum for history, art, archaeology, artefacts and open collections.',items:[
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
    style.textContent='.scope-theater-hero{width:100%;max-width:100%;min-width:0;box-sizing:border-box;padding:18px;margin:0 0 16px;border:1px solid #ead7a4;border-radius:18px;background:linear-gradient(135deg,#fffdf7,#fff)}.scope-theater-hero h1{margin:8px 0}.scope-theater-grid{display:grid;width:100%;max-width:100%;min-width:0;box-sizing:border-box;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:12px;margin:14px 0}.scope-theater-card{display:flex;width:100%;max-width:100%;min-width:0;min-height:150px;box-sizing:border-box;overflow-wrap:anywhere;flex-direction:column;align-items:flex-start;justify-content:center;gap:9px;padding:18px;border:1px solid #e6d7b4;border-radius:16px;background:#fff;color:#171717;text-align:left;box-shadow:0 3px 12px #1018280b}.scope-theater-card>span{font-size:30px}.scope-theater-card b{font-size:17px}.scope-theater-card small{color:#5d6470;line-height:1.45}.scope-theater-card:active{transform:scale(.99)}.scope-theater-note{margin:12px 0;padding:12px 14px;border-left:4px solid #d4a638;border-radius:8px;background:#fff9e9;color:#343434;line-height:1.55}.scope-theater-sources{display:grid;width:100%;max-width:100%;min-width:0;box-sizing:border-box;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:12px;margin-top:14px}.scope-theater-source{width:100%;max-width:100%;min-width:0;box-sizing:border-box;margin:0!important}.scope-theater-source p{line-height:1.5}.scope-theater-leagues{display:flex;flex-wrap:wrap;gap:8px}.scope-theater-leagues button.active{border-color:#d4a638;background:#fff5d9;color:#694b08}.scope-theater-viewer-actions{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.scope-theater-frame-wrap{width:100%;max-width:100%;min-width:0;box-sizing:border-box;min-height:65vh;overflow:hidden;border:1px solid #d9dee7;border-radius:14px;background:#f6f7f9}.scope-theater-frame-wrap iframe{display:block;width:100%;height:65vh;min-height:460px;border:0;background:#fff}#theater{width:100%;max-width:100%;min-width:0;box-sizing:border-box;overflow-x:hidden}#theater input{width:100%;max-width:100%;box-sizing:border-box;margin:8px 0}.scope-theater-card:focus-visible,#theater button:focus-visible{outline:3px solid #d4a638;outline-offset:2px}@media(max-width:560px){.scope-theater-grid{width:100%;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.scope-theater-card{min-height:130px;padding:13px}.scope-theater-sources{grid-template-columns:1fr}.scope-theater-frame-wrap iframe{height:68vh;min-height:400px}}';
    document.head.appendChild(style);
  }
  function buildPage(){
    const dashboard=$('dashboard'),sidebar=$('appSidebar');if(!dashboard||!sidebar)return false;installStyles();
    if(!$('theater')){
      const page=document.createElement('section');page.id='theater';page.className='section scope-view';
      page.innerHTML='<div class="scope-theater-hero"><span class="badge">SCOPE ENTERTAINMENT</span><h1 class="section-title">Theater</h1><p class="sub">Explore sports, films, music, culture, museum history and wildlife without leaving SCOPE. Books and reading collections are kept in Library.</p></div><div id="scopeTheaterHome" class="scope-theater-grid"><button class="scope-theater-card" data-theater-category="sports"><span>⚽</span><b>Sports Center</b><small>Football · leagues · live coverage · scores</small></button><button class="scope-theater-card" data-theater-category="movies"><span>🎬</span><b>Movie Center</b><small>Films · documentaries · classic cinema</small></button><button class="scope-theater-card" data-theater-category="music"><span>🎧</span><b>Music Center</b><small>Music search · artists · listening</small></button><button class="scope-theater-card" data-theater-category="culture"><span>🌍</span><b>Cultural Center</b><small>Heritage · traditions · languages · stories</small></button><button class="scope-theater-card" data-theater-category="museum"><span>🏛️</span><b>Museum</b><small>Artefacts · history · discoveries</small></button><button class="scope-theater-card" data-theater-category="wildlife"><span>🌿</span><b>Wildlife & Nature</b><small>Animals · birds · habitats · oceans · fossils</small></button><button class="scope-theater-card" data-theater-category="game-reserves"><span>🦒</span><b>Game Reserves</b><small>Explore real parks · see wildlife · learn about animals</small></button><button class="scope-theater-card" data-theater-category="gamepark"><span>🎮</span><b>Game Park</b><small>Puzzles · quizzes · live challenges · games</small></button></div><div id="scopeTheaterCategory" class="hidden"></div><div id="scopeTheaterViewer" class="hidden"></div>';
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
    const theatrePage=$('theater');
    if(theatrePage&&!$('scopeTheaterGlobalBar')){
      const bar=document.createElement('div');bar.id='scopeTheaterGlobalBar';bar.className='scope-th-global-bar';
      bar.innerHTML='<button type="button" class="scope-th-action" data-th-action="theater-home">← Theatre home</button><span>SCOPE THEATRE</span><button type="button" class="scope-th-action scope-th-close" data-th-action="theater-close" aria-label="Close Theatre">✕ Close</button>';
      theatrePage.prepend(bar);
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
  window.scopeTheaterHome=function(){
    const home=$('scopeTheaterHome'),panel=$('scopeTheaterCategory'),viewer=$('scopeTheaterViewer'),page=$('theater');
    if(!home||!page){window.scopeTheaterEnsureReady?.();return false}
    if(viewer)viewer.classList.add('hidden');if(panel)panel.classList.add('hidden');
    home.classList.remove('hidden');home.style.display='grid';home.style.visibility='visible';
    if(viewer)viewer.innerHTML='';if(panel)panel.innerHTML='';
    thState.category='';thState.galleryOnly=false;
    page.scrollTo?.({top:0,behavior:'instant'});window.scrollTo?.({top:0,behavior:'instant'});
    return true;
  };
  window.scopeTheaterLaunchGame=function(game){
    if(game==='daily'){
      if(typeof window.navigateScope!=='function'||!$('scopePuzzleStudioPage'))return window.notify?.('Daily Puzzle Studio is still loading. Please try again in a moment.',true);
      window.navigateScope('scopePuzzleStudioPage');
      if(!window.scopeCurrentPuzzle&&typeof window.generateScopePuzzle==='function')window.generateScopePuzzle();
      return;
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
  const thState={gallery:[],archive:[],books:[],metObjects:[],booksLoaded:false,mysteriesLoaded:false,activeBook:null,category:''};
  let thActiveAudio=null,thPictureViewerItems=[],thPictureViewerIndex=0;
  const thRemovedArchiveTerms=['annals of the south african museum','annale van die suid-afrikaanse museum','sorgho and imphee','sorgho imphee','chinese and african sugar canes','descriptive catalogue of the busts masks and skulls','descriptive catalogue of the busts','descriptive catalog of the busts','busts masks and skulls','sorghoimpheechin1857olco','b21534883','18227414918'];
  function thIsRemovedArchiveItem(x){const title=String(x?.title||'').toLowerCase().replace(/[^a-z0-9]+/g,' '),id=String(x?.identifier||x?.id||x?.archive_id||x?.ia||'').toLowerCase();return thRemovedArchiveTerms.some(term=>title.includes(term.replace(/[^a-z0-9]+/g,' '))||id.includes(term))}  const thCss=document.createElement('style');
  thCss.id='scopeTheaterInAppUpgrade';
  thCss.textContent='.scope-th-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:12px 0}.scope-th-tile{border:1px solid #e4d7b7;border-radius:15px;background:#fff;padding:12px;color:#171717;min-width:0}.scope-th-tile img{width:100%;height:145px;object-fit:cover;border-radius:10px;background:#eee}.scope-th-tile b{display:block;margin:7px 0}.scope-th-tile small{display:block;color:#666;line-height:1.4}.scope-th-tools{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.scope-th-tools input,.scope-th-tools select{flex:1 1 160px;min-width:0;padding:11px;border:1px solid #ccc;border-radius:9px;background:#fff;color:#171717}.scope-th-tools button,.scope-th-action{padding:9px 12px;border:1px solid #d2ad55;border-radius:9px;background:#fff5db;color:#44320b;font-weight:650}.scope-th-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.scope-th-player{padding:12px;border:1px solid #e3dfd5;border-radius:13px;background:#fff;margin:12px 0}.scope-th-player video,.scope-th-player audio,.scope-th-player img{display:block;width:100%;max-height:65vh;object-fit:contain;background:#111;border-radius:9px}.scope-th-match{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center;padding:12px;border:1px solid #e5e0d6;border-radius:11px;margin:8px 0;background:#fff}.scope-th-score{font-size:19px;font-weight:800;text-align:center}.scope-th-team{font-size:13px;font-weight:650;overflow-wrap:anywhere}.scope-th-team:last-child{text-align:right}.scope-th-live{font-size:10px;text-align:center;color:#9b5b00}.scope-th-empty{padding:18px;text-align:center;border:1px dashed #d7d0c1;border-radius:12px;color:#666}.scope-th-back{margin:4px 0 12px}.scope-th-heading{font-size:20px;margin:12px 0 7px}.scope-th-note{padding:11px 13px;margin:12px 0;background:#fff8e8;border-left:4px solid #d2a33c;border-radius:8px;line-height:1.5;color:#433b2d}@media(min-width:650px){.scope-th-list{grid-template-columns:repeat(3,minmax(0,1fr))}.scope-th-tile img{height:180px}}';
  document.head.appendChild(thCss);
  thCss.textContent += ".scope-th-track-list{display:flex;flex-direction:column;gap:8px;margin:12px 0}.scope-th-track-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px;border:1px solid #e2e7ef;border-radius:12px;background:#fff;color:#171717}.scope-th-track-meta{display:flex;flex-direction:column;gap:4px;min-width:0}.scope-th-track-meta b{overflow-wrap:anywhere}.scope-th-track-meta small{color:#5d6470}.scope-th-sport-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:9px;margin:12px 0}.scope-th-sport-card{display:flex;flex-direction:column;gap:6px;padding:12px;border:1px solid #e4d7b7;border-radius:13px;background:#fff;color:#171717;text-align:left;min-width:0}.scope-th-sport-card>span{font-size:24px}.scope-th-sport-card small,.scope-th-sport-source small,.scope-th-athlete-result small{display:block;color:#667085;line-height:1.45}.scope-th-sport-sources,.scope-th-athlete-results{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:9px;margin:10px 0}.scope-th-sport-source,.scope-th-athlete-result{display:block;padding:12px;border:1px solid #e2e7ef;border-radius:11px;background:#fff;color:#171717;text-decoration:none}.scope-th-sport-feature{display:flex;gap:12px;align-items:flex-start;padding:14px;background:#fff9e9;border:1px solid #e4d7b7;border-radius:14px}.scope-th-followed-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 0;border-bottom:1px solid #eceff3}.scope-th-followed-row span{color:#26744d;font-size:12px;font-weight:700}.scope-th-gallery-viewer{display:flex;flex-direction:column;gap:10px;padding:10px;border:1px solid #303d50;border-radius:14px;background:#101827;color:#fff}.scope-th-gallery-stage{display:flex;align-items:center;justify-content:center;min-height:48vh;max-height:68vh;touch-action:pan-y;overflow:hidden}.scope-th-gallery-stage img{display:block;max-width:100%;max-height:66vh;width:auto;height:auto;object-fit:contain;border-radius:10px;user-select:none;-webkit-user-drag:none}.scope-th-gallery-nav{display:flex;justify-content:space-between;align-items:center;gap:10px}.scope-th-gallery-viewer p,.scope-th-gallery-viewer small{color:#d3dbe8}.scope-th-picture-thumb{display:block;border:0;background:transparent;padding:0;text-align:left;color:inherit;cursor:pointer}.scope-th-picture-thumb img{display:block;width:100%;height:145px;object-fit:cover;border-radius:10px}.scope-th-picture-thumb small{display:block;padding:5px;color:#5d6470}@media(max-width:520px){.scope-th-track-row{align-items:flex-start}.scope-th-sport-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.scope-th-gallery-stage{min-height:42vh}.scope-th-gallery-stage img{max-height:60vh}}";
  const thLayoutCss=document.createElement('style');
  thLayoutCss.id='scopeTheatreMuseumLayoutV2';
  thLayoutCss.textContent='#theater{padding:10px 0 22px!important}#theater .scope-th-global-bar{position:sticky;top:0;z-index:25;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;margin:0 0 14px;background:#fff;border-bottom:1px solid #eee4cf;box-shadow:0 3px 12px rgba(0,0,0,.05)}#theater .scope-th-global-bar span{font-size:11px;letter-spacing:1.2px;font-weight:800;color:#8a6a20}#theater .scope-th-global-bar .scope-th-action{margin:0;min-height:38px}#theater .scope-th-close{background:#fff;color:#5b3030;border-color:#d9b7b7}#theater .scope-th-heading{margin:12px 0 14px;line-height:1.25}#theater .scope-th-museum-nav{display:flex;gap:7px;overflow-x:auto;position:static;padding:8px 0 13px;margin:0 0 12px}#theater .scope-th-museum-section{padding:2px 0 16px;margin:0 0 16px}#theater .scope-th-museum-section h3{margin:8px 0 10px}#theater .scope-th-tools{gap:8px;margin:10px 0 14px}#theater .scope-th-list,#theater .scope-th-grid{gap:12px;margin:12px 0 18px}#theater .scope-th-photo-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:12px 0}#theater .scope-th-photo-grid button{display:block;width:100%;padding:0;border:1px solid #e7e0d1;border-radius:12px;overflow:hidden;background:#fff;text-align:left;color:#171717}#theater .scope-th-photo-grid img{display:block;width:100%;aspect-ratio:1/1;object-fit:cover;background:#f1eee8}#theater .scope-th-photo-grid figcaption{padding:8px 9px;font-size:12px;line-height:1.3;font-weight:650;min-height:34px}#theater .scope-th-photo-grid figure{margin:0}@media(min-width:650px){#theater .scope-th-photo-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}}@media(max-width:430px){#theater .scope-th-global-bar{gap:5px;padding:7px 5px}#theater .scope-th-global-bar .scope-th-action{font-size:11px;padding:8px 7px}#theater .scope-th-global-bar span{font-size:9px}#theater .scope-th-photo-grid{gap:7px}}';
  document.head.appendChild(thLayoutCss);
  const thViewerContrast=document.createElement('style');
  thViewerContrast.id='scopeTheatrePictureCaptionContrastV1';
  thViewerContrast.textContent=`
    #theater .scope-th-gallery-viewer {
      background:#ffffff !important;
      color:#172033 !important;
      border:1px solid #cbd5e1 !important;
    }
    #theater .scope-th-gallery-viewer p,
    #theater .scope-th-gallery-viewer small,
    #theater .scope-th-gallery-viewer .scope-th-gallery-nav span {
      color:#273449 !important;
      opacity:1 !important;
      -webkit-text-fill-color:#273449 !important;
    }
    #theater .scope-th-gallery-viewer p {
      font-size:14px !important;
      line-height:1.6 !important;
      font-weight:500 !important;
      padding:10px 12px !important;
      margin:0 !important;
      background:#f1f5f9 !important;
      border:1px solid #d7dee8 !important;
      border-radius:10px !important;
    }
    #theater .scope-th-gallery-viewer small {
      display:block !important;
      font-size:12px !important;
      line-height:1.5 !important;
      font-weight:600 !important;
      overflow-wrap:anywhere !important;
    }`;
  document.head.appendChild(thViewerContrast);
  const thEscape=esc;
  async function thCommons(query,limit=16){
    const url='https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch='+encodeURIComponent(query)+'&gsrnamespace=6&gsrlimit='+limit+'&prop=imageinfo&iiprop=url%7Cextmetadata&iiurlwidth=720&format=json&origin=*';
    const response=await fetch(url,{headers:{Accept:'application/json'}});
    if(!response.ok)throw new Error('The picture collection is temporarily unavailable.');
    const json=await response.json();
    return Object.values(json.query?.pages||{}).map(p=>{const info=p.imageinfo?.[0]||{},m=info.extmetadata||{};return {title:String(p.title||'Collection image').replace(/^File:/,''),thumb:info.thumburl||info.url||'',url:info.url||info.thumburl||'',description:String(m.ImageDescription?.value||m.ObjectName?.value||'').replace(/<[^>]*>/g,'').slice(0,300),artist:String(m.Artist?.value||'').replace(/<[^>]*>/g,'').slice(0,120),license:m.LicenseShortName?.value||m.UsageTerms?.value||'Check item rights'}}).filter(x=>x.thumb)}
  async function thLoadHero(){
    // Theatre home must show category navigation only. Search-result images and documents belong inside their selected category, never on the home screen.
    const hero=$('scopeTheaterHome');
    if(hero) hero.dataset.thPictures='removed';
  }
  const thOriginalOpenCategory=window.scopeTheaterOpenCategory;
  function thPanel(key,body){
    const home=$('scopeTheaterHome'),panel=$('scopeTheaterCategory'),viewer=$('scopeTheaterViewer');
    if(thActiveAudio){try{thActiveAudio.pause()}catch(_){}thActiveAudio=null}
    if(!panel)return;home?.classList.add('hidden');viewer?.classList.add('hidden');panel.classList.remove('hidden');
    panel.innerHTML='<button class="scope-th-action scope-th-back" data-th-back>← Theatre home</button><h2 class="scope-th-heading">'+thEscape(({sports:'⚽ Sports Center',movies:'🎬 Movie Center',music:'🎧 Music Center',culture:'🌍 Cultural Center',museum:'🏛️ Digital Museum',wildlife:'🌿 Wildlife & Nature','game-reserves':'🦒 Game Reserves',books:'📚 Special Book Collection'})[key]||'Theatre')+'</h2>'+body;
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
    if(key==='museum')return thMuseumHome();
    if(key==='wildlife')return thWildlifeNature();
    if(key==='game-reserves')return thGameReserves();
    if(key==='books'){window.navigateScope?.('library');window.notify?.('Books and reading collections are kept in Library.');return}
    if(key==='culture')return thGallery(key,'African cultural heritage traditional dance crafts');
    if(key==='movies'||key==='music')return thArchive(key);
    return thOriginalOpenCategory?.(key);
  };
  async function thGallery(key,query){
    thPanel(key,'<p class="sub">'+(key==='museum'?'Browse art, objects, archaeology, natural history and museum collections. Featured institutions and collections include National Museums of Kenya, Smithsonian Open Access and The Met.':'Explore traditions, performing arts, crafts, languages and living heritage, including Kenyan and African heritage.')+'</p><div class="scope-th-tools"><input id="scopeThSearch" placeholder="Search pictures, places or subjects"><button class="scope-th-action" data-th-action="gallery-search">Search</button></div><div class="scope-th-tools"><button class="scope-th-action" data-th-action="gallery-topic" data-query="Kenya heritage museum culture">Kenya</button><button class="scope-th-action" data-th-action="gallery-topic" data-query="African art heritage traditions">Africa</button><button class="scope-th-action" data-th-action="gallery-topic" data-query="world art museum collection">World</button></div><div id="scopeThResults">Loading collection pictures…</div><div class="scope-th-note">Pictures are displayed inside SCOPE from Wikimedia Commons, with available titles, descriptions and licence details. The source is not misrepresented as an official museum catalogue.</div>');
    await thLoadGallery(query);
  }
  async function thFetchMetCollection(query){
    try{
      const search='https://collectionapi.metmuseum.org/public/collection/v1.1/search?q='+encodeURIComponent(query)+'&hasImages=true&limit=8';
      const sr=await fetch(search);if(!sr.ok)throw new Error('Met collection search unavailable');const ids=(await sr.json()).objectIDs||[];
      const records=await Promise.all(ids.slice(0,6).map(async id=>{const r=await fetch('https://collectionapi.metmuseum.org/public/collection/v1/objects/'+id);if(!r.ok)return null;const x=await r.json();if(!x.isPublicDomain||!x.primaryImage)return null;return {id:x.objectID,title:x.title||'Untitled object',thumb:x.primaryImageSmall||x.primaryImage,url:x.primaryImage,artist:x.artistDisplayName||'Artist not recorded',date:x.objectDate||'',culture:x.culture||x.period||'',medium:x.medium||x.objectName||'',department:x.department||'',credit:x.creditLine||'',repository:x.repository||'The Metropolitan Museum of Art',rights:'Public Domain · CC0',description:[x.objectDate,x.culture,x.medium,x.department].filter(Boolean).join(' · '),objectURL:x.objectURL}}));
      return records.filter(Boolean);
    }catch(_){return []}
  }
  async function thLoadGallery(query){
    const box=thState.galleryOnly?$('scopeThGalleryResults'):$('scopeThResults');if(!box)return;box.innerHTML='Searching museum and picture collections…';
    try{
      const [rawItems,metItems]=await Promise.all([thCommons(query,18),thState.category==='museum'?thFetchMetCollection(query):Promise.resolve([])]);
      const items=rawItems.filter(x=>!thIsRemovedArchiveItem(x));
      const cleanMetItems=metItems.filter(x=>!thIsRemovedArchiveItem(x));
      if(!box.isConnected)return;thState.gallery=items;thState.metObjects=cleanMetItems;
      if(!items.length&&!cleanMetItems.length){box.innerHTML='<div class="scope-th-empty">No pictures found. Try another subject.</div>';return}
      if(thState.galleryOnly){
        const pics=cleanMetItems.map((x,i)=>({title:x.title,thumb:x.thumb,index:i,kind:'met'})).concat(items.map((x,i)=>({title:x.title,thumb:x.thumb,index:i,kind:'commons'})));
        box.innerHTML=pics.length?pics.map(x=>'<button type="button" data-th-action="'+(x.kind==='met'?'met-view':'gallery-view')+'" data-index="'+x.index+'"><figure><img loading="lazy" decoding="async" fetchpriority="low" src="'+thEscape(x.thumb)+'" alt="'+thEscape(x.title)+'"><figcaption>'+thEscape(x.title)+'</figcaption></figure></button>').join(''):'<div class="scope-th-empty">No pictures found.</div>';
        return;
      }
      let html='';
      if(metItems.length)html+='<h3>Official museum objects · The Met Open Access</h3><p class="scope-th-note">These records are supplied by the museum API. Only objects marked Public Domain are shown with their images.</p><div class="scope-th-list">'+metItems.map((x,i)=>'<article class="scope-th-tile"><img loading="lazy" decoding="async" fetchpriority="low" src="'+thEscape(x.thumb)+'" alt="'+thEscape(x.title)+'"><b>'+thEscape(x.title)+'</b><small>'+thEscape(x.artist)+' · '+thEscape(x.date)+'</small><small>'+thEscape(x.culture)+' · '+thEscape(x.medium)+'</small><small>Public Domain · CC0</small><button class="scope-th-action" data-th-action="met-view" data-index="'+i+'">Inspect artefact</button></article>').join('')+'</div>';
      if(items.length)html+='<h3>Community-sourced open pictures</h3><div class="scope-th-list">'+items.map((x,i)=>'<article class="scope-th-tile"><img loading="lazy" decoding="async" fetchpriority="low" src="'+thEscape(x.thumb)+'" alt="'+thEscape(x.title)+'"><b>'+thEscape(x.title)+'</b><small>'+thEscape(x.description||'Collection image')+'</small><small>By: '+thEscape(x.artist||'Not listed')+' · Rights: '+thEscape(x.license)+'</small><button class="scope-th-action" data-th-action="gallery-view" data-index="'+i+'">View picture</button></article>').join('')+'</div>';
      box.innerHTML=html;
    }catch(e){box.innerHTML='<div class="scope-th-empty">'+thEscape(e.message||'Picture collection unavailable')+'</div>'}
  }

  const thMysteries=[
    {id:'bermuda',title:'The Bermuda Triangle',tag:'Ocean mystery',image:'Bermuda Triangle Atlantic ocean map ship',known:'The Bermuda Triangle is an informal region of the western North Atlantic. NOAA notes that storms, the Gulf Stream, shallow waters and human navigation errors can explain many maritime incidents. No official boundary is recognised, and there is no evidence that disappearances happen there more often than in other heavily travelled ocean regions.',open:'Individual historical losses still deserve careful case-by-case investigation. Some records are incomplete, and not every disappearance has a definitive explanation.',theory:'Popular stories mention magnetic anomalies, methane, Atlantis and supernatural forces. These claims are not established explanations. The compass discussion is about ordinary magnetic variation, not proof of a paranormal zone.',verdict:'A fascinating maritime legend, but the strongest available evidence favours weather, ocean conditions, navigation and incomplete historical records.',question:'Does NOAA find that disappearances happen more often there than in other busy ocean regions?',answer:'No. NOAA says there is no evidence of a higher frequency than in other large, well-travelled ocean areas.',source:'NOAA National Ocean Service',query:'Bermuda Triangle Atlantic ocean map ships Gulf Stream'},
    {id:'atlantis',title:'Atlantis: the lost city',tag:'Ancient world',image:'Atlantis ancient Greek city underwater ruins illustration',known:'Atlantis is described in Plato’s dialogues Timaeus and Critias. The story presents a powerful island society that was destroyed. The surviving ancient literary account is the starting point for the legend.',open:'Scholars debate whether Plato drew on earlier memories, political ideas or a philosophical story. No archaeological discovery has been accepted as proof of Plato’s Atlantis.',theory:'Proposed locations range from the Mediterranean to the Atlantic. Similarities to real disasters are interesting comparisons, not proof that Atlantis has been found.',verdict:'Treat Atlantis as an influential ancient story and a research question—not as a confirmed lost civilisation.',question:'Which ancient Greek philosopher is the main source for the Atlantis story?',answer:'Plato, especially in Timaeus and Critias.',source:'Plato, Timaeus and Critias; archaeological scholarship',query:'Plato Atlantis ancient Greek illustration ocean ruins'},
    {id:'nazca',title:'The Nazca Lines',tag:'Archaeology',image:'Nazca Lines Peru hummingbird aerial geoglyph',known:'The huge geoglyphs in Peru were made by removing dark surface stones to reveal lighter ground beneath. UNESCO dates major lines and figures to the period from about 500 BCE to 500 CE. They depict animals, plants and geometric forms.',open:'Researchers continue to investigate how the lines related to movement through the landscape, ceremony, water, society and belief. Interpretations vary by figure and context.',theory:'Ritual pathways and ceremonial meanings are supported in archaeological discussion. Claims that the lines were landing strips for extraterrestrials are not supported by archaeological evidence.',verdict:'An extraordinary human achievement. The most responsible account begins with the people who made them and the landscape they lived in.',question:'How were many of the lines made?',answer:'By clearing away darker surface stones to expose lighter soil underneath.',source:'UNESCO World Heritage Centre',query:'Nazca Lines Peru hummingbird spider aerial geoglyph'},
    {id:'voynich',title:'The Voynich Manuscript',tag:'Unsolved writing',image:'Voynich manuscript botanical manuscript page Beinecke',known:'Yale’s Beinecke Library preserves the illustrated manuscript, written in an unidentified script. Its pages include plant-like drawings, astronomical diagrams, bathing scenes and other illustrations. Scientific testing is consistent with a fifteenth-century manuscript.',open:'The script has not been reliably deciphered. Researchers continue to debate its language, purpose, authorship and whether it encodes meaningful text.',theory:'Suggestions include an unknown language, cipher, constructed system or elaborate hoax. None has achieved broad scholarly acceptance as a definitive solution.',verdict:'A real historical manuscript with an unresolved text. Do not present speculative translations as fact.',question:'Where is the manuscript held today?',answer:'At Yale University’s Beinecke Rare Book & Manuscript Library.',source:'Yale Beinecke Library',query:'Voynich manuscript page botanical drawings Beinecke'},
    {id:'pyramids',title:'How were the pyramids built?',tag:'Engineering mystery',image:'Giza Great Pyramid Egypt aerial view',known:'The pyramids at Giza were built by ancient Egyptian society as royal funerary monuments. Archaeology documents quarrying, transport, skilled labour, settlements and the organisation required for large construction projects.',open:'Researchers still examine the precise combination of ramps, lifting methods, transport routes and work organisation used at different stages of construction.',theory:'Alien builders and lost super-technology are not supported by archaeological evidence. The human engineering achievement is impressive without them.',verdict:'A genuine engineering puzzle with a strong archaeological record—not evidence of supernatural intervention.',question:'Were the pyramids built by an unknown alien civilisation?',answer:'There is no credible archaeological evidence for that claim; the builders were ancient Egyptians.',source:'The Metropolitan Museum of Art, Egyptian art and archaeology',query:'Giza Great Pyramid Egypt Sphinx aerial'},
    {id:'antikythera',title:'The Antikythera Mechanism',tag:'Ancient technology',image:'Antikythera mechanism bronze gears reconstruction',known:'Recovered from an ancient shipwreck near the Greek island of Antikythera, this complex geared device was used to model astronomical cycles and predict celestial events such as eclipses. It demonstrates sophisticated ancient Greek mechanical knowledge.',open:'Researchers continue to reconstruct its exact operation, original appearance and the broader history of similar devices that may not have survived.',theory:'It is sometimes called a computer. That is a useful analogy for a geared calculating instrument, not evidence of modern electronics or lost futuristic technology.',verdict:'A remarkable surviving example of ancient science and craftsmanship.',question:'What did the mechanism help calculate?',answer:'Astronomical cycles and events, including eclipses.',source:'Smithsonian National Museum of American History',query:'Antikythera mechanism bronze gears reconstruction museum'},
    {id:'tunguska',title:'The Tunguska Event',tag:'Space & Earth',image:'Tunguska 1908 flattened forest Siberia NASA',known:'In 1908, a powerful atmospheric explosion over a remote part of Siberia flattened extensive forest. NASA describes the event as an object entering the atmosphere and exploding before reaching the ground.',open:'The exact properties of the incoming object and details of the airburst are still studied. The remote location delayed scientific investigation.',theory:'An asteroid or comet fragment airburst is the leading scientific explanation. It does not require an impact crater because the object exploded in the atmosphere.',verdict:'A dramatic natural event that helped scientists understand the risks posed by near-Earth objects.',question:'Did the object necessarily leave a large impact crater?',answer:'No. The leading explanation is an atmospheric explosion above the ground.',source:'NASA History and NASA Earth Observatory',query:'Tunguska event 1908 flattened forest Siberia'},
    {id:'nostradamus',title:'Nostradamus and the prophecies',tag:'Prophecy & interpretation',image:'Nostradamus old book portrait Renaissance',known:'Michel de Nostredame, known as Nostradamus, published collections of cryptic verse in the sixteenth century. The language is often metaphorical, ambiguous and difficult to date precisely.',open:'Readers debate how particular passages should be translated and whether they refer to specific events at all.',theory:'Many viral predictions are matched to events after they happen, often through selective quotation or loose translation. That is not reliable evidence of successful forecasting.',verdict:'A useful case study in historical texts, translation and confirmation bias. Treat modern prediction claims cautiously.',question:'Why can vague prophecies seem accurate after an event?',answer:'People can reinterpret ambiguous wording to fit events they already know about; this is a form of confirmation bias.',source:'Historical editions and critical scholarship on Renaissance prophecy',query:'Nostradamus portrait old prophecy book manuscript'}
  ];
  function thMuseumStyles(){if(document.getElementById('scopeThMuseumStyles'))return;const s=document.createElement('style');s.id='scopeThMuseumStyles';s.textContent='.scope-th-museum-nav{display:flex;gap:8px;overflow-x:auto;padding:8px 0 12px;position:sticky;top:0;background:#fff;z-index:3}.scope-th-museum-nav button{white-space:nowrap}.scope-th-museum-section{margin:10px 0 18px}.scope-th-mystery-grid,.scope-th-book-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;margin:12px 0}.scope-th-mystery-card,.scope-th-book-card{border:1px solid #e6d7b4;border-radius:13px;padding:10px;background:#fff;min-width:0}.scope-th-mystery-card b,.scope-th-book-card b{display:block;margin:6px 0}.scope-th-mystery-card small,.scope-th-book-card small{display:block;color:#5d6470;line-height:1.4}.scope-th-mystery-card img,.scope-th-book-card img{width:100%;height:126px;object-fit:cover;border-radius:9px;background:#f3f0e8}.scope-th-reader{background:#fffdf7;border:1px solid #e8dfca;border-radius:12px;padding:14px;max-height:70vh;overflow:auto;line-height:1.75;white-space:pre-wrap;overflow-wrap:anywhere}.scope-th-reader pre{white-space:pre-wrap;overflow-wrap:anywhere;font:16px/1.8 Georgia,serif;color:#211f1a}.scope-th-mystery-article{line-height:1.65}.scope-th-mystery-article h3{margin:14px 0 5px}.scope-th-mystery-article p{margin:5px 0 12px}.scope-th-chip{display:inline-block;padding:4px 8px;border-radius:20px;background:#fff4d5;color:#765500;font-size:12px}.scope-th-quiz{border:1px solid #e6d7b4;border-radius:12px;padding:12px;margin:14px 0;background:#fffaf0}.scope-th-quiz button{margin:4px}.scope-th-book-reader iframe{width:100%;height:68vh;min-height:420px;border:0;border-radius:10px;background:#fff}@media(max-width:480px){.scope-th-mystery-grid,.scope-th-book-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.scope-th-reader{padding:10px}}';document.head.appendChild(s)}
  function thMuseumHome(){
    thMuseumStyles();
    const html='<p class="sub">Walk through history, inspect real artefacts, and investigate mysteries using evidence. Books and reading collections are kept in Library.</p><div class="scope-th-museum-nav"><button class="scope-th-action" aria-label="Objects" title="Objects" data-th-action="museum-tab" data-tab="objects">🏺</button><button class="scope-th-action" aria-label="Picture Gallery" title="Picture Gallery" data-th-action="museum-tab" data-tab="gallery">🖼️</button><button class="scope-th-action" aria-label="Mysteries" title="Mysteries" data-th-action="museum-tab" data-tab="mysteries">🔎</button><button class="scope-th-action" aria-label="Timeline" title="Timeline" data-th-action="museum-tab" data-tab="timeline">⌛</button></div><section id="scopeThMuseumObjects" class="scope-th-museum-section"><h3>Explore collections</h3><p class="sub">Search artefacts, artworks, archaeology, inventions and historical places.</p><div class="scope-th-tools"><input id="scopeThSearch" placeholder="Search: Egyptian art, fossils, Kenyan history…"><button class="scope-th-action" data-th-action="gallery-search">Search pictures</button></div><div class="scope-th-tools"><button class="scope-th-action" data-th-action="gallery-topic" data-query="Kenya archaeology artifacts museum">Kenya</button><button class="scope-th-action" data-th-action="gallery-topic" data-query="African kingdoms art archaeology">Africa</button><button class="scope-th-action" data-th-action="gallery-topic" data-query="ancient Egypt artefacts">Ancient Egypt</button><button class="scope-th-action" data-th-action="gallery-topic" data-query="ancient scientific instruments museum">Science & invention</button><button class="scope-th-action" data-th-action="gallery-topic" data-query="ancient maps navigation cartography">Ancient maps</button><button class="scope-th-action" data-th-action="gallery-topic" data-query="African textiles traditional clothing art">Textiles & fashion</button><button class="scope-th-action" data-th-action="gallery-topic" data-query="ancient coins currency collection">Coins & currency</button><button class="scope-th-action" data-th-action="gallery-topic" data-query="musical instruments museum collection">Musical instruments</button><button class="scope-th-action" data-th-action="gallery-topic" data-query="ancient architecture monuments">Architecture</button></div><div id="scopeThResults">Loading collection pictures…</div></section><section id="scopeThMuseumGallery" class="scope-th-museum-section hidden"><h3>Picture Gallery</h3><p class="sub">Browse pictures by subject. Each picture is labelled only with its name.</p><div class="scope-th-tools"><input id="scopeThGallerySearch" placeholder="Search pictures: artefacts, art, architecture, monuments…"><button class="scope-th-action" data-th-action="gallery-search">Search gallery</button></div><div class="scope-th-tools"><button class="scope-th-action" data-th-action="gallery-topic" data-query="Kenya historical artefacts">Kenya</button><button class="scope-th-action" data-th-action="gallery-topic" data-query="African art sculpture">African art</button><button class="scope-th-action" data-th-action="gallery-topic" data-query="world historical architecture">Architecture</button><button class="scope-th-action" data-th-action="gallery-topic" data-query="ancient scientific instruments">Science & invention</button></div><div id="scopeThGalleryResults" class="scope-th-photo-grid">Loading pictures…</div></section><section id="scopeThMuseumMysteries" class="scope-th-museum-section hidden"><h3>Curious Mysteries & Unsolved Questions</h3><p class="sub">Explore the evidence, what remains unknown, and which claims are speculation. New discoveries should change the story when evidence changes.</p><div class="scope-th-mystery-grid">'+thMysteries.map((m,i)=>'<article class="scope-th-mystery-card"><span class="scope-th-chip">'+thEscape(m.tag)+'</span><b>'+thEscape(m.title)+'</b><small>'+thEscape(m.verdict.slice(0,105))+'…</small><button class="scope-th-action" data-th-action="mystery-open" data-index="'+i+'">Investigate</button></article>').join('')+'</div></section><section id="scopeThMuseumTimeline" class="scope-th-museum-section hidden"><h3>Walk through time</h3><p class="sub">A quick journey through human discoveries. Select an era to explore its objects and stories.</p><div class="scope-th-list"><article class="scope-th-tile"><b>Prehistory</b><small>Early tools, rock art, fossils and the origins of human culture.</small><button class="scope-th-action" data-th-action="museum-explore-topic" data-query="prehistoric cave art stone tools fossils">Explore</button></article><article class="scope-th-tile"><b>Ancient civilisations</b><small>Egypt, Mesopotamia, Indus Valley, China, Greece and Rome.</small><button class="scope-th-action" data-th-action="museum-explore-topic" data-query="ancient civilisations museum artefacts">Explore</button></article><article class="scope-th-tile"><b>African kingdoms and societies</b><small>Great Zimbabwe, Aksum, Kush, Swahili coast, Benin and more.</small><button class="scope-th-action" data-th-action="museum-explore-topic" data-query="African kingdoms Great Zimbabwe Aksum Benin artefacts">Explore</button></article><article class="scope-th-tile"><b>Middle Ages to early modern world</b><small>Trade, navigation, manuscripts, science and cultural exchange.</small><button class="scope-th-action" data-th-action="museum-explore-topic" data-query="medieval manuscripts navigation scientific instruments">Explore</button></article><article class="scope-th-tile"><b>Modern discoveries</b><small>Medicine, space exploration, technology and the natural world.</small><button class="scope-th-action" data-th-action="museum-explore-topic" data-query="modern science space exploration museum objects">Explore</button></article></div></section>';
    thPanel('museum',html);
    thLoadGallery('African art');
  }
  function thMuseumTab(tab){
    ['objects','gallery','books','mysteries','timeline'].forEach(k=>{const el=$('scopeThMuseum'+k[0].toUpperCase()+k.slice(1));if(el)el.classList.toggle('hidden',k!==tab)});
    document.querySelectorAll('.scope-th-museum-nav button').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
    thState.galleryOnly=tab==='gallery';
    if(tab==='gallery')thLoadGallery('Kenyan art heritage');
    if(tab==='books'&&!thState.booksLoaded){thState.booksLoaded=true;thSearchBooks('African history')};
    if(tab==='mysteries'&&!thState.mysteriesLoaded){thState.mysteriesLoaded=true;const first=thMysteries[0];thLoadMysteryPreview(first)};
  }
  function thBookCollection(){
    thState.category='books';thState.galleryOnly=false;thState.booksLoaded=true;
    const html='<p class="sub">A quiet home for rare, historical and public-domain books. Books and archival publications belong here—not in Sports, Museum picture searches or other Theatre collections.</p><div class="scope-th-tools"><button class="scope-th-action" data-th-action="book-shelf">♡ My saved shelf</button></div><div class="scope-th-tools"><input id="scopeThBookSearch" placeholder="Search by title, author or subject"><button class="scope-th-action" data-th-action="book-search">Find books</button></div><h3>Browse subjects</h3><div class="scope-th-tools"><button class="scope-th-action" data-th-action="book-topic" data-query="African history">African history</button><button class="scope-th-action" data-th-action="book-topic" data-query="astronomy">Astronomy</button><button class="scope-th-action" data-th-action="book-topic" data-query="mythology">Mythology</button><button class="scope-th-action" data-th-action="book-topic" data-query="science history">Science</button><button class="scope-th-action" data-th-action="book-topic" data-query="Bermuda Triangle">Bermuda Triangle</button><button class="scope-th-action" data-th-action="book-topic" data-query="Atlantis">Atlantis</button><button class="scope-th-action" data-th-action="book-topic" data-query="Voynich manuscript">Voynich manuscript</button><button class="scope-th-action" data-th-action="book-topic" data-query="Nostradamus">Nostradamus</button></div><div id="scopeThBookResults"><p class="scope-th-note">Search the open catalogues by title, author or subject.</p></div>';
    thPanel('books',html);
  }
  window.scopeTheaterOpenBooks=thBookCollection;
  function thGameReserves(){
    thState.category='game-reserves';thState.galleryOnly=false;
    const html='<p class="sub">Take a virtual wildlife journey through real game reserves and national parks. Choose a destination to discover its animals, landscapes and conservation story. Start with Kenya, then explore Africa and the world.</p><h3>Kenya</h3><div class="scope-th-tools"><button class="scope-th-action" data-th-action="gallery-topic" data-query="Maasai Mara National Reserve Kenya wildlife lions elephants cheetahs">Maasai Mara</button><button class="scope-th-action" data-th-action="gallery-topic" data-query="Amboseli National Park Kenya elephants Mount Kilimanjaro">Amboseli</button><button class="scope-th-action" data-th-action="gallery-topic" data-query="Tsavo East Tsavo West National Parks Kenya elephants red earth">Tsavo East & West</button><button class="scope-th-action" data-th-action="gallery-topic" data-query="Lake Nakuru National Park Kenya flamingos rhinos">Lake Nakuru</button><button class="scope-th-action" data-th-action="gallery-topic" data-query="Samburu National Reserve Kenya Grevy zebra gerenuk elephants">Samburu</button><button class="scope-th-action" data-th-action="gallery-topic" data-query="Nairobi National Park Kenya wildlife giraffe rhino">Nairobi National Park</button></div><h3>Africa and beyond</h3><div class="scope-th-tools"><button class="scope-th-action" data-th-action="gallery-topic" data-query="Serengeti National Park Tanzania wildebeest lions">Serengeti</button><button class="scope-th-action" data-th-action="gallery-topic" data-query="Kruger National Park South Africa wildlife">Kruger</button><button class="scope-th-action" data-th-action="gallery-topic" data-query="Etosha National Park Namibia wildlife waterhole">Etosha</button><button class="scope-th-action" data-th-action="gallery-topic" data-query="Chobe National Park Botswana elephants">Chobe</button><button class="scope-th-action" data-th-action="gallery-topic" data-query="Yellowstone National Park wildlife bison wolves">Yellowstone</button><button class="scope-th-action" data-th-action="gallery-topic" data-query="Ranthambore National Park India tiger">Ranthambore</button></div><h3>Wildlife sightings and habitats</h3><div id="scopeThResults">Choose a reserve to explore animal pictures and stories.</div><p class="scope-th-note">Explore wildlife through open-licensed images. This is an educational discovery experience, not a live camera feed or a claim that animals are currently visible.</p>';
    thPanel('game-reserves',html);
  }
  function thWildlifeNature(){
    thState.category='wildlife';thState.galleryOnly=false;
    const html='<p class="sub">Explore the living world: mammals, birds, reptiles, insects, marine life, plants, habitats, ecosystems and fossils. Nature content is kept here rather than mixed into Museum artefact searches.</p><div class="scope-th-tools"><input id="scopeThSearch" placeholder="Search an animal, habitat, ecosystem or fossil"><button class="scope-th-action" data-th-action="gallery-search">Search nature</button></div><div class="scope-th-tools"><button class="scope-th-action" data-th-action="gallery-topic" data-query="African wildlife mammals">African wildlife</button><button class="scope-th-action" data-th-action="gallery-topic" data-query="birds of the world">Birds</button><button class="scope-th-action" data-th-action="gallery-topic" data-query="marine life coral reefs ocean animals">Oceans & marine life</button><button class="scope-th-action" data-th-action="gallery-topic" data-query="insects butterflies pollinators">Insects</button><button class="scope-th-action" data-th-action="gallery-topic" data-query="forests wetlands savannas ecosystems">Habitats</button><button class="scope-th-action" data-th-action="gallery-topic" data-query="dinosaurs fossils paleontology">Fossils & prehistoric life</button><button class="scope-th-action" data-th-action="gallery-topic" data-query="Kenya wildlife national parks">Kenya nature</button></div><div id="scopeThResults">Loading nature collection…</div><p class="scope-th-note">Images are sourced from open Wikimedia Commons records with available attribution and licence details.</p>';
    thPanel('wildlife',html);thLoadGallery('African wildlife mammals');
  }
  async function thSearchBooks(query){
    const box=$('scopeThBookResults');if(!box)return;box.innerHTML='<p class="scope-th-note">Searching open book catalogues…</p>';
    try{
      const [g,o]=await Promise.allSettled([
        fetch('https://gutendex.com/books/?search='+encodeURIComponent(query)+'&languages=en').then(r=>{if(!r.ok)throw new Error('Gutenberg catalogue unavailable');return r.json()}),
        fetch('https://openlibrary.org/search.json?q='+encodeURIComponent(query)+'&fields=key,title,author_name,first_publish_year,cover_i,ia,has_fulltext,public_scan_b&limit=12').then(r=>{if(!r.ok)throw new Error('Open Library unavailable');return r.json()})
      ]);
      const books=[];
      if(g.status==='fulfilled')for(const b of (g.value.results||[]).slice(0,12)){
        const fm=b.formats||{},plain=Object.entries(fm).find(([k,v])=>k.toLowerCase().startsWith('text/plain')&&/^https:\/\//.test(v));
        books.push({provider:'Project Gutenberg',title:b.title,author:(b.authors||[]).map(a=>a.name).join(', '),year:(b.authors||[])[0]?.death_year||'',cover:fm['image/jpeg']||'https://www.gutenberg.org/cache/epub/'+b.id+'/pg'+b.id+'.cover.medium.jpg',readUrl:plain?.[1]||'',ia:'',id:b.id,summary:(b.subjects||[]).slice(0,3).join(' · '),download:b.download_count||0});
      }
      if(o.status==='fulfilled')for(const b of (o.value.docs||[]).slice(0,12)){
        const ia=Array.isArray(b.ia)?b.ia.find(Boolean):'';
        books.push({provider:'Open Library',title:b.title,author:(b.author_name||[]).slice(0,2).join(', '),year:b.first_publish_year||'',cover:b.cover_i?'https://covers.openlibrary.org/b/id/'+b.cover_i+'-M.jpg':'',readUrl:'',ia:ia||'',id:b.key||b.title,summary:ia?'A scanned copy may be available in the in-app reader.':b.has_fulltext?'Full-text record listed; checking availability when opened.':'Catalogue record',download:0});
      }
      const cleanBooks=books.filter(b=>!thIsRemovedArchiveItem({title:b.title,id:b.id,ia:b.ia}));
      thState.books=cleanBooks;
      if(!cleanBooks.length){box.innerHTML='<p class="scope-th-empty">No books found. Try a broader title, author or subject.</p>';return}
      box.innerHTML='<div class="scope-th-book-grid">'+cleanBooks.map((b,i)=>'<article class="scope-th-book-card">'+(b.cover?'<img loading="lazy" decoding="async" fetchpriority="low" src="'+thEscape(b.cover)+'" alt="Book cover for '+thEscape(b.title)+'">':'<div class="scope-th-book-cover">📖</div>')+'<b>'+thEscape(b.title)+'</b><small>'+thEscape(b.author||'Author not listed')+(b.year?' · '+thEscape(b.year):'')+'</small><small>'+thEscape(b.provider)+' · '+thEscape(b.summary||'Open catalogue record')+'</small><button class="scope-th-action" data-th-action="book-open" data-index="'+i+'">'+(b.readUrl||b.ia?'Read in SCOPE':'View availability')+'</button><button class="scope-th-action" data-th-action="book-save" data-index="'+i+'">＋ My shelf</button></article>').join('')+'</div>';
    }catch(e){box.innerHTML='<p class="scope-th-empty">'+thEscape(e.message||'Book search is temporarily unavailable.')+'</p>'}
  }
  async function thOpenBook(index){
    const b=thState.books[index];if(!b)return;thState.activeBook=b;
    if(b.readUrl){
      thViewer(b.title,'<div class="scope-th-book-reader"><p class="scope-th-note">'+thEscape(b.author||'')+' · Public-domain text supplied by Project Gutenberg. Reading stays inside SCOPE.</p><div class="scope-th-viewer-actions"><button class="scope-th-action" data-th-action="reader-font" data-change="minus">A−</button><button class="scope-th-action" data-th-action="reader-font" data-change="plus">A+</button><button class="scope-th-action" data-th-action="reader-bookmark">Save reading position</button></div><div class="scope-th-reader"><pre id="scopeThBookText">Opening book…</pre></div></div>');
      try{const r=await fetch(b.readUrl);if(!r.ok)throw new Error('This text is not currently available to read.');const txt=await r.text();const pre=$('scopeThBookText');if(pre)pre.textContent=txt.slice(0,1800000);const wrap=pre?.closest('.scope-th-reader');if(wrap){const pos=Number(localStorage.getItem('scope_th_book_pos_'+b.id)||0);wrap.scrollTop=pos;wrap.addEventListener('scroll',()=>{localStorage.setItem('scope_th_book_pos_'+b.id,String(wrap.scrollTop))},{passive:true})}}catch(e){const pre=$('scopeThBookText');if(pre)pre.textContent=e.message+' Search another edition or try a scanned book.'}
      return;
    }
    if(b.ia){
      const src='https://archive.org/embed/'+encodeURIComponent(b.ia);
      return thViewer(b.title,'<div class="scope-th-book-reader"><p class="scope-th-note">'+thEscape(b.author||'')+' · Internet Archive BookReader embedded within SCOPE. Borrowing restrictions, if any, are controlled by the lending library.</p><iframe title="In-app book reader: '+thEscape(b.title)+'" src="'+src+'" allowfullscreen loading="lazy"></iframe></div>');
    }
    thViewer(b.title,'<div class="scope-th-empty">This catalogue record does not currently expose a readable copy. SCOPE will not send you to an outside page. Try another edition or a public-domain title.</div>');
  }
  function thSaveBook(index){
    const b=thState.books[index];if(!b)return;let shelf=[];try{shelf=JSON.parse(localStorage.getItem('scope_th_book_shelf')||'[]')}catch(_){}if(!shelf.some(x=>x.id===b.id)){shelf.unshift({id:b.id,title:b.title,author:b.author,provider:b.provider,cover:b.cover,readUrl:b.readUrl,ia:b.ia});localStorage.setItem('scope_th_book_shelf',JSON.stringify(shelf.slice(0,100)))}window.notify?.('Saved to My Shelf.');
  }
  function thShowShelf(){
    thBookCollection();let shelf=[];try{shelf=JSON.parse(localStorage.getItem('scope_th_book_shelf')||'[]')}catch(_){}const removed=shelf.filter(b=>thIsRemovedArchiveItem(b));removed.forEach(b=>{if(b.id)localStorage.removeItem('scope_th_book_pos_'+b.id);if(b.ia)localStorage.removeItem('scope_th_book_pos_'+b.ia)});shelf=shelf.filter(b=>!thIsRemovedArchiveItem(b));try{localStorage.setItem('scope_th_book_shelf',JSON.stringify(shelf))}catch(_){}thState.books=shelf;thState.booksLoaded=true;const box=$('scopeThBookResults');if(!box)return;box.innerHTML=shelf.length?'<h3>My Shelf</h3><div class="scope-th-book-grid">'+shelf.map((b,i)=>'<article class="scope-th-book-card">'+(b.cover?'<img loading="lazy" decoding="async" fetchpriority="low" src="'+thEscape(b.cover)+'" alt="Book cover">':'📖')+'<b>'+thEscape(b.title)+'</b><small>'+thEscape(b.author||'')+'</small><button class="scope-th-action" data-th-action="book-open" data-index="'+i+'">Open book</button><button class="scope-th-action" data-th-action="book-remove" data-index="'+i+'">Remove</button></article>').join('')+'</div>':'<p class="scope-th-empty">Your shelf is empty. Search for a book and save it here.</p>';
  }
  async function thLoadMysteryPreview(m){try{const pics=(await thCommons(m.query,3)).filter(x=>!thIsRemovedArchiveItem(x));const box=$('scopeThMuseumMysteries');if(!box||!pics.length)return;thState.gallery=pics;thState.metObjects=[];const imgs='<div class="scope-th-list">'+pics.map((p,i)=>'<button type="button" class="scope-th-picture-thumb" data-th-action="gallery-view" data-index="'+i+'"><img loading="lazy" decoding="async" fetchpriority="low" src="'+thEscape(p.thumb)+'" alt="'+thEscape(p.title)+'"><small>'+thEscape(p.title)+' · '+thEscape(p.license)+'</small></button>').join('')+'</div>';box.insertAdjacentHTML('beforeend','<h3>Featured images · '+thEscape(m.title)+'</h3>'+imgs)}catch(_){}}
  async function thOpenMystery(index){
    const m=thMysteries[index];if(!m)return;
    thViewer(m.title,'<div class="scope-th-mystery-article"><span class="scope-th-chip">'+thEscape(m.tag)+'</span><div id="scopeThMysteryImages">Finding collection pictures…</div><h3>What we know</h3><p>'+thEscape(m.known)+'</p><h3>What remains open</h3><p>'+thEscape(m.open)+'</p><h3>Popular theories—and the evidence</h3><p>'+thEscape(m.theory)+'</p><h3>Evidence-based conclusion</h3><p>'+thEscape(m.verdict)+'</p><div class="scope-th-quiz"><b>Quick knowledge check</b><p>'+thEscape(m.question)+'</p><button class="scope-th-action" data-th-action="mystery-answer" data-index="'+index+'">Reveal answer</button><p id="scopeThMysteryAnswer" class="hidden">'+thEscape(m.answer)+'</p></div><p class="scope-th-note">Research trail: '+thEscape(m.source)+'. This exhibit distinguishes documented evidence from interpretation and legend.</p></div>');
    try{const pics=(await thCommons(m.query,4)).filter(x=>!thIsRemovedArchiveItem(x));const box=$('scopeThMysteryImages');if(box&&pics.length){thState.gallery=pics;thState.metObjects=[];box.innerHTML='<div class="scope-th-list">'+pics.map((p,i)=>'<button type="button" class="scope-th-picture-thumb" data-th-action="gallery-view" data-index="'+i+'"><img loading="lazy" decoding="async" fetchpriority="low" src="'+thEscape(p.thumb)+'" alt="'+thEscape(p.title)+'"><small>'+thEscape(p.title)+' · '+thEscape(p.license)+'</small></button>').join('')+'</div>'}else if(box)box.textContent='No images are available for this topic right now.'}catch(_){const box=$('scopeThMysteryImages');if(box)box.textContent='Images are temporarily unavailable.'}
  }

  async function thSports(){
    const choices=[['Premier League','eng.1'],['LaLiga','esp.1'],['Bundesliga','ger.1'],['Serie A','ita.1'],['Ligue 1','fra.1'],['Champions League','uefa.champions'],['AFCON','africa.cup_of_nations']];
    const sportTiles=[['football','⚽','Football','Leagues, clubs, match centre, tactics and history'],['basketball','🏀','Basketball','NBA, FIBA, leagues, players and skills'],['rugby','🏉','Rugby','Union, sevens, international competitions'],['cricket','🏏','Cricket','Test, ODI, T20 and county cricket'],['tennis','🎾','Tennis','Grand Slams, tours, players and rankings'],['athletics','🏃','Athletics','Track, field, road running and records'],['volleyball','🏐','Volleyball','Indoor, beach and international play'],['swimming','🏊','Swimming','Swimming, diving and aquatic sports'],['boxing','🥊','Boxing','Amateur and professional boxing'],['cycling','🚴','Cycling','Road, track, mountain and BMX'],['motorsport','🏎️','Motorsport','Formula racing, rally and endurance'],['badminton','🏸','Badminton','Singles, doubles and world tours'],['hockey','🏑','Hockey','Field hockey and international events'],['golf','⛳','Golf','Tours, majors and player profiles'],['gymnastics','🤸','Gymnastics','Artistic, rhythmic and trampoline'],['esports','🎮','Esports','Competitive gaming and teams']];
    const organisations=[['World Athletics','Track, field and road-running news','https://worldathletics.org/'],['World Rugby','Rugby competitions, rules and stories','https://www.world.rugby/'],['International Cricket Council','International cricket and tournaments','https://www.icc-cricket.com/'],['FIBA','Basketball competitions and development','https://www.fiba.basketball/'],['International Tennis Federation','Tennis events and development','https://www.itftennis.com/'],['World Aquatics','Swimming, diving and aquatic events','https://www.worldaquatics.com/'],['International Olympic Committee','Olympic sports, athletes and history','https://olympics.com/'],['UCI','Cycling competitions and disciplines','https://www.uci.org/']];
    const tiles=sportTiles.map(x=>'<button type="button" class="scope-th-sport-card" data-th-action="sports-category" data-sport="'+x[0]+'"><span>'+x[1]+'</span><b>'+x[2]+'</b><small>'+x[3]+'</small></button>').join('');
    const sources=organisations.map(x=>'<a class="scope-th-sport-source" href="'+x[2]+'" target="_blank" rel="noopener noreferrer"><b>'+thEscape(x[0])+'</b><small>'+thEscape(x[1])+'</small></a>').join('');
    thPanel('sports','<p class="sub">A complete sports space—not just football. Explore different sports, athletes, skills, rules, major competitions and official sports organisations. Football scores are one part of the centre.</p><h3>Explore sports</h3><div class="scope-th-sport-grid">'+tiles+'</div><div class="card"><h3>Discover athletes & sporting legends</h3><p class="sub">Search for athlete profiles across different sports.</p><div class="scope-th-tools"><input id="scopeThAthleteSearch" placeholder="Search an athlete, team or sporting legend"><button class="scope-th-action" data-th-action="athlete-search">Search profiles</button></div><div id="scopeThAthleteResults"></div></div><div class="card"><h3>Sports news, rules & organisations</h3><p class="sub">Explore official competitions, athlete development, rules and sporting stories.</p><div class="scope-th-sport-sources">'+sources+'</div></div><div class="card"><h3>More than match results</h3><p class="sub">Open a section to explore useful sports knowledge beyond scores and fixtures.</p><div class="scope-th-sport-grid"><button type="button" class="scope-th-sport-card" data-th-action="sports-topic" data-topic="athlete-stories"><span>🏅</span><b>Athlete stories</b><small>Records, biographies and achievements.</small></button><button type="button" class="scope-th-sport-card" data-th-action="sports-topic" data-topic="rules-skills"><span>📘</span><b>Rules & skills</b><small>Learn how different sports are played.</small></button><button type="button" class="scope-th-sport-card" data-th-action="sports-topic" data-topic="sports-science"><span>🧠</span><b>Sports science</b><small>Training, recovery and performance education.</small></button><button type="button" class="scope-th-sport-card" data-th-action="sports-topic" data-topic="health-fitness"><span>❤️</span><b>Sports health & fitness</b><small>Warm-ups, conditioning, hydration, recovery and injury prevention.</small></button><button type="button" class="scope-th-sport-card" data-th-action="sports-topic" data-topic="global-events"><span>🌍</span><b>Global events</b><small>Discover international competitions and local sporting culture.</small></button></div></div>');
    const select=$('scopeThLeague');if(select){select.value=localStorage.getItem('scope_theater_league')||'eng.1';select.addEventListener('change',()=>{localStorage.setItem('scope_theater_league',select.value);thUpdateFollowButton()})}
    await thLoadScores(select?.value||'eng.1');thRenderFollowed();thUpdateFollowButton();
  }
  function thOpenSportsTopic(topic){
    const pages={
      'athlete-stories':{title:'Athlete stories & sporting legends',intro:'Explore the journeys, records and achievements of athletes across different sports.',sections:[['Discover athletes','Search athlete profiles by name, sport, country or team. Use the athlete search on the Sports Center page to find a specific person.'],['What you can explore','Career milestones, major titles, world records, Olympic achievements, biographies and the people who shaped each sport.']],links:[['Olympics · Athletes','https://olympics.com/en/athletes'],['World Athletics · Athletes','https://worldathletics.org/athletes'],['FIFA · Players','https://www.fifa.com/'] ]},
      'rules-skills':{title:'Rules & sporting skills',intro:'Learn how sports are played, how competitions are judged and how athletes develop technique.',sections:[['Rules of play','Understand scoring, fouls, court or field dimensions, equipment and referee decisions. Rules differ by sport and competition.'],['Skills and technique','Explore beginner skills, movement patterns, teamwork, tactics and coaching fundamentals.']],links:[['Olympics · Sports and rules','https://olympics.com/en/sports'],['World Rugby · Laws','https://www.world.rugby/the-game/laws'],['FIFA · Football rules','https://www.theifab.com/laws/latest/'] ]},
      'sports-science':{title:'Sports science & performance',intro:'Understand the science behind training, performance, recovery and safe participation.',sections:[['Training principles','Progressive training, strength, endurance, mobility, coordination, rest and sensible workload planning.'],['Recovery and performance','Sleep, rest days, hydration, monitoring fatigue and returning gradually after a break.']],links:[['International Olympic Committee · Athlete health','https://olympics.com/athlete365/'],['World Athletics · Health and science','https://worldathletics.org/'] ]},
      'health-fitness':{title:'Sports health & fitness',intro:'Practical, evidence-informed education for safer exercise and long-term physical wellbeing.',sections:[['Warm-up and cool-down','Begin with light movement and activity-specific preparation. Reduce intensity gradually after exercise.'],['Hydration and nutrition','Drink regularly, especially in heat and during prolonged activity. Aim for balanced meals and avoid extreme diets or unverified performance products.'],['Injury prevention and recovery','Build activity gradually, use suitable equipment and technique, allow recovery, and stop exercising if you experience significant pain, dizziness or unusual symptoms. Seek qualified medical care for injuries or concerning symptoms.'],['Fitness foundations','Explore cardiovascular endurance, strength, flexibility, balance and coordination at a level appropriate to your age and ability.']],links:[['WHO · Physical activity','https://www.who.int/news-room/fact-sheets/detail/physical-activity'],['NHS · Exercise','https://www.nhs.uk/live-well/exercise/'],['IOC · Athlete health','https://olympics.com/athlete365/'] ]},
      'global-events':{title:'Global sporting events',intro:'Discover major competitions, international sporting calendars and the cultures that shape sport around the world.',sections:[['International competitions','Explore the Olympic and Paralympic Games, world championships, continental competitions and major tours. Dates and qualification rules vary by organiser.'],['African and Kenyan sport','Follow regional championships, national federations, local leagues and athlete development programmes.']],links:[['Olympics','https://olympics.com/'],['African Union Sports Council','https://sportscouncil.au.int/'],['National Olympic Committee of Kenya','https://olympics.ke/'] ]}
    };
    const p=pages[topic];if(!p)return;
    const sections=p.sections.map(s=>'<section class="card" style="margin:10px 0"><h3>'+thEscape(s[0])+'</h3><p>'+thEscape(s[1])+'</p></section>').join('');
    const links=p.links.map(a=>'<a class="scope-th-sport-source" href="'+a[1]+'" target="_blank" rel="noopener noreferrer"><b>'+thEscape(a[0])+'</b><small>Open trusted resource</small></a>').join('');
    thViewer(p.title,'<p class="sub">'+thEscape(p.intro)+'</p>'+sections+'<h3>Trusted resources</h3><div class="scope-th-sport-sources">'+links+'</div><p class="scope-th-note">Educational information only. It does not replace advice from a qualified coach or healthcare professional.</p>');
    const back=$('scopeTheaterViewer')?.querySelector('[data-th-back]');if(back)back.textContent='← Back to Sports Center';
  }
  function thSportsCategory(sport){
    const catalog={
      football:{name:'Football',icon:'⚽',about:'Explore club and international football, tactics, competitions, refereeing, player profiles and the history of the game.',links:[['FIFA','https://www.fifa.com/'],['CAF','https://www.cafonline.com/'],['FKF','https://footballkenya.org/'],['UEFA','https://www.uefa.com/']]},
      basketball:{name:'Basketball',icon:'🏀',about:'Follow basketball leagues, international tournaments, player profiles, coaching, court skills and the development of the game.',links:[['FIBA','https://www.fiba.basketball/'],['NBA','https://www.nba.com/'],['WNBA','https://www.wnba.com/']]},
      rugby:{name:'Rugby',icon:'🏉',about:'Discover rugby union, sevens, national teams, club competitions, rules and player stories.',links:[['World Rugby','https://www.world.rugby/'],['Kenya Rugby Union','https://www.kru.co.ke/']]},
      cricket:{name:'Cricket',icon:'🏏',about:'Explore Test cricket, one-day internationals, T20, domestic competitions, player profiles and cricket skills.',links:[['ICC','https://www.icc-cricket.com/'],['Cricket Kenya','https://www.cricketkenya.org/']]},
      tennis:{name:'Tennis',icon:'🎾',about:'Discover the Grand Slams, ATP and WTA tours, rankings, tennis history and player profiles.',links:[['ITF','https://www.itftennis.com/'],['ATP Tour','https://www.atptour.com/'],['WTA','https://www.wtatennis.com/']]},
      athletics:{name:'Athletics',icon:'🏃',about:'Explore sprinting, middle and long distance, jumps, throws, road running, cross-country and Kenyan athletics legends.',links:[['World Athletics','https://worldathletics.org/'],['Athletics Kenya','https://athleticskenya.or.ke/']]},
      volleyball:{name:'Volleyball',icon:'🏐',about:'Follow indoor and beach volleyball, national teams, tournaments, techniques and player profiles.',links:[['Volleyball World','https://www.volleyballworld.com/'],['FIVB','https://www.fivb.com/']]},
      swimming:{name:'Swimming & Aquatics',icon:'🏊',about:'Discover swimming, diving, artistic swimming, water polo and open-water events.',links:[['World Aquatics','https://www.worldaquatics.com/']]},
      boxing:{name:'Boxing',icon:'🥊',about:'Learn about boxing disciplines, athletes, competition history, technique and safety in sport.',links:[['World Boxing','https://worldboxing.org/'],['IBA','https://www.iba.sport/']]},
      cycling:{name:'Cycling',icon:'🚴',about:'Explore road racing, track cycling, mountain biking, BMX, stage races and endurance.',links:[['UCI','https://www.uci.org/']]},
      motorsport:{name:'Motorsport',icon:'🏎️',about:'Discover Formula racing, rally, endurance racing, karting, engineering and driver profiles.',links:[['FIA','https://www.fia.com/'],['Formula 1','https://www.formula1.com/']]},
      badminton:{name:'Badminton',icon:'🏸',about:'Explore singles, doubles, major championships, rankings and badminton skills.',links:[['BWF','https://bwfbadminton.com/']]},
      hockey:{name:'Field Hockey',icon:'🏑',about:'Follow field hockey, international competitions, rules and athlete profiles.',links:[['FIH','https://www.fih.hockey/']]},
      golf:{name:'Golf',icon:'⛳',about:'Explore golf majors, tours, player profiles, courses and the rules of the game.',links:[['PGA Tour','https://www.pgatour.com/'],['The R&A','https://www.randa.org/']]},
      gymnastics:{name:'Gymnastics',icon:'🤸',about:'Discover artistic, rhythmic and trampoline gymnastics, competitions and athlete stories.',links:[['World Gymnastics','https://www.gymnastics.sport/']]},
      esports:{name:'Esports',icon:'🎮',about:'Explore competitive gaming, teams, tournaments, strategy and responsible play.',links:[['IESF','https://iesf.org/']]}
    };
    const x=catalog[sport]||catalog.football;
    const links=x.links.map(a=>'<a class="scope-th-sport-source" href="'+a[1]+'" target="_blank" rel="noopener noreferrer"><b>'+thEscape(a[0])+'</b><small>Official sport organisation or competition</small></a>').join('');
    const footballMatchCentre=sport==='football'?'<section class="scope-th-football-centre"><h3>Football match centre</h3><p class="sub">Your football schedule and broadcast destination, together in one place.</p><div class="scope-th-sport-grid"><button type="button" class="scope-th-sport-card" data-th-action="football-fixtures"><span>📅</span><b>Today’s fixtures & scores</b><small>Daily matches, current scores and live match status.</small></button><button type="button" class="scope-th-sport-card" data-th-action="football-live-tv"><span>📺</span><b>Live Football TV</b><small>Official broadcasts when the required rights are secured.</small></button></div></section>':'';
    thPanel('sports','<button type="button" class="scope-th-action" data-th-action="sports-home">← All sports</button><div class="scope-th-sport-feature"><span>'+x.icon+'</span><div><h3>'+thEscape(x.name)+'</h3><p>'+thEscape(x.about)+'</p></div></div>'+footballMatchCentre+'<h3>Explore competitions & learn more</h3><div class="scope-th-sport-sources">'+links+'</div><div class="card"><h3>Athlete profiles</h3><p class="sub">Find athletes, champions and sporting legends in this sport.</p><div class="scope-th-tools"><input id="scopeThAthleteSearch" placeholder="Search '+thEscape(x.name)+' athletes"><button class="scope-th-action" data-th-action="athlete-search">Search profiles</button></div><div id="scopeThAthleteResults"></div></div><div class="scope-th-note">SCOPE brings different sports together. Competition coverage and broadcast availability depend on each official organiser and country.</div>');
  }
  function thOpenFootballFixtures(){
    thViewer('Today’s fixtures & scores','<p class="sub">Today’s matches across major competitions. Scores and match status refresh automatically while this page is open.</p><button type="button" class="scope-th-action" data-th-action="football-refresh">↻ Refresh matches</button><div id="scopeThFootballFixtures" aria-live="polite" class="scope-th-football-fixtures">Loading today’s fixtures…</div><p id="scopeThFootballStatus" class="scope-th-note" role="status">Connecting to the match-data provider…</p>');
    $('scopeTheaterViewer')?.querySelector('[data-th-back]')?.replaceChildren(document.createTextNode('← Back to Football'));
    if(!window.__scopeThFootballRefreshTimer)window.__scopeThFootballRefreshTimer=window.setInterval(()=>{const viewer=$('scopeTheaterViewer');if(viewer&&!viewer.classList.contains('hidden')&&$('scopeThFootballFixtures'))thLoadDailyFootballFixtures()},60000);
    thLoadDailyFootballFixtures();
  }
  async function thLoadDailyFootballFixtures(){
    const list=$('scopeThFootballFixtures'),status=$('scopeThFootballStatus');if(!list||!status)return;
    const now=new Date(),date=now.getFullYear()+String(now.getMonth()+1).padStart(2,'0')+String(now.getDate()).padStart(2,'0');
    const leagues=[['Premier League','eng.1'],['La Liga','esp.1'],['Bundesliga','ger.1'],['Serie A','ita.1'],['Ligue 1','fra.1'],['UEFA Champions League','uefa.champions'],['AFCON','africa.cup_of_nations'],['FKF Premier League','ken.1']];
    status.textContent='Refreshing today’s fixtures and scores…';
    const responses=await Promise.allSettled(leagues.map(async([name,key])=>{
      const url='https://site.api.espn.com/apis/site/v2/sports/soccer/'+encodeURIComponent(key)+'/scoreboard?dates='+date+'&limit=100';
      const response=await fetch(url,{cache:'no-store'});if(!response.ok)throw new Error(name+' feed unavailable');
      const data=await response.json();return (data.events||[]).map(event=>({event,league:name}));
    }));
    const groups=responses.filter(x=>x.status==='fulfilled').map(x=>x.value),rows=groups.flat().sort((a,b)=>new Date(a.event.date||0)-new Date(b.event.date||0));
    list.replaceChildren();
    if(!groups.length){list.innerHTML='<div class="scope-th-empty">The live match-data service is temporarily unavailable. No sample fixtures are shown.</div>';status.textContent='Match data could not be refreshed. Try again later.';return}
    if(!rows.length){list.innerHTML='<div class="scope-th-empty">No fixtures are listed for today by the available competitions. Check again later.</div>';status.textContent='Checked the available score feeds. Some competitions may not publish fixtures through this provider.';return}
    rows.forEach(({event,league})=>{
      const competition=event.competitions?.[0]||{},teams=competition.competitors||[],home=teams.find(x=>x.homeAway==='home')||teams[0]||{},away=teams.find(x=>x.homeAway==='away')||teams[1]||{},state=competition.status?.type||event.status?.type||{};
      const card=document.createElement('article');card.className='scope-th-match';card.dataset.live=String(state.state==='in');
      const meta=document.createElement('div');meta.className='scope-th-live';meta.textContent=(state.state==='in'?'● LIVE · ':'')+league+' · '+(state.shortDetail||state.detail||'Scheduled');
      const score=document.createElement('div');score.className='scope-th-score';
      const h=document.createElement('span');h.className='scope-th-team';h.textContent=home.team?.displayName||'Home';
      const result=document.createElement('b');result.textContent=(home.score??'–')+' : '+(away.score??'–');
      const a=document.createElement('span');a.className='scope-th-team';a.textContent=away.team?.displayName||'Away';
      score.append(h,result,a);card.append(meta,score);list.appendChild(card);
    });
    const updated=new Intl.DateTimeFormat('en-KE',{hour:'2-digit',minute:'2-digit',timeZone:'Africa/Nairobi'}).format(new Date());
    status.textContent='Updated '+updated+' (East Africa Time). Scores supplied by ESPN; refreshes every minute while this page is open.';
  }
  function thOpenFootballTV(){
    thViewer('Live Football TV','<div class="scope-th-note"><b>Feature not yet available.</b><p>SCOPE has not yet acquired the broadcast licences and provider agreements needed to show live football matches.</p><p>Live sports rights are licensed by competition, broadcaster and territory. When SCOPE secures the required rights for Kenya and other supported countries, authorised streams can appear here.</p><p>Until then, SCOPE will not rebroadcast unauthorised streams or protected match footage.</p></div>');
    $('scopeTheaterViewer')?.querySelector('[data-th-back]')?.replaceChildren(document.createTextNode('← Back to Football'));
  }

  async function thSearchAthletes(){
    const q=($('scopeThAthleteSearch')?.value||'').trim(),box=$('scopeThAthleteResults');if(!box)return;
    if(!q){box.innerHTML='<div class="scope-th-empty">Enter an athlete or team name first.</div>';return}
    box.innerHTML='Searching athlete profiles…';
    try{
      const url='https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch='+encodeURIComponent(q+' athlete')+'&format=json&origin=*&srlimit=8';
      const r=await fetch(url);if(!r.ok)throw new Error('Athlete search is temporarily unavailable');
      const data=await r.json(),rows=data.query?.search||[];
      box.innerHTML=rows.length?'<div class="scope-th-athlete-results">'+rows.map(x=>'<a class="scope-th-athlete-result" href="https://en.wikipedia.org/?curid='+Number(x.pageid)+'" target="_blank" rel="noopener noreferrer"><b>'+thEscape(x.title)+'</b><small>'+thEscape(String(x.snippet||'').replace(/<[^>]*>/g,'').slice(0,180))+'</small></a>').join('')+'</div>':'<div class="scope-th-empty">No athlete profiles found. Try a shorter name or another spelling.</div>';
    }catch(e){box.innerHTML='<div class="scope-th-empty">'+thEscape(e.message||'Athlete search unavailable')+'</div>'}
  }
  function thUpdateFollowButton(){
    const select=$('scopeThLeague'),button=$('theater')?.querySelector('[data-th-action="follow-league"]');if(!select||!button)return;
    const names={'eng.1':'Premier League','esp.1':'LaLiga','ger.1':'Bundesliga','ita.1':'Serie A','fra.1':'Ligue 1','uefa.champions':'Champions League','africa.cup_of_nations':'AFCON'};
    const name=names[select.value]||select.value;let saved=[];try{saved=JSON.parse(localStorage.getItem('scope_theater_followed_leagues')||'[]')}catch(_){}
    const following=saved.includes(name);button.textContent=following?'✓ Following':'＋ Follow competition';button.classList.toggle('active',following);button.setAttribute('aria-pressed',String(following));
  }
  function thRenderFollowed(){
    const box=$('scopeThFollowed');if(!box)return;let saved=[];try{saved=JSON.parse(localStorage.getItem('scope_theater_followed_leagues')||'[]')}catch(_){}
    const ids={'Premier League':'eng.1','LaLiga':'esp.1','Bundesliga':'ger.1','Serie A':'ita.1','Ligue 1':'fra.1','Champions League':'uefa.champions','AFCON':'africa.cup_of_nations'};
    box.innerHTML='<div class="scope-th-heading">Following</div>'+(saved.length?saved.map(name=>'<div class="scope-th-followed-row"><b>'+thEscape(name)+'</b><span>Following</span><button type="button" class="scope-th-action" data-th-action="open-followed" data-league="'+(ids[name]||'eng.1')+'">Open</button><button type="button" class="scope-th-action" data-th-action="unfollow-league" data-name="'+thEscape(name)+'">Unfollow</button></div>').join(''):'<small class="scope-mini">Follow competitions to keep them here.</small>');
  }
  async function thLoadScores(key){
    const box=$('scopeThResults');if(!box)return;box.innerHTML='Updating scores…';
    try{const r=await fetch('https://site.api.espn.com/apis/site/v2/sports/soccer/'+encodeURIComponent(key)+'/scoreboard');if(!r.ok)throw new Error('Score service unavailable');const j=await r.json(),events=j.events||[];
      if(!events.length){box.innerHTML='<div class="scope-th-empty">No fixtures are listed right now. Try another competition or refresh later.</div>';return}
      box.innerHTML=events.slice(0,30).map(ev=>{const c=ev.competitions?.[0]||{},t=c.competitors||[],h=t.find(x=>x.homeAway==='home')||t[0]||{},a=t.find(x=>x.homeAway==='away')||t[1]||{},st=c.status?.type||ev.status?.type||{};return '<div class="scope-th-match"><div class="scope-th-team">'+thEscape(h.team?.displayName||'Home')+'</div><div><div class="scope-th-score">'+thEscape(h.score??'–')+' : '+thEscape(a.score??'–')+'</div><div class="scope-th-live">'+(st.state==='in'?'● LIVE · ':'')+thEscape(st.shortDetail||st.detail||'Scheduled')+'</div></div><div class="scope-th-team">'+thEscape(a.team?.displayName||'Away')+'</div></div>'}).join('');
    }catch(_){box.innerHTML='<div class="scope-th-empty">The match-centre feed is unavailable at the moment. Try again later.</div>'}
  }
  async function thArchive(key){
    const movie=key==='movies';
    thPanel(key,'<p class="sub">'+(movie?'Search films and documentaries. Compatible openly licensed or public-domain video files play here in SCOPE.':'Search music recordings and listen to compatible openly licensed or public-domain audio here in SCOPE.')+'</p><div class="scope-th-tools"><input id="scopeThSearch" placeholder="'+(movie?'Film, actor, country or subject':'Artist, song, instrument or genre')+'"><button class="scope-th-action" data-th-action="archive-search" data-kind="'+key+'">Search</button></div><div class="scope-th-tools">'+(movie?['public domain classic film','silent cinema','documentary','animation','African cinema','nature documentary']:['African music','jazz','classical music','traditional music']).map(q=>'<button class="scope-th-action" data-th-action="archive-topic" data-kind="'+key+'" data-query="'+q+'">'+q+'</button>').join('')+'</div><div id="scopeThResults">Search to discover available titles.</div><div class="scope-th-note">Only files with a clear public-domain or Creative Commons/open-licence indication are enabled for in-app playback. SCOPE does not unlock paid catalogues or copy protected media.</div>');
  }
  async function thSearchArchive(key,query){
    const box=$('scopeThResults');if(!box)return;box.innerHTML=key==='movies'?'Searching films and checking viewing rights…':'Searching music and preparing playable tracks…';
    const type=key==='movies'?'movies':'audio';
    try{
      const url='https://archive.org/advancedsearch.php?q='+encodeURIComponent('mediatype:'+type+' AND '+query)+'&fl[]=identifier&fl[]=title&fl[]=year&fl[]=description&fl[]=rights&fl[]=licenseurl&fl[]=creator&rows=20&page=1&output=json';
      const r=await fetch(url);if(!r.ok)throw new Error('Open archive search unavailable');
      const data=await r.json(),docs=(data.response?.docs||[]).filter(d=>!thIsRemovedArchiveItem(d));
      if(!docs.length){box.innerHTML='<div class="scope-th-empty">No matching titles found. Try a broader search.</div>';return}
      const records=await Promise.all(docs.slice(0,16).map(async d=>{
        let meta={};try{const mr=await fetch('https://archive.org/metadata/'+encodeURIComponent(d.identifier));if(mr.ok)meta=await mr.json()}catch(_){}
        const rights=String(d.rights||d.licenseurl||meta.metadata?.rights||meta.metadata?.licenseurl||'').toLowerCase();
        const open=/public domain|creativecommons|creative commons|cc0|cc-by|cc-by-sa|cc by/.test(rights);
        const files=meta.files||[];
        const file=files.find(f=>key==='movies'?/^(mpeg4|h\.264|ogv|webm|mp4)$/i.test(String(f.format||'')):/^(mp3|ogg vorbis|flac|wav|ogg)$/i.test(String(f.format||'')))||files.find(f=>{const n=String(f.name||'').toLowerCase();return key==='movies'?['.mp4','.webm','.ogv'].some(ext=>n.endsWith(ext)):['.mp3','.ogg','.flac','.wav'].some(ext=>n.endsWith(ext))});
        const creator=String(d.creator||meta.metadata?.creator||'').replace(/<[^>]*>/g,'').split(';')[0].slice(0,120);
        const rightsLabel=/public domain/.test(rights)?'Public domain':/creative commons|creativecommons|cc0|cc-by/.test(rights)?'Creative Commons / open licence':'Rights not verified';
        return {title:d.title||d.identifier,creator,year:d.year||meta.metadata?.year||'',description:String(d.description||meta.metadata?.description||'').replace(/<[^>]*>/g,'').slice(0,220),rights,rightsLabel,open,media:file?'https://archive.org/download/'+encodeURIComponent(d.identifier)+'/'+String(file.name).split('/').map(encodeURIComponent).join('/'):'',thumb:'https://archive.org/services/img/'+encodeURIComponent(d.identifier),key};
      }));
      thState.archive=records.filter(x=>!thIsRemovedArchiveItem(x));
      if(key==='music'){
        thState.archive=thState.archive.filter(x=>x.open&&x.media);
        const tracks=thState.archive;
        box.innerHTML=tracks.length?'<div class="scope-th-track-list">'+tracks.map((x,i)=>'<article class="scope-th-track-row"><div class="scope-th-track-meta"><b>'+thEscape(x.title)+'</b><small>'+thEscape(x.creator||'Artist not listed')+(x.year?' · '+thEscape(x.year):'')+'</small><small>'+thEscape(x.rightsLabel)+'</small></div><button type="button" class="scope-th-action" data-th-action="archive-play" data-index="'+i+'">▶ Play</button></article>').join('')+'</div>':'<div class="scope-th-empty">No playable open-licence recordings were found. Try another artist, genre or subject.</div>';
      }else{
        const items=thState.archive;
        box.innerHTML=items.length?'<div class="scope-th-list">'+items.map((x,i)=>'<article class="scope-th-tile"><img loading="lazy" decoding="async" fetchpriority="low" src="'+thEscape(x.thumb)+'" alt="'+thEscape(x.title)+'"><b>'+thEscape(x.title)+'</b><small>'+thEscape(x.year)+' '+thEscape(x.description)+'</small><small><b>'+thEscape(x.rightsLabel)+'</b> · '+(x.media?'Compatible video file available':'No compatible video file')+'</small><button type="button" class="scope-th-action" data-th-action="archive-play" data-index="'+i+'" '+(x.open&&x.media?'':'disabled')+'>'+(x.open&&x.media?'▶ Play in SCOPE':'Not cleared for in-app playback')+'</button></article>').join('')+'</div>':'<div class="scope-th-empty">No film records found.</div>';
      }
    }catch(e){box.innerHTML='<div class="scope-th-empty">'+thEscape(e.message||'Archive unavailable')+'</div>'}
  }
let thPictureTouchStart=null;
  function thRenderPictureViewer(){
    const entry=thPictureViewerItems[thPictureViewerIndex];if(!entry)return;
    const x=entry.item,title=x.title||'Picture';
    const description=entry.kind==='met'?[x.artist,x.date,x.culture,x.medium,x.department].filter(Boolean).join(' · '):(x.description||'');
    const credit=entry.kind==='met'?(x.repository||'The Metropolitan Museum of Art')+' · Public Domain / CC0':(x.artist||'Attribution not listed')+' · '+(x.license||'Licence not listed');
    const imageUrl=x.url||x.thumb||'';
    thViewer(title,'<div class="scope-th-gallery-viewer"><div class="scope-th-gallery-stage" data-th-gallery-stage><img id="scopeThMedia" src="'+thEscape(imageUrl)+'" alt="'+thEscape(title)+'" draggable="false"></div><div class="scope-th-gallery-nav"><button type="button" class="scope-th-action" data-th-picture-prev aria-label="Previous picture">‹ Previous</button><span>'+String(thPictureViewerIndex+1)+' / '+String(thPictureViewerItems.length)+'</span><button type="button" class="scope-th-action" data-th-picture-next aria-label="Next picture">Next ›</button></div><p>'+thEscape(description)+'</p><small>'+thEscape(credit)+'</small></div>');
    const viewer=$('scopeTheaterViewer'),stage=viewer?.querySelector('[data-th-gallery-stage]');
    viewer?.querySelector('[data-th-picture-prev]')?.addEventListener('click',()=>thNavigatePicture(-1));
    viewer?.querySelector('[data-th-picture-next]')?.addEventListener('click',()=>thNavigatePicture(1));
    if(stage){
      stage.addEventListener('touchstart',e=>{const t=e.touches?.[0];if(t)thPictureTouchStart={x:t.clientX,y:t.clientY}},{passive:true});
      stage.addEventListener('touchend',e=>{const t=e.changedTouches?.[0],start=thPictureTouchStart;thPictureTouchStart=null;if(!t||!start)return;const dx=t.clientX-start.x,dy=t.clientY-start.y;if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy))thNavigatePicture(dx<0?1:-1)},{passive:true});
    }
  }
  function thNavigatePicture(delta){
    if(!thPictureViewerItems.length)return;
    thPictureViewerIndex=(thPictureViewerIndex+delta+thPictureViewerItems.length)%thPictureViewerItems.length;
    thRenderPictureViewer();
  }
  function thOpenPictureViewer(kind,index){
    const met=(thState.metObjects||[]).map(item=>({kind:'met',item}));
    const commons=(thState.gallery||[]).map(item=>({kind:'commons',item}));
    thPictureViewerItems=met.concat(commons);
    thPictureViewerIndex=kind==='met'?Number(index):met.length+Number(index);
    if(!thPictureViewerItems[thPictureViewerIndex])return;
    thRenderPictureViewer();
  }
    function thAction(action,data){
    if(action==='theater-home'){window.scopeTheaterHome();return}
    if(action==='theater-close'){if(typeof window.scopeUnifiedRoute==='function')window.scopeUnifiedRoute('feed');else window.navigateScope?.('feed');return}
    if(action==='daily'||action==='arena'||action==='duo')return window.scopeTheaterAction?.(action);
    if(action==='museum-tab')return thMuseumTab(data.tab);
    if(action==='museum-explore-topic'){thMuseumTab('objects');thState.galleryOnly=false;return thLoadGallery(data.query)}
    if(action==='book-search'){const q=($('scopeThBookSearch')?.value||'').trim();if(!q)return window.notify?.('Enter a book title or subject first.',true);return thSearchBooks(q)}
    if(action==='book-topic'){const input=$('scopeThBookSearch');if(input)input.value=data.query;return thSearchBooks(data.query)}
    if(action==='book-open')return thOpenBook(Number(data.index));
    if(action==='book-save')return thSaveBook(Number(data.index));
    if(action==='book-shelf')return thShowShelf();
    if(action==='book-remove'){let shelf=[];try{shelf=JSON.parse(localStorage.getItem('scope_th_book_shelf')||'[]')}catch(_){}shelf.splice(Number(data.index),1);localStorage.setItem('scope_th_book_shelf',JSON.stringify(shelf));return thShowShelf()}
    if(action==='reader-font'){const pre=$('scopeThBookText');if(pre){const n=parseFloat(getComputedStyle(pre).fontSize)||16;pre.style.fontSize=(n+(data.change==='plus'?2:-2))+'px'}return}
    if(action==='reader-bookmark'){const wrap=$('scopeThBookText')?.closest('.scope-th-reader');if(wrap){const id=thState.activeBook?.id;if(id)localStorage.setItem('scope_th_book_pos_'+id,String(wrap.scrollTop));window.notify?.('Reading position saved.')}return}
    if(action==='mystery-open')return thOpenMystery(Number(data.index));
    if(action==='mystery-answer'){$('scopeThMysteryAnswer')?.classList.remove('hidden');return}
    if(action==='sports-category')return thSportsCategory(data.sport);
    if(action==='sports-topic')return thOpenSportsTopic(data.topic);
    if(action==='football-fixtures')return thOpenFootballFixtures();
    if(action==='football-live-tv')return thOpenFootballTV();
    if(action==='football-refresh')return thLoadDailyFootballFixtures();
    if(action==='sports-home')return thSports();
    if(action==='athlete-search')return thSearchAthletes();
    if(action==='met-view')return thOpenPictureViewer('met',Number(data.index));
    if(action==='gallery-search')return thLoadGallery(((thState.galleryOnly?$('scopeThGallerySearch')?.value:$('scopeThSearch')?.value)||'').trim()||'museum collection');
    if(action==='gallery-topic')return thLoadGallery(data.query);
    if(action==='gallery-view')return thOpenPictureViewer('commons',Number(data.index));
    if(action==='follow-league'){
      const select=$('scopeThLeague'),key=select?.value||'eng.1',names={'eng.1':'Premier League','esp.1':'LaLiga','ger.1':'Bundesliga','ita.1':'Serie A','fra.1':'Ligue 1','uefa.champions':'Champions League','africa.cup_of_nations':'AFCON'},name=names[key]||key;
      let saved=[];try{saved=JSON.parse(localStorage.getItem('scope_theater_followed_leagues')||'[]')}catch(_){}
      const following=saved.includes(name);saved=following?saved.filter(x=>x!==name):saved.concat(name);
      localStorage.setItem('scope_theater_followed_leagues',JSON.stringify(saved));thRenderFollowed();thUpdateFollowButton();
      window.notify?.(following?'Unfollowed '+name+'.':'Following '+name+'.');return;
    }
    if(action==='unfollow-league'){
      let saved=[];try{saved=JSON.parse(localStorage.getItem('scope_theater_followed_leagues')||'[]')}catch(_){}
      saved=saved.filter(x=>x!==data.name);localStorage.setItem('scope_theater_followed_leagues',JSON.stringify(saved));thRenderFollowed();thUpdateFollowButton();window.notify?.('Competition unfollowed.');return;
    }
    if(action==='open-followed'){const select=$('scopeThLeague');if(select){select.value=data.league;localStorage.setItem('scope_theater_league',data.league);thUpdateFollowButton()}return thLoadScores(data.league)}
    if(action==='sports-refresh'){const key=$('scopeThLeague')?.value||'eng.1';localStorage.setItem('scope_theater_league',key);thUpdateFollowButton();return thLoadScores(key)}
    if(action==='archive-search'){const q=($('scopeThSearch')?.value||'').trim();if(!q)return window.notify?.('Enter a title or subject first.',true);return thSearchArchive(data.kind,q)}
    if(action==='archive-topic')return thSearchArchive(data.kind,data.query);
    if(action==='archive-play'){
      const index=Number(data.index),x=thState.archive[index];if(!x?.open||!x.media)return;
      if(x.key==='music'){
        const button=$('theater')?.querySelector('[data-th-action="archive-play"][data-index="'+index+'"]'),row=button?.closest('.scope-th-track-row');if(!row)return;
        let audio=row.querySelector('audio');
        if(thActiveAudio&&thActiveAudio!==audio){try{thActiveAudio.pause();thActiveAudio.currentTime=0}catch(_){}document.querySelectorAll('#theater .scope-th-track-row [data-th-action="archive-play"]').forEach(b=>b.textContent='▶ Play')}
        if(!audio){audio=document.createElement('audio');audio.controls=true;audio.preload='none';audio.src=x.media;audio.style.width='100%';audio.style.marginTop='8px';row.appendChild(audio);audio.addEventListener('ended',()=>{if(button)button.textContent='▶ Play'})}
        if(audio.paused){thActiveAudio=audio;audio.play().then(()=>{if(button)button.textContent='❚❚ Pause'}).catch(()=>{if(button)button.textContent='▶ Play';window.notify?.('This recording could not be played. Try another track.',true)})}
        else{audio.pause();if(button)button.textContent='▶ Play'}
        return;
      }
      const player=x.key==='movies'?'<video id="scopeThMedia" controls playsinline preload="metadata" poster="'+thEscape(x.thumb)+'" src="'+thEscape(x.media)+'"></video>':'<audio id="scopeThMedia" controls preload="metadata" src="'+thEscape(x.media)+'"></audio>';
      return thViewer(x.title,'<div class="scope-th-player">'+player+'<p>'+thEscape(x.description)+'</p><small>Viewing rights: '+thEscape(x.rightsLabel||'Rights not verified')+' · '+thEscape(x.rights)+'</small></div>');
    }
  }
  window.scopeTheaterEnsureReady=function(){const ready=buildPage();thLoadHero();return ready};
  window.scopeTheaterRefreshLeagues=function(){try{return JSON.parse(localStorage.getItem('scope_theater_followed_leagues')||'[]')}catch(_){return []}};
  window.scopeTheaterToggleLeague=function(name){let a=[];try{a=JSON.parse(localStorage.getItem('scope_theater_followed_leagues')||'[]')}catch(_){}a=a.includes(name)?a.filter(x=>x!==name):a.concat(name);localStorage.setItem('scope_theater_followed_leagues',JSON.stringify(a));window.notify?.('Competition preferences updated.')};
  window.scopeTheaterSearchMusic=q=>thSearchArchive('music',q);
  window.scopeTheaterSearchMovies=q=>thSearchArchive('movies',q);
  window.scopeTheaterSearchMuseum=q=>thLoadGallery(q||'museum collection art');
  const thPage=$('theater');
  if(thPage&&!thPage.dataset.scopeThInAppBound){thPage.dataset.scopeThInAppBound='1';thPage.addEventListener('click',e=>{const a=e.target.closest('[data-th-action]');if(a){e.preventDefault();thAction(a.dataset.thAction,a.dataset);return}if(e.target.closest('[data-th-back]')){if(e.target.closest('#scopeTheaterCategory'))window.scopeTheaterHome();else window.scopeTheaterBackToCategory();return}})}
  thLoadHero();

  function bindTheatreInApp(){const p=$('theater');if(!p)return;if(!p.dataset.scopeThArchiveScrub){p.dataset.scopeThArchiveScrub='1';const scrub=()=>p.querySelectorAll('.scope-th-tile,.scope-th-book-card,.scope-th-track-row,.scope-th-mystery-card,.scope-theater-source').forEach(el=>{if(thIsRemovedArchiveItem({title:el.textContent}))el.remove()});new MutationObserver(scrub).observe(p,{childList:true,subtree:true});scrub()}if(!p.dataset.scopeThPictureKeys){p.dataset.scopeThPictureKeys='1';document.addEventListener('keydown',e=>{const v=$('scopeTheaterViewer');if(!v||v.classList.contains('hidden')||!v.querySelector('[data-th-gallery-stage]'))return;if(e.key==='ArrowLeft')thNavigatePicture(-1);if(e.key==='ArrowRight')thNavigatePicture(1)})}if(!p.dataset.scopeThAudioRoute){p.dataset.scopeThAudioRoute='1';const original=window.navigateScope;if(typeof original==='function'&&!original.__scopeThAudioStop){const wrapped=function(id,...args){if(id!=='theater'&&thActiveAudio){try{thActiveAudio.pause()}catch(_){}thActiveAudio=null}return original.apply(this,[id,...args])};wrapped.__scopeThAudioStop=true;window.navigateScope=wrapped}}if(p.dataset.scopeThInAppBound)return;p.dataset.scopeThInAppBound='1';p.addEventListener('click',e=>{const a=e.target.closest('[data-th-action]');if(a){e.preventDefault();thAction(a.dataset.thAction,a.dataset);return}if(e.target.closest('[data-th-back]')){if(e.target.closest('#scopeTheaterCategory'))window.scopeTheaterHome();else window.scopeTheaterBackToCategory();return}});thLoadHero()}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{buildPage();bindTheatreInApp()},{once:true});else{buildPage();bindTheatreInApp()}

  // Keep all existing Theater category content inside the gold frame.
  const thGoldFrameFix=document.createElement('style');
  thGoldFrameFix.id='scopeTheaterGoldFrameContainmentV1';
  thGoldFrameFix.textContent=`
    #theater #scopeTheaterCategory,
    #theater #scopeTheaterViewer {
      display:block;width:100%;max-width:100%;min-width:0;
      box-sizing:border-box;padding:12px;
      border:1px solid #d2ad55;border-radius:16px;
      overflow-x:clip;overflow-y:visible;contain:inline-size;
    }
    #theater #scopeTheaterCategory *,
    #theater #scopeTheaterViewer * {
      box-sizing:border-box;min-width:0;max-width:100%;
    }
    #theater #scopeTheaterCategory img,
    #theater #scopeTheaterCategory video,
    #theater #scopeTheaterCategory iframe,
    #theater #scopeTheaterCategory audio,
    #theater #scopeTheaterViewer img,
    #theater #scopeTheaterViewer video,
    #theater #scopeTheaterViewer iframe,
    #theater #scopeTheaterViewer audio {max-width:100%}
    #theater #scopeTheaterCategory .scope-th-grid,
    #theater #scopeTheaterCategory .scope-th-list,
    #theater #scopeTheaterCategory .scope-th-sport-grid,
    #theater #scopeTheaterCategory .scope-th-sport-sources,
    #theater #scopeTheaterCategory .scope-th-photo-grid,
    #theater #scopeTheaterViewer .scope-th-grid,
    #theater #scopeTheaterViewer .scope-th-list {
      width:100%;max-width:100%;grid-template-columns:repeat(2,minmax(0,1fr));
    }
    #theater #scopeTheaterCategory .scope-th-tools,
    #theater #scopeTheaterViewer .scope-th-tools {
      width:100%;max-width:100%;flex-wrap:wrap;
    }
    #theater #scopeTheaterCategory .scope-th-gallery-stage,
    #theater #scopeTheaterViewer .scope-th-gallery-stage {
      width:100%;max-width:100%;overflow:hidden;
    }
    @media(max-width:430px) {
      #theater #scopeTheaterCategory,#theater #scopeTheaterViewer {padding:9px}
      #theater #scopeTheaterCategory .scope-th-grid,
      #theater #scopeTheaterCategory .scope-th-list,
      #theater #scopeTheaterCategory .scope-th-sport-grid,
      #theater #scopeTheaterCategory .scope-th-sport-sources,
      #theater #scopeTheaterCategory .scope-th-photo-grid,
      #theater #scopeTheaterViewer .scope-th-grid,
      #theater #scopeTheaterViewer .scope-th-list {grid-template-columns:minmax(0,1fr)}
    }
  `;
  document.head.appendChild(thGoldFrameFix);
})();
