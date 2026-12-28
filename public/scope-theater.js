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
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',buildPage,{once:true});else buildPage();
})();
