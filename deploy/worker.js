const SCOPE_THEATRE_SOURCE = "(() => {\n  'use strict';\n  const $ = id => document.getElementById(id);\n  const esc = value => String(value ?? '').replace(/[&<>\"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[ch]));\n  const leagues = [\n    ['Premier League','https://www.premierleague.com/'],['LaLiga','https://www.laliga.com/en-GB'],\n    ['Bundesliga','https://www.bundesliga.com/en/bundesliga'],['Serie A','https://www.legaseriea.it/en'],\n    ['Ligue 1','https://ligue1.com/'],['UEFA Champions League','https://www.uefa.com/uefachampionsleague/'],\n    ['CAF competitions','https://www.cafonline.com/'],['FKF Premier League','https://footballkenya.org/'],['AFCON','https://www.cafonline.com/']\n  ];\n  const collections = {\n    sports:{title:'Sports Center',intro:'Football, leagues, match centres, live coverage and sports stories.',note:'Live video depends on official broadcast rights in each country. SCOPE will only embed or link to authorised streams; it cannot promise every league match is free.',items:[\n      ['FIFA+','Selected live football, full-match replays, highlights and documentaries. Availability varies by country and competition.','https://www.plus.fifa.com/','Official football streaming'],\n      ['UEFA.tv','Free registration for selected youth, women and futsal live matches, draws, highlights and archive content. Some live content is geo-restricted.','https://www.uefa.tv/','Free account · territory restrictions'],\n      ['SuperSport Football','Regional sports coverage and broadcast information. Some content requires a subscription.','https://supersport.com/football','Broadcaster'],\n      ['Sofascore Football','Live scores, fixtures, tables and match statistics.','https://www.sofascore.com/football','Scores & statistics'],\n      ['ESPN Soccer','Scores, fixtures, tables, news and match coverage.','https://www.espn.com/soccer/scoreboard','Scores & news'],\n      ['UEFA Match Calendar','Official match schedules and authorised broadcast partner information for UEFA competitions.','https://www.uefa.com/uefachampionsleague/fixtures/','Official schedule']\n    ]},\n    movies:{title:'Movie Center',intro:'Discover films, documentaries, classic cinema and freely accessible screenings.',note:'The catalogue prioritises public-domain and openly licensed films. New commercial films are included only where a rights-holder or licensed provider makes them available.',items:[\n      ['Internet Archive · Feature Films','A large collection of films. Rights and reuse status vary by individual item; check each title rights information.','https://archive.org/details/feature_films','Free archive · check title rights'],\n      ['Library of Congress · National Screening Room','Curated films from the Library of Congress collections, with historical context.','https://www.loc.gov/collections/national-screening-room/','Public collection'],\n      ['National Film Board of Canada','Documentaries, animation and films; availability may vary by location and title.','https://www.nfb.ca/','Selected free films'],\n      ['Wikimedia Commons · Films','Freely licensed and public-domain film and video files; check each file licence.','https://commons.wikimedia.org/wiki/Category:Films','Open media']\n    ]},\n    music:{title:'Music Center',intro:'Search music, discover artists and listen through authorised music services.',note:'Mainstream catalogue access depends on each service licensing, account and territory rules. SCOPE will not host or copy copyrighted tracks without permission.',items:[\n      ['Jamendo Music','Independent music shared under Creative Commons licences; each track has its own licence terms.','https://www.jamendo.com/','Independent & open-licence music'],\n      ['Internet Archive · Audio','A broad archive of audio recordings. Rights and access conditions vary by item.','https://archive.org/details/audio','Audio archive'],\n      ['YouTube Music','Search mainstream music and official artist releases through YouTube licensed service. Some features require an account or subscription.','https://music.youtube.com/','Mainstream catalogue'],\n      ['Wikimedia Commons · Audio','Openly licensed audio files; check the licence on each file page.','https://commons.wikimedia.org/wiki/Category:Audio_files','Open audio']\n    ]},\n    culture:{title:'Cultural Center',intro:'Explore living heritage, languages, traditions, oral histories and African stories.',items:[\n      ['UNESCO Intangible Cultural Heritage','Traditions, performing arts, rituals, craftsmanship and community heritage from around the world.','https://ich.unesco.org/','Heritage archive'],\n      ['National Museums of Kenya','Kenyan heritage, exhibitions, research, museums and heritage sites across the country.','https://nmk.go.ke/','Kenya'],\n      ['African Storybook','Open-access African picture storybooks in many African languages.','https://www.africanstorybook.org/','Free stories & languages'],\n      ['Google Arts & Culture','Digital exhibitions and cultural collections from institutions worldwide.','https://artsandculture.google.com/','Global exhibitions']\n    ]},\n    museum:{title:'Museum',intro:'A digital museum for history, art, archaeology, natural history and open collections.',items:[\n      ['Kenyan Museum & Heritage Collection','Start with the National Museums of Kenya: Nairobi National Museum, Fort Jesus, Gedi, Lamu and regional heritage sites.','https://nmk.go.ke/museums-and-heritage-sites/','Kenya & East Africa'],\n      ['Smithsonian Open Access','Millions of digital collection items; CC0 assets can be reused freely. Check item labels for rights and restrictions.','https://www.si.edu/openaccess','Global · CC0 items'],\n      ['The Met Open Access','Hundreds of thousands of public-domain artwork images and collection data under CC0.','https://www.metmuseum.org/hubs/open-access','Art & history · CC0 images'],\n      ['Europeana','Cultural heritage collections from European museums, libraries, archives and galleries; rights vary by item.','https://www.europeana.eu/en','World collections'],\n      ['Wikimedia Commons','Images, audio and video files with item-level licences and source information.','https://commons.wikimedia.org/','Open media']\n    ]}\n  };\n  function installStyles(){\n    if(document.getElementById('scopeTheaterStyles'))return;\n    const style=document.createElement('style');style.id='scopeTheaterStyles';\n    style.textContent='.scope-theater-hero{padding:18px;margin:0 0 16px;border:1px solid #ead7a4;border-radius:18px;background:linear-gradient(135deg,#fffdf7,#fff)}.scope-theater-hero h1{margin:8px 0}.scope-theater-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:12px;margin:14px 0}.scope-theater-card{display:flex;min-height:150px;flex-direction:column;align-items:flex-start;justify-content:center;gap:9px;padding:18px;border:1px solid #e6d7b4;border-radius:16px;background:#fff;color:#171717;text-align:left;box-shadow:0 3px 12px #1018280b}.scope-theater-card>span{font-size:30px}.scope-theater-card b{font-size:17px}.scope-theater-card small{color:#5d6470;line-height:1.45}.scope-theater-card:active{transform:scale(.99)}.scope-theater-note{margin:12px 0;padding:12px 14px;border-left:4px solid #d4a638;border-radius:8px;background:#fff9e9;color:#343434;line-height:1.55}.scope-theater-sources{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px;margin-top:14px}.scope-theater-source{margin:0!important;min-width:0}.scope-theater-source p{line-height:1.5}.scope-theater-leagues{display:flex;flex-wrap:wrap;gap:8px}.scope-theater-leagues button.active{border-color:#d4a638;background:#fff5d9;color:#694b08}.scope-theater-viewer-actions{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.scope-theater-frame-wrap{width:100%;min-height:65vh;overflow:hidden;border:1px solid #d9dee7;border-radius:14px;background:#f6f7f9}.scope-theater-frame-wrap iframe{display:block;width:100%;height:65vh;min-height:460px;border:0;background:#fff}#theater input{width:100%;margin:8px 0}.scope-theater-card:focus-visible,#theater button:focus-visible{outline:3px solid #d4a638;outline-offset:2px}@media(max-width:560px){.scope-theater-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.scope-theater-card{min-height:130px;padding:13px}.scope-theater-sources{grid-template-columns:1fr}.scope-theater-frame-wrap iframe{height:68vh;min-height:400px}}';\n    document.head.appendChild(style);\n  }\n  function buildPage(){\n    const dashboard=$('dashboard'),sidebar=$('appSidebar');if(!dashboard||!sidebar)return false;installStyles();\n    if(!$('theater')){\n      const page=document.createElement('section');page.id='theater';page.className='section scope-view';\n      page.innerHTML='<div class=\"split scope-theater-pagebar\"><div><span class=\"badge\">SCOPE ENTERTAINMENT</span><h1 class=\"section-title\">Theatre</h1><p class=\"sub\">Explore sports, films, music, cultures, museum objects, books and mysteries.</p></div><button class=\"btn secondary small\" type=\"button\" onclick=\"navigateScope(\\'feed\\')\">✕ Close Theatre</button></div><div id=\"scopeTheaterHome\" class=\"scope-theater-grid\"><button class=\"scope-theater-card\" data-theater-category=\"sports\"><span>⚽</span><b>Sports Center</b><small>Football · leagues · live coverage · scores</small></button><button class=\"scope-theater-card\" data-theater-category=\"movies\"><span>🎬</span><b>Movie Center</b><small>Films · documentaries · classic cinema</small></button><button class=\"scope-theater-card\" data-theater-category=\"music\"><span>🎧</span><b>Music Center</b><small>Music search · artists · listening</small></button><button class=\"scope-theater-card\" data-theater-category=\"culture\"><span>🌍</span><b>Cultural Center</b><small>Heritage · traditions · languages · stories</small></button><button class=\"scope-theater-card\" data-theater-category=\"museum\"><span>🏛️</span><b>Museum</b><small>Artefacts · books · mysteries · timelines</small></button><button class=\"scope-theater-card\" data-theater-category=\"gamepark\"><span>🎮</span><b>Game Park</b><small>Puzzles · quizzes · live challenges · games</small></button></div><div id=\"scopeTheaterCategory\" class=\"hidden\"></div><div id=\"scopeTheaterViewer\" class=\"hidden\"></div>';\n      dashboard.appendChild(page);\n      page.addEventListener('click',event=>{\n        const category=event.target.closest('[data-theater-category]');if(category)window.scopeTheaterOpenCategory(category.dataset.theaterCategory);\n        const source=event.target.closest('[data-theater-source]');if(source)window.scopeTheaterOpenSource(source.dataset.title,source.dataset.url);\n        const league=event.target.closest('[data-theater-league]');if(league)window.scopeTheaterToggleLeague(league.dataset.theaterLeague);\n        const game=event.target.closest('[data-theater-game-launch]');if(game)window.scopeTheaterLaunchGame(game.dataset.theaterGameLaunch);\n      });\n    }\n    if(!sidebar.querySelector('[data-view=\"theater\"]')){\n      const button=document.createElement('button');button.type='button';button.dataset.view='theater';button.innerHTML='<span class=\"ico\">🎭</span><span>Theater</span>';button.setAttribute('onclick',\"scopeMoreGo('theater')\");\n      const library=sidebar.querySelector('[data-view=\"library\"]');if(library)library.insertAdjacentElement('beforebegin',button);else sidebar.appendChild(button);\n    }\n    return true;\n  }\n  window.scopeTheaterOpenCategory=function(key){\n    const item=collections[key],home=$('scopeTheaterHome'),panel=$('scopeTheaterCategory'),viewer=$('scopeTheaterViewer');if((!item&&key!=='gamepark')||!panel)return;\n    home?.classList.add('hidden');viewer?.classList.add('hidden');panel.classList.remove('hidden');\n    if(key==='gamepark'){\n      panel.innerHTML='<div class=\"split\"><div><span class=\"badge\">PLAY · LEARN · CONNECT</span><h2 class=\"section-title\">Game Park</h2><p class=\"sub\">Choose a game and jump into the fun. Multiplayer activities only start when you choose to join or invite someone.</p></div><button class=\"btn secondary small\" type=\"button\" onclick=\"scopeTheaterHome()\">← Theatre</button> <button class=\"btn secondary small\" type=\"button\" onclick=\"navigateScope(\\'feed\\')\">✕ Close Theatre</button></div><div class=\"scope-theater-grid\"><button class=\"scope-theater-card\" type=\"button\" data-theater-game-launch=\"daily\"><span>🧩</span><b>Daily Puzzle Studio</b><small>Quick brain teasers and personal practice.</small></button><button class=\"scope-theater-card\" type=\"button\" data-theater-game-launch=\"arena\"><span>🏆</span><b>Live Puzzle Arena</b><small>Interactive timed puzzles and saved scores.</small></button><button class=\"scope-theater-card\" type=\"button\" data-theater-game-launch=\"duo\"><span>⚔️</span><b>Duo Challenge Hub</b><small>Open a dedicated challenge arena. Live streaming remains separate.</small></button></div><div class=\"scope-theater-note\">More games can be added here without changing SCOPE navigation. Existing puzzle scores and member records are not modified by opening Game Park.</div>';\n      return;\n    }\n    const sources=item.items.map(source=>'<article class=\"card scope-theater-source\"><div class=\"split\"><b>'+esc(source[0])+'</b><span class=\"badge\">'+esc(source[3])+'</span></div><p>'+esc(source[1])+'</p><button class=\"btn small\" type=\"button\" data-theater-source=\"1\" data-title=\"'+esc(source[0])+'\" data-url=\"'+esc(source[2])+'\">Open in SCOPE ↗</button> <a class=\"btn secondary small\" href=\"'+esc(source[2])+'\" target=\"_blank\" rel=\"noopener noreferrer\">Open source directly</a></article>').join('');\n    const leaguesHtml=key==='sports'?'<div class=\"card\"><h3>Follow leagues</h3><p class=\"scope-mini\">Choose the competitions you follow. Your choices are saved on this device; live personalised fixtures and alerts need a sports-data connection.</p><div class=\"scope-theater-leagues\">'+leagues.map(l=>'<button type=\"button\" class=\"btn secondary small\" data-theater-league=\"'+esc(l[0])+'\">'+esc(l[0])+' <span data-league-mark=\"'+esc(l[0])+'\">＋ Follow</span></button>').join('')+'</div></div>':'';\n    let searchHtml='';\n    if(key==='music')searchHtml='<div class=\"card\"><h3>Search music</h3><input id=\"scopeMusicSearch\" placeholder=\"Artist, song or genre\"><div class=\"actions\"><button class=\"btn small\" type=\"button\" onclick=\"scopeTheaterSearchMusic(\\'jamendo\\')\">Search Jamendo</button><button class=\"btn secondary small\" type=\"button\" onclick=\"scopeTheaterSearchMusic(\\'youtube\\')\">Search YouTube Music</button></div></div>';\n    if(key==='movies')searchHtml='<div class=\"card\"><h3>Find a film</h3><input id=\"scopeMovieSearch\" placeholder=\"Film title, actor or subject\"><button class=\"btn small\" type=\"button\" onclick=\"scopeTheaterSearchMovies()\">Search open film collections</button></div>';\n    if(key==='museum')searchHtml='<div class=\"card\"><h3>Search collections</h3><input id=\"scopeMuseumSearch\" placeholder=\"Person, place, artwork or historical subject\"><div class=\"actions\"><button class=\"btn small\" type=\"button\" onclick=\"scopeTheaterSearchMuseum(\\'met\\')\">Search The Met</button><button class=\"btn secondary small\" type=\"button\" onclick=\"scopeTheaterSearchMuseum(\\'smithsonian\\')\">Search Smithsonian</button></div></div>';\n    panel.innerHTML='<div class=\"split\"><div><span class=\"badge\">THEATER</span><h2 class=\"section-title\">'+esc(item.title)+'</h2><p class=\"sub\">'+esc(item.intro)+'</p></div><button class=\"btn secondary small\" type=\"button\" onclick=\"scopeTheaterHome()\">← Theater</button></div>'+(item.note?'<div class=\"scope-theater-note\">'+esc(item.note)+'</div>':'')+leaguesHtml+searchHtml+'<div class=\"scope-theater-sources\">'+sources+'</div>';\n    if(key==='sports')window.scopeTheaterRefreshLeagues();\n  };\n  window.scopeTheaterHome=function(){$('scopeTheaterViewer')?.classList.add('hidden');$('scopeTheaterCategory')?.classList.add('hidden');$('scopeTheaterHome')?.classList.remove('hidden')};\n  window.scopeTheaterLaunchGame=function(game){\n    if(game==='daily'){\n      if(typeof window.navigateScope!=='function')return window.notify?.('SCOPE navigation is not ready yet.',true);\n      window.navigateScope('scopePuzzleStudioPage');\n      if(typeof window.generateScopePuzzle==='function'&&!window.scopeCurrentPuzzle)window.generateScopePuzzle();\n      return;\n    }\n    if(game==='arena'){\n      if(typeof window.scopeOpenPuzzleArenaPage==='function'){window.scopeOpenPuzzleArenaPage();return}\n      window.navigateScope?.('scopePuzzleArenaPage');window.scopeLoadPuzzleArena?.();return;\n    }\n    if(game==='duo'){\n      // Duo challenges use the standalone puzzle arena, never the Live page.\n      window.navigateScope?.('scopePuzzleArenaPage');\n      window.scopeLoadPuzzleArena?.();\n      return;\n    }\n  };\n  window.scopeTheaterOpenSource=function(title,url){\n    const panel=$('scopeTheaterCategory'),viewer=$('scopeTheaterViewer');if(!viewer||!/^https:\\/\\/[a-z0-9.-]+\\//i.test(url))return;\n    panel?.classList.add('hidden');viewer.classList.remove('hidden');\n    viewer.innerHTML='<div class=\"split\"><div><span class=\"badge\">SCOPE VIEWER</span><h2 class=\"section-title\">'+esc(title)+'</h2></div><button class=\"btn secondary small\" type=\"button\" onclick=\"scopeTheaterBackToCategory()\">← Back</button></div><div class=\"scope-theater-viewer-actions\"><button class=\"btn small\" type=\"button\" onclick=\"scopeTheaterFullscreen()\">⛶ Full screen</button><a class=\"btn secondary small\" href=\"'+esc(url)+'\" target=\"_blank\" rel=\"noopener noreferrer\">Open source directly ↗</a></div><div class=\"scope-theater-frame-wrap\"><iframe id=\"scopeTheaterFrame\" src=\"'+esc(url)+'\" title=\"'+esc(title)+'\" loading=\"lazy\" referrerpolicy=\"strict-origin-when-cross-origin\" allow=\"autoplay; fullscreen; encrypted-media; picture-in-picture\" allowfullscreen></iframe></div><p class=\"scope-mini\">The source is displayed inside SCOPE when its provider permits embedding. If it blocks in-app display, use “Open source directly”; SCOPE does not bypass provider restrictions.</p>';\n  };\n  window.scopeTheaterBackToCategory=function(){$('scopeTheaterViewer')?.classList.add('hidden');$('scopeTheaterCategory')?.classList.remove('hidden')};\n  window.scopeTheaterFullscreen=function(){const frame=$('scopeTheaterFrame'),target=frame?.parentElement;if(target?.requestFullscreen)target.requestFullscreen().catch(()=>{})};\n  window.scopeTheaterSearchMusic=function(provider){\n    const query=($('scopeMusicSearch')?.value||'').trim();if(!query)return window.notify?.('Enter an artist, song or genre first.',true);\n    const url=provider==='youtube'?'https://music.youtube.com/search?q='+encodeURIComponent(query):'https://www.jamendo.com/search?q='+encodeURIComponent(query);\n    window.scopeTheaterOpenSource(provider==='youtube'?'YouTube Music search':'Jamendo search',url);\n  };\n  window.scopeTheaterSearchMovies=function(){\n    const query=($('scopeMovieSearch')?.value||'').trim();if(!query)return window.notify?.('Enter a film title or subject first.',true);\n    window.scopeTheaterOpenSource('Internet Archive film search','https://archive.org/search?query='+encodeURIComponent(query)+'&and%5B%5D=mediatype%3A%22movies%22');\n  };\n  window.scopeTheaterSearchMuseum=function(provider){\n    const query=($('scopeMuseumSearch')?.value||'').trim();if(!query)return window.notify?.('Enter a collection search first.',true);\n    const url=provider==='smithsonian'?'https://www.si.edu/search/collection-images?edan_q='+encodeURIComponent(query):'https://www.metmuseum.org/art/collection/search?search='+encodeURIComponent(query);\n    window.scopeTheaterOpenSource(provider==='smithsonian'?'Smithsonian collection search':'The Met collection search',url);\n  };\n  window.scopeTheaterToggleLeague=function(name){\n    let saved=[];try{saved=JSON.parse(localStorage.getItem('scope_theater_followed_leagues')||'[]')}catch(_){}\n    saved=Array.isArray(saved)?saved:[];saved=saved.includes(name)?saved.filter(x=>x!==name):[...saved,name];\n    try{localStorage.setItem('scope_theater_followed_leagues',JSON.stringify(saved))}catch(_){}\n    window.scopeTheaterRefreshLeagues();\n  };\n  window.scopeTheaterRefreshLeagues=function(){\n    let saved=[];try{saved=JSON.parse(localStorage.getItem('scope_theater_followed_leagues')||'[]')}catch(_){}\n    document.querySelectorAll('[data-theater-league]').forEach(button=>{\n      const name=button.dataset.theaterLeague,mark=button.querySelector('[data-league-mark]');\n      if(mark)mark.textContent=saved.includes(name)?'✓ Following':'＋ Follow';button.classList.toggle('active',saved.includes(name));\n    });\n  };\n  window.scopeTheaterEnsureReady=function(){return buildPage()};\n\n  // SCOPE Theatre in-app experience upgrade: no external navigation or third-party iframe.\n  const thState={gallery:[],archive:[],books:[],metObjects:[],booksLoaded:false,mysteriesLoaded:false,activeBook:null,category:''};\n  const thCss=document.createElement('style');\n  thCss.id='scopeTheaterInAppUpgrade';\n  thCss.textContent='.scope-theater-subpage{min-height:calc(100dvh - 132px);width:100%;max-width:none;margin:0;padding:8px 0 28px}.scope-th-pagebar{display:flex;gap:8px;justify-content:space-between;align-items:center;position:sticky;top:0;z-index:8;background:#fff;padding:8px 0;margin:0 0 10px;border-bottom:1px solid #e5e5e5}.scope-theater-pagebar{align-items:flex-start;gap:12px;margin:0 0 14px;padding:4px 0 12px;border-bottom:1px solid #e5e5e5}.scope-th-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:12px 0}.scope-th-tile{border:1px solid #e4d7b7;border-radius:15px;background:#fff;padding:12px;color:#171717;min-width:0}.scope-th-tile img{width:100%;height:145px;object-fit:cover;border-radius:10px;background:#eee}.scope-th-tile b{display:block;margin:7px 0}.scope-th-tile small{display:block;color:#666;line-height:1.4}.scope-th-tools{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.scope-th-tools input,.scope-th-tools select{flex:1 1 160px;min-width:0;padding:11px;border:1px solid #ccc;border-radius:9px;background:#fff;color:#171717}.scope-th-tools button,.scope-th-action{padding:9px 12px;border:1px solid #d2ad55;border-radius:9px;background:#fff5db;color:#44320b;font-weight:650}.scope-th-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.scope-th-player{padding:12px;border:1px solid #e3dfd5;border-radius:13px;background:#fff;margin:12px 0}.scope-th-player video,.scope-th-player audio,.scope-th-player img{display:block;width:100%;max-height:65vh;object-fit:contain;background:#111;border-radius:9px}.scope-th-sport-switch{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.scope-th-sport-switch .active{background:#f4e5bd;border-color:#b98c2c}.scope-th-sport-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;margin:12px 0}.scope-th-sport-card{display:flex;flex-direction:column;gap:7px;padding:13px;border:1px solid #e4d7b7;border-radius:13px;background:#fff;color:#222;text-decoration:none}.scope-th-sport-card span{font-size:25px}.scope-th-sport-card small{color:#666;line-height:1.4}.scope-th-sport-card strong{color:#795b18;font-size:12px}.scope-th-match{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center;padding:12px;border:1px solid #e5e0d6;border-radius:11px;margin:8px 0;background:#fff}.scope-th-score{font-size:19px;font-weight:800;text-align:center}.scope-th-team{font-size:13px;font-weight:650;overflow-wrap:anywhere}.scope-th-team:last-child{text-align:right}.scope-th-live{font-size:10px;text-align:center;color:#9b5b00}.scope-th-empty{padding:18px;text-align:center;border:1px dashed #d7d0c1;border-radius:12px;color:#666}.scope-th-back{margin:4px 0 12px}.scope-th-heading{font-size:20px;margin:12px 0 7px}.scope-th-note{padding:11px 13px;margin:12px 0;background:#fff8e8;border-left:4px solid #d2a33c;border-radius:8px;line-height:1.5;color:#433b2d}@media(min-width:650px){.scope-th-list{grid-template-columns:repeat(3,minmax(0,1fr))}.scope-th-tile img{height:180px}}';\n  document.head.appendChild(thCss);\n  const thEscape=esc;\n  async function thCommons(query,limit=16){\n    const url='https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch='+encodeURIComponent(query)+'&gsrnamespace=6&gsrlimit='+limit+'&prop=imageinfo&iiprop=url%7Cextmetadata&iiurlwidth=720&format=json&origin=*';\n    const response=await fetch(url,{headers:{Accept:'application/json'}});\n    if(!response.ok)throw new Error('The picture collection is temporarily unavailable.');\n    const json=await response.json();\n    return Object.values(json.query?.pages||{}).map(p=>{const info=p.imageinfo?.[0]||{},m=info.extmetadata||{};return {title:String(p.title||'Collection image').replace(/^File:/,''),thumb:info.thumburl||info.url||'',url:info.url||info.thumburl||'',description:String(m.ImageDescription?.value||m.ObjectName?.value||'').replace(/<[^>]*>/g,'').slice(0,300),artist:String(m.Artist?.value||'').replace(/<[^>]*>/g,'').slice(0,120),license:m.LicenseShortName?.value||m.UsageTerms?.value||'Check item rights'}}).filter(x=>x.thumb)}\n  async function thLoadHero(){return;/*\n    const hero=$('scopeTheaterHome');if(!hero||hero.dataset.thPictures)return;hero.dataset.thPictures='1';\n    try{const items=await thCommons('African culture museum art heritage',3);if(!hero.isConnected)return;const strip=document.createElement('div');strip.className='scope-th-list';strip.style.margin='12px 0';strip.innerHTML=items.slice(0,3).map(x=>'<div class=\"scope-th-tile\"><img loading=\"lazy\" src=\"'+thEscape(x.thumb)+'\" alt=\"'+thEscape(x.title)+'\"><small>'+thEscape(x.title)+'</small></div>').join('');hero.insertAdjacentElement('afterend',strip)}catch(_){}\n  }\n  const thOriginalOpenCategory=window.scopeTheaterOpenCategory;\n  const thPageIds={sports:'theaterSports',movies:'theaterMovies',music:'theaterMusic',culture:'theaterCulture',museum:'theaterMuseum',gamepark:'theaterGamePark'};\n  window.scopeTheaterRoute=function(id){return window.navigateScope?.(id)};\n  function thMakePage(id,title,body,backId){\n    const dashboard=$('dashboard');if(!dashboard)return null;\n    let page=$(id);\n    if(!page){page=document.createElement('section');page.id=id;page.className='section scope-view scope-theater-subpage';dashboard.appendChild(page)}\n    page.innerHTML='<div class=\"scope-th-pagebar\"><button class=\"scope-th-action\" type=\"button\" data-th-route=\"'+(backId||'theater')+'\" onclick=\"scopeTheaterRoute(\\''+(backId||'theater')+'\\')\">← '+(backId==='theater'?'Theatre home':'Back')+'</button><h2 class=\"scope-th-heading\">'+thEscape(title)+'</h2><button class=\"scope-th-action\" type=\"button\" data-th-route=\"feed\" onclick=\"scopeTheaterRoute(\\'feed\\')\">✕ Close</button></div>'+body;\n    if(!page.dataset.thRouteBound){page.dataset.thRouteBound='1';page.addEventListener('click',e=>{const route=e.target.closest('[data-th-route]');if(route){e.preventDefault();e.stopPropagation();return}const action=e.target.closest('[data-th-action]');if(action){e.preventDefault();thAction(action.dataset.thAction,action.dataset);return}const back=e.target.closest('[data-th-back]');if(back){window.scopeTheaterRoute?.('theater');return}const game=e.target.closest('[data-theater-game-launch]');if(game)window.scopeTheaterLaunchGame?.(game.dataset.theaterGameLaunch)})}\n    return page;\n  }\n  function thPanel(key,body){\n    const title=({sports:'⚽ Sports Center',movies:'🎬 Movie Center',music:'🎧 Music Center',culture:'🌍 Cultural Center',museum:'🏛️ Digital Museum',gamepark:'🎮 Game Park'})[key]||'Theatre';\n    const page=thMakePage(thPageIds[key]||'theaterGamePark',title,body,'theater');\n    if(!page)return;thState.category=key;window.navigateScope?.(page.id);\n  }\n  function thViewer(title,html){\n    const page=thMakePage('theaterViewer',title,html,thPageIds[thState.category]||'theater');\n    if(!page)return;\n    page.querySelectorAll('video,audio').forEach(media=>media.addEventListener('play',()=>document.querySelectorAll('video,audio').forEach(other=>{if(other!==media)other.pause()})));\n    window.navigateScope?.('theaterViewer');\n  }\n  window.scopeTheaterBackToCategory=function(){window.scopeTheaterRoute?.(thPageIds[thState.category]||'theater')};\n  window.scopeTheaterHome=function(){window.scopeTheaterRoute?.('theater')};\n  window.scopeTheaterOpenSource=function(title,url){thViewer(title,'<div class=\"scope-th-empty\">This provider does not expose an authorised in-app media player. SCOPE will not redirect you to an outside website.</div>')};\n  window.scopeTheaterOpenCategory=function(key){\n    if(key==='gamepark'){\n      thOriginalOpenCategory?.(key);\n      const oldPanel=$('scopeTheaterCategory');\n      if(oldPanel){const body=oldPanel.innerHTML;thState.category='gamepark';const page=thMakePage('theaterGamePark','🎮 Game Park',body,'theater');if(page)window.navigateScope?.('theaterGamePark')}\n      return;\n    }\n    if(key==='sports')return thSports();\n    if(key==='museum')return thMuseumHome();\n    if(key==='culture')return thGallery(key,'African cultural heritage traditional dance crafts');\n    if(key==='movies'||key==='music')return thArchive(key);\n    return thOriginalOpenCategory?.(key);\n  };\n  async function thGallery(key,query){\n    thPanel(key,'<p class=\"sub\">'+(key==='museum'?'Browse art, objects, archaeology, natural history and museum collections. Featured institutions and collections include National Museums of Kenya, Smithsonian Open Access and The Met.':'Explore traditions, performing arts, crafts, languages and living heritage, including Kenyan and African heritage.')+'</p><div class=\"scope-th-tools\"><input id=\"scopeThSearch\" placeholder=\"Search pictures, places or subjects\"><button class=\"scope-th-action\" data-th-action=\"gallery-search\">Search</button></div><div class=\"scope-th-tools\"><button class=\"scope-th-action\" data-th-action=\"gallery-topic\" data-query=\"Kenya heritage museum culture\">Kenya</button><button class=\"scope-th-action\" data-th-action=\"gallery-topic\" data-query=\"African art heritage traditions\">Africa</button><button class=\"scope-th-action\" data-th-action=\"gallery-topic\" data-query=\"world art museum collection\">World</button></div><div id=\"scopeThResults\">Loading collection pictures…</div><div class=\"scope-th-note\">Pictures are displayed inside SCOPE from Wikimedia Commons, with available titles, descriptions and licence details. The source is not misrepresented as an official museum catalogue.</div>');\n    await thLoadGallery(query);\n  }\n  async function thFetchMetCollection(query){\n    try{\n      const search='https://collectionapi.metmuseum.org/public/collection/v1.1/search?q='+encodeURIComponent(query)+'&hasImages=true&limit=8';\n      const sr=await fetch(search);if(!sr.ok)throw new Error('Met collection search unavailable');const ids=(await sr.json()).objectIDs||[];\n      const records=await Promise.all(ids.slice(0,6).map(async id=>{const r=await fetch('https://collectionapi.metmuseum.org/public/collection/v1/objects/'+id);if(!r.ok)return null;const x=await r.json();if(!x.isPublicDomain||!x.primaryImage)return null;return {id:x.objectID,title:x.title||'Untitled object',thumb:x.primaryImageSmall||x.primaryImage,url:x.primaryImage,artist:x.artistDisplayName||'Artist not recorded',date:x.objectDate||'',culture:x.culture||x.period||'',medium:x.medium||x.objectName||'',department:x.department||'',credit:x.creditLine||'',repository:x.repository||'The Metropolitan Museum of Art',rights:'Public Domain · CC0',description:[x.objectDate,x.culture,x.medium,x.department].filter(Boolean).join(' · '),objectURL:x.objectURL}}));\n      return records.filter(Boolean);\n    }catch(_){return []}\n  }\n  async function thLoadGallery(query){\n    const box=$('scopeThResults');if(!box)return;box.innerHTML='Searching museum and picture collections…';\n    try{\n      const [items,metItems]=await Promise.all([thCommons(query,18),thState.category==='museum'?thFetchMetCollection(query):Promise.resolve([])]);\n      if(!box.isConnected)return;thState.gallery=items;thState.metObjects=metItems;\n      if(!items.length&&!metItems.length){box.innerHTML='<div class=\"scope-th-empty\">No pictures found. Try another subject.</div>';return}\n      let html='';\n      if(metItems.length)html+='<h3>Official museum objects · The Met Open Access</h3><p class=\"scope-th-note\">These records are supplied by the museum API. Only objects marked Public Domain are shown with their images.</p><div class=\"scope-th-list\">'+metItems.map((x,i)=>'<article class=\"scope-th-tile\"><img loading=\"lazy\" src=\"'+thEscape(x.thumb)+'\" alt=\"'+thEscape(x.title)+'\"><b>'+thEscape(x.title)+'</b><small>'+thEscape(x.artist)+' · '+thEscape(x.date)+'</small><small>'+thEscape(x.culture)+' · '+thEscape(x.medium)+'</small><small>Public Domain · CC0</small><button class=\"scope-th-action\" data-th-action=\"met-view\" data-index=\"'+i+'\">Inspect artefact</button></article>').join('')+'</div>';\n      if(items.length)html+='<h3>Community-sourced open pictures</h3><div class=\"scope-th-list\">'+items.map((x,i)=>'<article class=\"scope-th-tile\"><img loading=\"lazy\" src=\"'+thEscape(x.thumb)+'\" alt=\"'+thEscape(x.title)+'\"><b>'+thEscape(x.title)+'</b><small>'+thEscape(x.description||'Collection image')+'</small><small>By: '+thEscape(x.artist||'Not listed')+' · Rights: '+thEscape(x.license)+'</small><button class=\"scope-th-action\" data-th-action=\"gallery-view\" data-index=\"'+i+'\">View picture</button></article>').join('')+'</div>';\n      box.innerHTML=html;\n    }catch(e){box.innerHTML='<div class=\"scope-th-empty\">'+thEscape(e.message||'Picture collection unavailable')+'</div>'}\n  }\n\n  const thMysteries=[\n    {id:'bermuda',title:'The Bermuda Triangle',tag:'Ocean mystery',image:'Bermuda Triangle Atlantic ocean map ship',known:'The Bermuda Triangle is an informal region of the western North Atlantic. NOAA notes that storms, the Gulf Stream, shallow waters and human navigation errors can explain many maritime incidents. No official boundary is recognised, and there is no evidence that disappearances happen there more often than in other heavily travelled ocean regions.',open:'Individual historical losses still deserve careful case-by-case investigation. Some records are incomplete, and not every disappearance has a definitive explanation.',theory:'Popular stories mention magnetic anomalies, methane, Atlantis and supernatural forces. These claims are not established explanations. The compass discussion is about ordinary magnetic variation, not proof of a paranormal zone.',verdict:'A fascinating maritime legend, but the strongest available evidence favours weather, ocean conditions, navigation and incomplete historical records.',question:'Does NOAA find that disappearances happen more often there than in other busy ocean regions?',answer:'No. NOAA says there is no evidence of a higher frequency than in other large, well-travelled ocean areas.',source:'NOAA National Ocean Service',query:'Bermuda Triangle Atlantic ocean map ships Gulf Stream'},\n    {id:'atlantis',title:'Atlantis: the lost city',tag:'Ancient world',image:'Atlantis ancient Greek city underwater ruins illustration',known:'Atlantis is described in Plato’s dialogues Timaeus and Critias. The story presents a powerful island society that was destroyed. The surviving ancient literary account is the starting point for the legend.',open:'Scholars debate whether Plato drew on earlier memories, political ideas or a philosophical story. No archaeological discovery has been accepted as proof of Plato’s Atlantis.',theory:'Proposed locations range from the Mediterranean to the Atlantic. Similarities to real disasters are interesting comparisons, not proof that Atlantis has been found.',verdict:'Treat Atlantis as an influential ancient story and a research question—not as a confirmed lost civilisation.',question:'Which ancient Greek philosopher is the main source for the Atlantis story?',answer:'Plato, especially in Timaeus and Critias.',source:'Plato, Timaeus and Critias; archaeological scholarship',query:'Plato Atlantis ancient Greek illustration ocean ruins'},\n    {id:'nazca',title:'The Nazca Lines',tag:'Archaeology',image:'Nazca Lines Peru hummingbird aerial geoglyph',known:'The huge geoglyphs in Peru were made by removing dark surface stones to reveal lighter ground beneath. UNESCO dates major lines and figures to the period from about 500 BCE to 500 CE. They depict animals, plants and geometric forms.',open:'Researchers continue to investigate how the lines related to movement through the landscape, ceremony, water, society and belief. Interpretations vary by figure and context.',theory:'Ritual pathways and ceremonial meanings are supported in archaeological discussion. Claims that the lines were landing strips for extraterrestrials are not supported by archaeological evidence.',verdict:'An extraordinary human achievement. The most responsible account begins with the people who made them and the landscape they lived in.',question:'How were many of the lines made?',answer:'By clearing away darker surface stones to expose lighter soil underneath.',source:'UNESCO World Heritage Centre',query:'Nazca Lines Peru hummingbird spider aerial geoglyph'},\n    {id:'voynich',title:'The Voynich Manuscript',tag:'Unsolved writing',image:'Voynich manuscript botanical manuscript page Beinecke',known:'Yale’s Beinecke Library preserves the illustrated manuscript, written in an unidentified script. Its pages include plant-like drawings, astronomical diagrams, bathing scenes and other illustrations. Scientific testing is consistent with a fifteenth-century manuscript.',open:'The script has not been reliably deciphered. Researchers continue to debate its language, purpose, authorship and whether it encodes meaningful text.',theory:'Suggestions include an unknown language, cipher, constructed system or elaborate hoax. None has achieved broad scholarly acceptance as a definitive solution.',verdict:'A real historical manuscript with an unresolved text. Do not present speculative translations as fact.',question:'Where is the manuscript held today?',answer:'At Yale University’s Beinecke Rare Book & Manuscript Library.',source:'Yale Beinecke Library',query:'Voynich manuscript page botanical drawings Beinecke'},\n    {id:'pyramids',title:'How were the pyramids built?',tag:'Engineering mystery',image:'Giza Great Pyramid Egypt aerial view',known:'The pyramids at Giza were built by ancient Egyptian society as royal funerary monuments. Archaeology documents quarrying, transport, skilled labour, settlements and the organisation required for large construction projects.',open:'Researchers still examine the precise combination of ramps, lifting methods, transport routes and work organisation used at different stages of construction.',theory:'Alien builders and lost super-technology are not supported by archaeological evidence. The human engineering achievement is impressive without them.',verdict:'A genuine engineering puzzle with a strong archaeological record—not evidence of supernatural intervention.',question:'Were the pyramids built by an unknown alien civilisation?',answer:'There is no credible archaeological evidence for that claim; the builders were ancient Egyptians.',source:'The Metropolitan Museum of Art, Egyptian art and archaeology',query:'Giza Great Pyramid Egypt Sphinx aerial'},\n    {id:'antikythera',title:'The Antikythera Mechanism',tag:'Ancient technology',image:'Antikythera mechanism bronze gears reconstruction',known:'Recovered from an ancient shipwreck near the Greek island of Antikythera, this complex geared device was used to model astronomical cycles and predict celestial events such as eclipses. It demonstrates sophisticated ancient Greek mechanical knowledge.',open:'Researchers continue to reconstruct its exact operation, original appearance and the broader history of similar devices that may not have survived.',theory:'It is sometimes called a computer. That is a useful analogy for a geared calculating instrument, not evidence of modern electronics or lost futuristic technology.',verdict:'A remarkable surviving example of ancient science and craftsmanship.',question:'What did the mechanism help calculate?',answer:'Astronomical cycles and events, including eclipses.',source:'Smithsonian National Museum of American History',query:'Antikythera mechanism bronze gears reconstruction museum'},\n    {id:'tunguska',title:'The Tunguska Event',tag:'Space & Earth',image:'Tunguska 1908 flattened forest Siberia NASA',known:'In 1908, a powerful atmospheric explosion over a remote part of Siberia flattened extensive forest. NASA describes the event as an object entering the atmosphere and exploding before reaching the ground.',open:'The exact properties of the incoming object and details of the airburst are still studied. The remote location delayed scientific investigation.',theory:'An asteroid or comet fragment airburst is the leading scientific explanation. It does not require an impact crater because the object exploded in the atmosphere.',verdict:'A dramatic natural event that helped scientists understand the risks posed by near-Earth objects.',question:'Did the object necessarily leave a large impact crater?',answer:'No. The leading explanation is an atmospheric explosion above the ground.',source:'NASA History and NASA Earth Observatory',query:'Tunguska event 1908 flattened forest Siberia'},\n    {id:'nostradamus',title:'Nostradamus and the prophecies',tag:'Prophecy & interpretation',image:'Nostradamus old book portrait Renaissance',known:'Michel de Nostredame, known as Nostradamus, published collections of cryptic verse in the sixteenth century. The language is often metaphorical, ambiguous and difficult to date precisely.',open:'Readers debate how particular passages should be translated and whether they refer to specific events at all.',theory:'Many viral predictions are matched to events after they happen, often through selective quotation or loose translation. That is not reliable evidence of successful forecasting.',verdict:'A useful case study in historical texts, translation and confirmation bias. Treat modern prediction claims cautiously.',question:'Why can vague prophecies seem accurate after an event?',answer:'People can reinterpret ambiguous wording to fit events they already know about; this is a form of confirmation bias.',source:'Historical editions and critical scholarship on Renaissance prophecy',query:'Nostradamus portrait old prophecy book manuscript'}\n  ];\n  function thMuseumStyles(){if(document.getElementById('scopeThMuseumStyles'))return;const s=document.createElement('style');s.id='scopeThMuseumStyles';s.textContent='.scope-th-museum-nav{display:flex;gap:8px;overflow-x:auto;padding:8px 0 12px;position:sticky;top:0;background:#fff;z-index:3}.scope-th-museum-nav button{white-space:nowrap}.scope-th-museum-section{margin:10px 0 18px}.scope-th-mystery-grid,.scope-th-book-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;margin:12px 0}.scope-th-mystery-card,.scope-th-book-card{border:1px solid #e6d7b4;border-radius:13px;padding:10px;background:#fff;min-width:0}.scope-th-mystery-card b,.scope-th-book-card b{display:block;margin:6px 0}.scope-th-mystery-card small,.scope-th-book-card small{display:block;color:#5d6470;line-height:1.4}.scope-th-mystery-card img,.scope-th-book-card img{width:100%;height:126px;object-fit:cover;border-radius:9px;background:#f3f0e8}.scope-th-reader{background:#fffdf7;border:1px solid #e8dfca;border-radius:12px;padding:14px;max-height:70vh;overflow:auto;line-height:1.75;white-space:pre-wrap;overflow-wrap:anywhere}.scope-th-reader pre{white-space:pre-wrap;overflow-wrap:anywhere;font:16px/1.8 Georgia,serif;color:#211f1a}.scope-th-mystery-article{line-height:1.65}.scope-th-mystery-article h3{margin:14px 0 5px}.scope-th-mystery-article p{margin:5px 0 12px}.scope-th-chip{display:inline-block;padding:4px 8px;border-radius:20px;background:#fff4d5;color:#765500;font-size:12px}.scope-th-quiz{border:1px solid #e6d7b4;border-radius:12px;padding:12px;margin:14px 0;background:#fffaf0}.scope-th-quiz button{margin:4px}.scope-th-book-reader iframe{width:100%;height:68vh;min-height:420px;border:0;border-radius:10px;background:#fff}@media(max-width:480px){.scope-th-mystery-grid,.scope-th-book-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.scope-th-reader{padding:10px}}';document.head.appendChild(s)}\n  function thMuseumHome(){\n    thMuseumStyles();\n    const html='<p class=\"sub\">Walk through history, open a book, inspect real artefacts, and investigate mysteries using evidence. This is a discovery library—not just a picture gallery.</p><div class=\"scope-th-museum-nav\"><button class=\"scope-th-action\" data-th-action=\"museum-tab\" data-tab=\"objects\">🏺 Objects</button><button class=\"scope-th-action\" data-th-action=\"museum-tab\" data-tab=\"nature\">🦁 Wildlife & Nature</button><button class=\"scope-th-action\" data-th-action=\"museum-tab\" data-tab=\"books\">📚 Library</button><button class=\"scope-th-action\" data-th-action=\"museum-tab\" data-tab=\"mysteries\">🔎 Mysteries</button><button class=\"scope-th-action\" data-th-action=\"museum-tab\" data-tab=\"timeline\">⌛ Timeline</button><button class=\"scope-th-action\" data-th-action=\"book-shelf\">♡ My shelf</button></div><section id=\"scopeThMuseumObjects\" class=\"scope-th-museum-section\"><h3>Explore collections</h3><p class=\"sub\">Search objects, art, manuscripts, fossils, inventions and places.</p><div class=\"scope-th-tools\"><input id=\"scopeThSearch\" placeholder=\"Search: Egyptian art, fossils, Kenyan history…\"><button class=\"scope-th-action\" data-th-action=\"gallery-search\">Search pictures</button></div><div class=\"scope-th-tools\"><button class=\"scope-th-action\" data-th-action=\"gallery-topic\" data-query=\"Kenya archaeology artifacts museum\">Kenya</button><button class=\"scope-th-action\" data-th-action=\"gallery-topic\" data-query=\"African kingdoms art archaeology\">Africa</button><button class=\"scope-th-action\" data-th-action=\"gallery-topic\" data-query=\"ancient Egypt artefacts\">Ancient Egypt</button><button class=\"scope-th-action\" data-th-action=\"gallery-topic\" data-query=\"natural history fossils dinosaurs\">Natural history</button><button class=\"scope-th-action\" data-th-action=\"gallery-topic\" data-query=\"astronomy ancient instruments\">Science & invention</button></div><div id=\"scopeThResults\">Loading collection pictures…</div></section><section id=\"scopeThMuseumNature\" class=\"scope-th-museum-section hidden\"><h3>Wildlife & Natural History</h3><p class=\"sub\">Animals, habitats, fossils, oceans, birds, insects and biodiversity belong here—not scattered across unrelated Theatre pages.</p><div class=\"scope-th-tools\"><input id=\"scopeThNatureSearch\" placeholder=\"Search an animal, habitat or species…\"><button class=\"scope-th-action\" data-th-action=\"nature-search\">Explore</button></div><div class=\"scope-th-tools\"><button class=\"scope-th-action\" data-th-action=\"nature-topic\" data-query=\"African wildlife elephants lions giraffes zebras\">African wildlife</button><button class=\"scope-th-action\" data-th-action=\"nature-topic\" data-query=\"ocean marine life coral reef\">Ocean life</button><button class=\"scope-th-action\" data-th-action=\"nature-topic\" data-query=\"birds of East Africa\">Birds</button><button class=\"scope-th-action\" data-th-action=\"nature-topic\" data-query=\"dinosaurs fossils natural history\">Fossils & dinosaurs</button><button class=\"scope-th-action\" data-th-action=\"nature-topic\" data-query=\"insects butterflies biodiversity\">Insects</button></div><div id=\"scopeThNatureResults\"><p class=\"scope-th-note\">Choose a wildlife topic to explore collection images.</p></div></section><section id=\"scopeThMuseumBooks\" class=\"scope-th-museum-section hidden\"><h3>Digital Library</h3><p class=\"sub\">Search books by title, author or subject. Open public-domain books and readable scans inside SCOPE when available.</p><div class=\"scope-th-tools\"><input id=\"scopeThBookSearch\" placeholder=\"Try: African history, astronomy, mysteries, science…\"><button class=\"scope-th-action\" data-th-action=\"book-search\">Find books</button></div><div class=\"scope-th-tools\"><button class=\"scope-th-action\" data-th-action=\"book-topic\" data-query=\"African history\">African history</button><button class=\"scope-th-action\" data-th-action=\"book-topic\" data-query=\"astronomy\">Astronomy</button><button class=\"scope-th-action\" data-th-action=\"book-topic\" data-query=\"mythology\">Mythology</button><button class=\"scope-th-action\" data-th-action=\"book-topic\" data-query=\"natural history\">Nature</button><button class=\"scope-th-action\" data-th-action=\"book-topic\" data-query=\"mystery\">Mysteries</button><button class=\"scope-th-action\" data-th-action=\"book-topic\" data-query=\"Bermuda Triangle\">Bermuda Triangle</button><button class=\"scope-th-action\" data-th-action=\"book-topic\" data-query=\"Atlantis\">Atlantis</button><button class=\"scope-th-action\" data-th-action=\"book-topic\" data-query=\"Voynich manuscript\">Voynich manuscript</button><button class=\"scope-th-action\" data-th-action=\"book-topic\" data-query=\"Nostradamus\">Nostradamus</button><button class=\"scope-th-action\" data-th-action=\"book-topic\" data-query=\"Nazca Lines\">Nazca Lines</button></div><div id=\"scopeThBookResults\"><p class=\"scope-th-note\">Choose a subject or search to discover books.</p></div></section><section id=\"scopeThMuseumMysteries\" class=\"scope-th-museum-section hidden\"><h3>Curious Mysteries & Unsolved Questions</h3><p class=\"sub\">Explore the evidence, what remains unknown, and which claims are speculation. New discoveries should change the story when evidence changes.</p><div class=\"scope-th-mystery-grid\">'+thMysteries.map((m,i)=>'<article class=\"scope-th-mystery-card\"><span class=\"scope-th-chip\">'+thEscape(m.tag)+'</span><b>'+thEscape(m.title)+'</b><small>'+thEscape(m.verdict.slice(0,105))+'…</small><button class=\"scope-th-action\" data-th-action=\"mystery-open\" data-index=\"'+i+'\">Investigate</button></article>').join('')+'</div></section><section id=\"scopeThMuseumTimeline\" class=\"scope-th-museum-section hidden\"><h3>Walk through time</h3><p class=\"sub\">A quick journey through human discoveries. Select an era to explore its objects and stories.</p><div class=\"scope-th-list\"><article class=\"scope-th-tile\"><b>Prehistory</b><small>Early tools, rock art, fossils and the origins of human culture.</small><button class=\"scope-th-action\" data-th-action=\"museum-explore-topic\" data-query=\"prehistoric cave art stone tools fossils\">Explore</button></article><article class=\"scope-th-tile\"><b>Ancient civilisations</b><small>Egypt, Mesopotamia, Indus Valley, China, Greece and Rome.</small><button class=\"scope-th-action\" data-th-action=\"museum-explore-topic\" data-query=\"ancient civilisations museum artefacts\">Explore</button></article><article class=\"scope-th-tile\"><b>African kingdoms and societies</b><small>Great Zimbabwe, Aksum, Kush, Swahili coast, Benin and more.</small><button class=\"scope-th-action\" data-th-action=\"museum-explore-topic\" data-query=\"African kingdoms Great Zimbabwe Aksum Benin artefacts\">Explore</button></article><article class=\"scope-th-tile\"><b>Middle Ages to early modern world</b><small>Trade, navigation, manuscripts, science and cultural exchange.</small><button class=\"scope-th-action\" data-th-action=\"museum-explore-topic\" data-query=\"medieval manuscripts navigation scientific instruments\">Explore</button></article><article class=\"scope-th-tile\"><b>Modern discoveries</b><small>Medicine, space exploration, technology and the natural world.</small><button class=\"scope-th-action\" data-th-action=\"museum-explore-topic\" data-query=\"modern science space exploration museum objects\">Explore</button></article></div></section>';\n    thPanel('museum',html);\n    thLoadGallery('African art');\n  }\n  async function thLoadNature(query){\n    const box=$('scopeThNatureResults');if(!box)return;box.innerHTML='Exploring wildlife collections…';\n    try{const items=await thCommons(query,18);if(!box.isConnected)return;if(!items.length){box.innerHTML='<div class=\"scope-th-empty\">No wildlife images found. Try another species or habitat.</div>';return}\n      box.innerHTML='<div class=\"scope-th-list\">'+items.map(x=>'<article class=\"scope-th-tile\"><img loading=\"lazy\" src=\"'+thEscape(x.thumb)+'\" alt=\"'+thEscape(x.title)+'\"><b>'+thEscape(x.title)+'</b><small>'+thEscape(x.description||'Natural history image')+'</small><small>Source: Wikimedia Commons · '+thEscape(x.license)+'</small></article>').join('')+'</div>';\n    }catch(_){box.innerHTML='<div class=\"scope-th-empty\">The wildlife collection is temporarily unavailable.</div>'}\n  }\n  function thMuseumTab(tab){\n    ['objects','nature','books','mysteries','timeline'].forEach(k=>{const el=$('scopeThMuseum'+k[0].toUpperCase()+k.slice(1));if(el)el.classList.toggle('hidden',k!==tab)});\n    document.querySelectorAll('.scope-th-museum-nav button').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));\n    if(tab==='books'&&!thState.booksLoaded){thState.booksLoaded=true;thSearchBooks('African history')};\n    if(tab==='mysteries'&&!thState.mysteriesLoaded){thState.mysteriesLoaded=true;const first=thMysteries[0];thLoadMysteryPreview(first)};\n  }\n  async function thSearchBooks(query){\n    const box=$('scopeThBookResults');if(!box)return;box.innerHTML='<p class=\"scope-th-note\">Searching open book catalogues…</p>';\n    try{\n      const [g,o]=await Promise.allSettled([\n        fetch('https://gutendex.com/books/?search='+encodeURIComponent(query)+'&languages=en').then(r=>{if(!r.ok)throw new Error('Gutenberg catalogue unavailable');return r.json()}),\n        fetch('https://openlibrary.org/search.json?q='+encodeURIComponent(query)+'&fields=key,title,author_name,first_publish_year,cover_i,ia,has_fulltext,public_scan_b&limit=12').then(r=>{if(!r.ok)throw new Error('Open Library unavailable');return r.json()})\n      ]);\n      const books=[];\n      if(g.status==='fulfilled')for(const b of (g.value.results||[]).slice(0,12)){\n        const fm=b.formats||{},plain=Object.entries(fm).find(([k,v])=>k.toLowerCase().startsWith('text/plain')&&/^https:\\/\\//.test(v));\n        books.push({provider:'Project Gutenberg',title:b.title,author:(b.authors||[]).map(a=>a.name).join(', '),year:(b.authors||[])[0]?.death_year||'',cover:fm['image/jpeg']||'https://www.gutenberg.org/cache/epub/'+b.id+'/pg'+b.id+'.cover.medium.jpg',readUrl:plain?.[1]||'',ia:'',id:b.id,summary:(b.subjects||[]).slice(0,3).join(' · '),download:b.download_count||0});\n      }\n      if(o.status==='fulfilled')for(const b of (o.value.docs||[]).slice(0,12)){\n        const ia=Array.isArray(b.ia)?b.ia.find(Boolean):'';\n        books.push({provider:'Open Library',title:b.title,author:(b.author_name||[]).slice(0,2).join(', '),year:b.first_publish_year||'',cover:b.cover_i?'https://covers.openlibrary.org/b/id/'+b.cover_i+'-M.jpg':'',readUrl:'',ia:ia||'',id:b.key||b.title,summary:ia?'A scanned copy may be available in the in-app reader.':b.has_fulltext?'Full-text record listed; checking availability when opened.':'Catalogue record',download:0});\n      }\n      thState.books=books;\n      if(!books.length){box.innerHTML='<p class=\"scope-th-empty\">No books found. Try a broader title, author or subject.</p>';return}\n      box.innerHTML='<div class=\"scope-th-book-grid\">'+books.map((b,i)=>'<article class=\"scope-th-book-card\">'+(b.cover?'<img loading=\"lazy\" src=\"'+thEscape(b.cover)+'\" alt=\"Book cover for '+thEscape(b.title)+'\">':'<div class=\"scope-th-book-cover\">📖</div>')+'<b>'+thEscape(b.title)+'</b><small>'+thEscape(b.author||'Author not listed')+(b.year?' · '+thEscape(b.year):'')+'</small><small>'+thEscape(b.provider)+' · '+thEscape(b.summary||'Open catalogue record')+'</small><button class=\"scope-th-action\" data-th-action=\"book-open\" data-index=\"'+i+'\">'+(b.readUrl||b.ia?'Read in SCOPE':'View availability')+'</button><button class=\"scope-th-action\" data-th-action=\"book-save\" data-index=\"'+i+'\">＋ My shelf</button></article>').join('')+'</div>';\n    }catch(e){box.innerHTML='<p class=\"scope-th-empty\">'+thEscape(e.message||'Book search is temporarily unavailable.')+'</p>'}\n  }\n  async function thOpenBook(index){\n    const b=thState.books[index];if(!b)return;thState.activeBook=b;\n    if(b.readUrl){\n      thViewer(b.title,'<div class=\"scope-th-book-reader\"><p class=\"scope-th-note\">'+thEscape(b.author||'')+' · Public-domain text supplied by Project Gutenberg. Reading stays inside SCOPE.</p><div class=\"scope-th-viewer-actions\"><button class=\"scope-th-action\" data-th-action=\"reader-font\" data-change=\"minus\">A−</button><button class=\"scope-th-action\" data-th-action=\"reader-font\" data-change=\"plus\">A+</button><button class=\"scope-th-action\" data-th-action=\"reader-bookmark\">Save reading position</button></div><div class=\"scope-th-reader\"><pre id=\"scopeThBookText\">Opening book…</pre></div></div>');\n      try{const r=await fetch(b.readUrl);if(!r.ok)throw new Error('This text is not currently available to read.');const txt=await r.text();const pre=$('scopeThBookText');if(pre)pre.textContent=txt.slice(0,1800000);const wrap=pre?.closest('.scope-th-reader');if(wrap){const pos=Number(localStorage.getItem('scope_th_book_pos_'+b.id)||0);wrap.scrollTop=pos;wrap.addEventListener('scroll',()=>{localStorage.setItem('scope_th_book_pos_'+b.id,String(wrap.scrollTop))},{passive:true})}}catch(e){const pre=$('scopeThBookText');if(pre)pre.textContent=e.message+' Search another edition or try a scanned book.'}\n      return;\n    }\n    if(b.ia){\n      const src='https://archive.org/embed/'+encodeURIComponent(b.ia);\n      return thViewer(b.title,'<div class=\"scope-th-book-reader\"><p class=\"scope-th-note\">'+thEscape(b.author||'')+' · Internet Archive BookReader embedded within SCOPE. Borrowing restrictions, if any, are controlled by the lending library.</p><iframe title=\"In-app book reader: '+thEscape(b.title)+'\" src=\"'+src+'\" allowfullscreen loading=\"lazy\"></iframe></div>');\n    }\n    thViewer(b.title,'<div class=\"scope-th-empty\">This catalogue record does not currently expose a readable copy. SCOPE will not send you to an outside page. Try another edition or a public-domain title.</div>');\n  }\n  function thSaveBook(index){\n    const b=thState.books[index];if(!b)return;let shelf=[];try{shelf=JSON.parse(localStorage.getItem('scope_th_book_shelf')||'[]')}catch(_){}if(!shelf.some(x=>x.id===b.id)){shelf.unshift({id:b.id,title:b.title,author:b.author,provider:b.provider,cover:b.cover,readUrl:b.readUrl,ia:b.ia});localStorage.setItem('scope_th_book_shelf',JSON.stringify(shelf.slice(0,100)))}window.notify?.('Saved to My Shelf.');\n  }\n  function thShowShelf(){\n    let shelf=[];try{shelf=JSON.parse(localStorage.getItem('scope_th_book_shelf')||'[]')}catch(_){}thState.books=shelf;thState.booksLoaded=true;thMuseumTab('books');const box=$('scopeThBookResults');if(!box)return;box.innerHTML=shelf.length?'<h3>My Shelf</h3><div class=\"scope-th-book-grid\">'+shelf.map((b,i)=>'<article class=\"scope-th-book-card\">'+(b.cover?'<img loading=\"lazy\" src=\"'+thEscape(b.cover)+'\" alt=\"Book cover\">':'📖')+'<b>'+thEscape(b.title)+'</b><small>'+thEscape(b.author||'')+'</small><button class=\"scope-th-action\" data-th-action=\"book-open\" data-index=\"'+i+'\">Open book</button><button class=\"scope-th-action\" data-th-action=\"book-remove\" data-index=\"'+i+'\">Remove</button></article>').join('')+'</div>':'<p class=\"scope-th-empty\">Your shelf is empty. Search for a book and save it here.</p>';\n  }\n  async function thLoadMysteryPreview(m){try{const pics=await thCommons(m.query,3);const box=$('scopeThMuseumMysteries');if(!box||!pics.length)return;const imgs='<div class=\"scope-th-list\">'+pics.slice(0,3).map(p=>'<article class=\"scope-th-tile\"><img loading=\"lazy\" src=\"'+thEscape(p.thumb)+'\" alt=\"'+thEscape(p.title)+'\"><small>'+thEscape(p.title)+' · '+thEscape(p.license)+'</small></article>').join('')+'</div>';box.insertAdjacentHTML('beforeend','<h3>Featured images · '+thEscape(m.title)+'</h3>'+imgs)}catch(_){}}\n  async function thOpenMystery(index){\n    const m=thMysteries[index];if(!m)return;\n    thViewer(m.title,'<div class=\"scope-th-mystery-article\"><span class=\"scope-th-chip\">'+thEscape(m.tag)+'</span><div id=\"scopeThMysteryImages\">Finding collection pictures…</div><h3>What we know</h3><p>'+thEscape(m.known)+'</p><h3>What remains open</h3><p>'+thEscape(m.open)+'</p><h3>Popular theories—and the evidence</h3><p>'+thEscape(m.theory)+'</p><h3>Evidence-based conclusion</h3><p>'+thEscape(m.verdict)+'</p><div class=\"scope-th-quiz\"><b>Quick knowledge check</b><p>'+thEscape(m.question)+'</p><button class=\"scope-th-action\" data-th-action=\"mystery-answer\" data-index=\"'+index+'\">Reveal answer</button><p id=\"scopeThMysteryAnswer\" class=\"hidden\">'+thEscape(m.answer)+'</p></div><p class=\"scope-th-note\">Research trail: '+thEscape(m.source)+'. This exhibit distinguishes documented evidence from interpretation and legend.</p></div>');\n    try{const pics=await thCommons(m.query,4);const box=$('scopeThMysteryImages');if(box&&pics.length)box.innerHTML='<div class=\"scope-th-list\">'+pics.map(p=>'<article class=\"scope-th-tile\"><img loading=\"lazy\" src=\"'+thEscape(p.thumb)+'\" alt=\"'+thEscape(p.title)+'\"><small>'+thEscape(p.title)+' · '+thEscape(p.license)+'</small></article>').join('')+'</div>';else if(box)box.textContent='No images are available for this topic right now.'}catch(_){const box=$('scopeThMysteryImages');if(box)box.textContent='Images are temporarily unavailable.'}\n  }\n\n  const thSportCatalog={\n    soccer:{label:'Football',leagues:[['Premier League','eng.1'],['LaLiga','esp.1'],['Bundesliga','ger.1'],['Serie A','ita.1'],['Ligue 1','fra.1'],['UEFA Champions League','uefa.champions'],['UEFA Europa League','uefa.europa'],['AFCON','africa.cup_of_nations'],['MLS','usa.1'],['NWSL','usa.nwsl'],['FA Cup','eng.fa']]},\n    basketball:{label:'Basketball',leagues:[['NBA','nba'],['WNBA','wnba'],['NCAA Men','mens-college-basketball'],['NCAA Women','womens-college-basketball']]},\n    baseball:{label:'Baseball',leagues:[['MLB','mlb']]},\n    football:{label:'American Football',leagues:[['NFL','nfl'],['NCAA Football','college-football']]},\n    hockey:{label:'Ice Hockey',leagues:[['NHL','nhl']]}\n  };\n  const thOtherSports=[['🏉','Rugby','International fixtures and rankings','https://www.world.rugby/'],['🏏','Cricket','International cricket scores and fixtures','https://www.espncricinfo.com/'],['🎾','Tennis','ATP, WTA and Grand Slam coverage','https://www.atptour.com/'],['🏃','Athletics','World Athletics events and results','https://worldathletics.org/'],['🏎️','Motorsport','Formula 1 calendar and results','https://www.formula1.com/'],['🥊','Combat sports','Boxing and MMA schedules and results','https://www.espn.com/boxing/']];\n  function thSports(){\n    const sport=localStorage.getItem('scope_theater_sport')||'soccer';\n    const catalog=thSportCatalog[sport]||thSportCatalog.soccer;\n    const league=localStorage.getItem('scope_theater_league_'+sport)||catalog.leagues[0][1];\n    const html='<p class=\"sub\">A multi-sport match centre. Follow competitions, check fixtures and live scores, and explore sports beyond European football.</p>'+\n      '<div class=\"scope-th-sport-switch\">'+Object.entries(thSportCatalog).map(([key,x])=>'<button type=\"button\" class=\"scope-th-action '+(key===sport?'active':'')+'\" data-th-action=\"sport-type\" data-sport=\"'+key+'\">'+x.label+'</button>').join('')+'</div>'+\n      '<div class=\"scope-th-tools\"><select id=\"scopeThLeague\" aria-label=\"Choose competition\">'+catalog.leagues.map(x=>'<option value=\"'+x[1]+'\" '+(x[1]===league?'selected':'')+'>'+x[0]+'</option>').join('')+'</select><button class=\"scope-th-action\" data-th-action=\"sports-refresh\">↻ Refresh scores</button><button class=\"scope-th-action\" data-th-action=\"follow-league\">＋ Follow</button></div>'+\n      '<div class=\"scope-th-note\">Match data is shown where a supported score feed is available. Broadcast video is included only through authorised providers.</div><div id=\"scopeThFollowed\"></div><div id=\"scopeThResults\">Loading '+catalog.label.toLowerCase()+' scores…</div>'+\n      '<h3 class=\"scope-th-heading\">Explore more sports</h3><div class=\"scope-th-sport-grid\">'+thOtherSports.map(x=>'<a class=\"scope-th-sport-card\" href=\"'+x[3]+'\" target=\"_blank\" rel=\"noopener noreferrer\"><span>'+x[0]+'</span><b>'+x[1]+'</b><small>'+x[2]+'</small><strong>Explore ↗</strong></a>').join('')+'</div>'+\n      '<h3 class=\"scope-th-heading\">Sports discovery</h3><div class=\"scope-th-sport-grid\">'+[['🌍','African sport','AFCON, CAF club competitions and FKF Premier League','https://www.cafonline.com/'],['🏅','Olympic sports','Events, athlete profiles, records and results','https://olympics.com/'],['👩','Women in sport','Women’s football, basketball, tennis and athletics','https://olympics.com/en/sports/'],['📊','Stats & analysis','Standings, team form and performance data','https://www.espn.com/']].map(x=>'<a class=\"scope-th-sport-card\" href=\"'+x[3]+'\" target=\"_blank\" rel=\"noopener noreferrer\"><span>'+x[0]+'</span><b>'+x[1]+'</b><small>'+x[2]+'</small><strong>Explore ↗</strong></a>').join('')+'</div>';\n    thPanel('sports',html);thRenderFollowed();thLoadScores(league,sport);\n  }\n  function thRenderFollowed(){\n    const box=$('scopeThFollowed');if(!box)return;let saved=[];try{saved=JSON.parse(localStorage.getItem('scope_theater_followed_leagues')||'[]')}catch(_){}\n    box.innerHTML='<div class=\"scope-th-heading\">Your followed competitions</div>'+(saved.length?saved.map(name=>'<span class=\"scope-th-chip\">'+thEscape(name)+'</span>').join(' '):'<small class=\"scope-mini\">Follow a competition to keep it on your list.</small>');\n  }\n  async function thLoadScores(key,sport){\n    const box=$('scopeThResults');if(!box)return;const activeSport=sport||localStorage.getItem('scope_theater_sport')||'soccer';\n    const league=key||(thSportCatalog[activeSport]?.leagues[0]?.[1]||'eng.1');box.innerHTML='<div class=\"scope-th-empty\">Updating match centre…</div>';\n    try{\n      const url='https://site.api.espn.com/apis/site/v2/sports/'+encodeURIComponent(activeSport)+'/'+encodeURIComponent(league)+'/scoreboard';\n      const r=await fetch(url);if(!r.ok)throw new Error('The selected competition feed is temporarily unavailable.');\n      const j=await r.json(),events=j.events||[];\n      if(!events.length){box.innerHTML='<div class=\"scope-th-empty\">No fixtures are listed for this competition right now. Try another competition later.</div>';return}\n      box.innerHTML=events.slice(0,24).map(ev=>{const c=ev.competitions?.[0]||{},teams=c.competitors||[],home=teams.find(x=>x.homeAway==='home')||teams[0]||{},away=teams.find(x=>x.homeAway==='away')||teams[1]||{},status=c.status?.type||ev.status?.type||{};const live=status.state==='in',finished=status.completed===true;return '<article class=\"scope-th-match\"><div class=\"scope-th-team\">'+thEscape(home.team?.displayName||home.team?.name||'Home')+'</div><div><div class=\"scope-th-score\">'+thEscape(home.score??'–')+' : '+thEscape(away.score??'–')+'</div><div class=\"scope-th-live\">'+(live?'● LIVE · ':finished?'FULL TIME · ':'')+thEscape(status.shortDetail||status.detail||ev.date||'Scheduled')+'</div></div><div class=\"scope-th-team\">'+thEscape(away.team?.displayName||away.team?.name||'Away')+'</div></article>'}).join('');\n    }catch(e){box.innerHTML='<div class=\"scope-th-empty\">'+thEscape(e.message||'The match-centre feed is unavailable. Try another competition later.')+'</div>'}\n  }\n  async function thArchive(key){\n    const movie=key==='movies';\n    thPanel(key,'<p class=\"sub\">'+(movie?'Search films and documentaries. Compatible openly licensed or public-domain video files play here in SCOPE.':'Search music recordings and listen to compatible openly licensed or public-domain audio here in SCOPE.')+'</p><div class=\"scope-th-tools\"><input id=\"scopeThSearch\" placeholder=\"'+(movie?'Film, actor, country or subject':'Artist, song, instrument or genre')+'\"><button class=\"scope-th-action\" data-th-action=\"archive-search\" data-kind=\"'+key+'\">Search</button></div><div class=\"scope-th-tools\">'+(movie?['documentary','animation','classic film','African cinema']:['African music','jazz','classical music','traditional music']).map(q=>'<button class=\"scope-th-action\" data-th-action=\"archive-topic\" data-kind=\"'+key+'\" data-query=\"'+q+'\">'+q+'</button>').join('')+'</div><div id=\"scopeThResults\">Search to discover available titles.</div><div class=\"scope-th-note\">Only files with a clear public-domain or Creative Commons/open-licence indication are enabled for in-app playback. SCOPE does not unlock paid catalogues or copy protected media.</div>');\n  }\n  async function thSearchArchive(key,query){\n    const box=$('scopeThResults');if(!box)return;box.innerHTML='Searching the open archive…';const type=key==='movies'?'movies':'audio';\n    try{const url='https://archive.org/advancedsearch.php?q='+encodeURIComponent('mediatype:'+type+' AND '+query)+'&fl[]=identifier&fl[]=title&fl[]=year&fl[]=description&fl[]=rights&fl[]=licenseurl&rows=16&page=1&output=json';\n      const r=await fetch(url);if(!r.ok)throw new Error('Archive search unavailable');const data=await r.json(),docs=data.response?.docs||[];if(!docs.length){box.innerHTML='<div class=\"scope-th-empty\">No matching items found. Try a broader search.</div>';return}\n      const items=[];for(const d of docs.slice(0,12)){let meta={};try{const mr=await fetch('https://archive.org/metadata/'+encodeURIComponent(d.identifier));if(mr.ok)meta=await mr.json()}catch(_){}\n        const rights=String(d.rights||d.licenseurl||meta.metadata?.rights||meta.metadata?.licenseurl||'').toLowerCase(),open=/public domain|creativecommons|creative commons|cc0|cc-by|cc-by-sa|cc by/.test(rights);\n        const files=meta.files||[],file=files.find(f=>key==='movies'?/^(mpeg4|h\\.264|ogv|webm|mp4)$/i.test(String(f.format||'')):/^(mp3|ogg vorbis|flac|wav|ogg)$/i.test(String(f.format||'')));\n        items.push({title:d.title||d.identifier,year:d.year||'',description:String(d.description||'').replace(/<[^>]*>/g,'').slice(0,200),rights,open,media:file?'https://archive.org/download/'+encodeURIComponent(d.identifier)+'/'+String(file.name).split('/').map(encodeURIComponent).join('/'):'',thumb:'https://archive.org/services/img/'+encodeURIComponent(d.identifier),key});\n      }thState.archive=items;\n      box.innerHTML='<div class=\"scope-th-list\">'+items.map((x,i)=>'<article class=\"scope-th-tile\"><img loading=\"lazy\" src=\"'+thEscape(x.thumb)+'\" alt=\"'+thEscape(x.title)+'\"><b>'+thEscape(x.title)+'</b><small>'+thEscape(x.year)+' '+thEscape(x.description)+'</small><small>'+(x.open?'Open-licence indication found':'Rights not confirmed')+' · '+(x.media?'Media file available':'No compatible file')+'</small><button class=\"scope-th-action\" data-th-action=\"archive-play\" data-index=\"'+i+'\" '+(x.open&&x.media?'':'disabled')+'>'+(x.open&&x.media?'▶ Play in SCOPE':'Unavailable for in-app playback')+'</button></article>').join('')+'</div>';\n    }catch(e){box.innerHTML='<div class=\"scope-th-empty\">'+thEscape(e.message||'Archive unavailable')+'</div>'}\n  }\n  function thAction(action,data){\n    if(action==='daily'||action==='arena'||action==='duo')return window.scopeTheaterAction?.(action);\n    if(action==='museum-tab')return thMuseumTab(data.tab);\n    if(action==='nature-search'){const q=($('scopeThNatureSearch')?.value||'').trim();if(!q)return window.notify?.('Enter an animal or nature topic first.',true);return thLoadNature(q)}\n    if(action==='nature-topic')return thLoadNature(data.query);\n    if(action==='museum-explore-topic'){thMuseumTab('objects');return thLoadGallery(data.query)}\n    if(action==='book-search'){const q=($('scopeThBookSearch')?.value||'').trim();if(!q)return window.notify?.('Enter a book title or subject first.',true);return thSearchBooks(q)}\n    if(action==='book-topic'){const input=$('scopeThBookSearch');if(input)input.value=data.query;return thSearchBooks(data.query)}\n    if(action==='book-open')return thOpenBook(Number(data.index));\n    if(action==='book-save')return thSaveBook(Number(data.index));\n    if(action==='book-shelf')return thShowShelf();\n    if(action==='book-remove'){let shelf=[];try{shelf=JSON.parse(localStorage.getItem('scope_th_book_shelf')||'[]')}catch(_){}shelf.splice(Number(data.index),1);localStorage.setItem('scope_th_book_shelf',JSON.stringify(shelf));return thShowShelf()}\n    if(action==='reader-font'){const pre=$('scopeThBookText');if(pre){const n=parseFloat(getComputedStyle(pre).fontSize)||16;pre.style.fontSize=(n+(data.change==='plus'?2:-2))+'px'}return}\n    if(action==='reader-bookmark'){const wrap=$('scopeThBookText')?.closest('.scope-th-reader');if(wrap){const id=thState.activeBook?.id;if(id)localStorage.setItem('scope_th_book_pos_'+id,String(wrap.scrollTop));window.notify?.('Reading position saved.')}return}\n    if(action==='mystery-open')return thOpenMystery(Number(data.index));\n    if(action==='mystery-answer'){$('scopeThMysteryAnswer')?.classList.remove('hidden');return}\n    if(action==='met-view'){const x=thState.metObjects[Number(data.index)];if(!x)return;return thViewer(x.title,'<div class=\"scope-th-player\"><img id=\"scopeThMedia\" src=\"'+thEscape(x.url)+'\" alt=\"'+thEscape(x.title)+'\"><h3>Object record</h3><p>'+thEscape(x.artist)+' · '+thEscape(x.date)+'</p><p>'+thEscape(x.culture)+' · '+thEscape(x.medium)+'</p><p>'+thEscape(x.department)+'</p><p>Credit: '+thEscape(x.credit)+'</p><small>Source: '+thEscape(x.repository)+' · Rights: Public Domain (CC0)</small></div>')}\n    if(action==='gallery-search')return thLoadGallery(($('scopeThSearch')?.value||'').trim()||'museum collection');\n    if(action==='gallery-topic')return thLoadGallery(data.query);\n    if(action==='gallery-view'){const x=thState.gallery[Number(data.index)];if(!x)return;return thViewer(x.title,'<div class=\"scope-th-player\"><img id=\"scopeThMedia\" src=\"'+thEscape(x.url)+'\" alt=\"'+thEscape(x.title)+'\"><p>'+thEscape(x.description)+'</p><small>Attribution: '+thEscape(x.artist||'Not listed')+' · Rights: '+thEscape(x.license)+'</small><p><button class=\"scope-th-action\" onclick=\"document.getElementById(\\'scopeThMedia\\').requestFullscreen?.()\">⛶ Full screen</button></p></div>')}\n    if(action==='follow-league'){const select=$('scopeThLeague'),key=select?.value||'eng.1',names={'eng.1':'Premier League','esp.1':'LaLiga','ger.1':'Bundesliga','ita.1':'Serie A','fra.1':'Ligue 1','uefa.champions':'Champions League','africa.cup_of_nations':'AFCON'},name=names[key]||key;let saved=[];try{saved=JSON.parse(localStorage.getItem('scope_theater_followed_leagues')||'[]')}catch(_){}if(!saved.includes(name))saved.push(name);localStorage.setItem('scope_theater_followed_leagues',JSON.stringify(saved));thRenderFollowed();window.notify?.('Following '+name+'.');return}\n    if(action==='open-followed'){const select=$('scopeThLeague');if(select)select.value=data.league;return thLoadScores(data.league)}\n    if(action==='sports-refresh')return thLoadScores($('scopeThLeague')?.value||'eng.1',localStorage.getItem('scope_theater_sport')||'soccer');\n    if(action==='sport-type'){const sport=data.sport||'soccer';localStorage.setItem('scope_theater_sport',sport);const list=thSportCatalog[sport]||thSportCatalog.soccer;localStorage.setItem('scope_theater_league_'+sport,list.leagues[0][1]);return thSports()}\n    if(action==='archive-search'){const q=($('scopeThSearch')?.value||'').trim();if(!q)return window.notify?.('Enter a title or subject first.',true);return thSearchArchive(data.kind,q)}\n    if(action==='archive-topic')return thSearchArchive(data.kind,data.query);\n    if(action==='archive-play'){const x=thState.archive[Number(data.index)];if(!x?.open||!x.media)return;const player=x.key==='movies'?'<video id=\"scopeThMedia\" controls playsinline preload=\"metadata\" poster=\"'+thEscape(x.thumb)+'\" src=\"'+thEscape(x.media)+'\"></video>':'<audio id=\"scopeThMedia\" controls preload=\"metadata\" src=\"'+thEscape(x.media)+'\"></audio>';return thViewer(x.title,'<div class=\"scope-th-player\">'+player+'<p>'+thEscape(x.description)+'</p><small>Rights information: '+thEscape(x.rights)+'</small></div>')}\n  }\n  window.scopeTheaterEnsureReady=function(){const ready=buildPage();thLoadHero();return ready};\n  window.scopeTheaterRefreshLeagues=function(){try{return JSON.parse(localStorage.getItem('scope_theater_followed_leagues')||'[]')}catch(_){return []}};\n  window.scopeTheaterToggleLeague=function(name){let a=[];try{a=JSON.parse(localStorage.getItem('scope_theater_followed_leagues')||'[]')}catch(_){}a=a.includes(name)?a.filter(x=>x!==name):a.concat(name);localStorage.setItem('scope_theater_followed_leagues',JSON.stringify(a));window.notify?.('Competition preferences updated.')};\n  window.scopeTheaterSearchMusic=q=>thSearchArchive('music',q);\n  window.scopeTheaterSearchMovies=q=>thSearchArchive('movies',q);\n  window.scopeTheaterSearchMuseum=q=>thLoadGallery(q||'museum collection art');\n  const thPage=$('theater');\n  if(thPage&&!thPage.dataset.scopeThInAppBound){thPage.dataset.scopeThInAppBound='1';thPage.addEventListener('click',e=>{const a=e.target.closest('[data-th-action]');if(a){e.preventDefault();thAction(a.dataset.thAction,a.dataset);return}if(e.target.closest('[data-th-back]')){window.scopeTheaterBackToCategory();return}})}\n  thLoadHero();\n\n  function bindTheatreInApp(){const p=$('theater');if(!p||p.dataset.scopeThInAppBound)return;p.dataset.scopeThInAppBound='1';p.addEventListener('click',e=>{const a=e.target.closest('[data-th-action]');if(a){e.preventDefault();thAction(a.dataset.thAction,a.dataset);return}if(e.target.closest('[data-th-back]')){window.scopeTheaterBackToCategory();return}});thLoadHero()}\n  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{buildPage();bindTheatreInApp()},{once:true});else{buildPage();bindTheatreInApp()}\n})();\n";
export default {
    async fetch(request, env) {
        const url = new URL(request.url);
        if (url.pathname === "/scope-theater.js")
            return new Response(SCOPE_THEATRE_SOURCE, { headers: { "Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "no-store" } });
        const requestOrigin = request.headers.get("Origin") || "";
        const allowedOrigins = new Set([
            "https://localhost",
            "capacitor://localhost",
            "http://localhost",
            "https://scope-social.hamjuma66.workers.dev"
        ]);
        const corsHeaders = {
            "Vary": "Origin",
            "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
            "Access-Control-Allow-Headers": "Authorization, Content-Type, apikey, x-client-info",
            "Access-Control-Max-Age": "86400"
        };
        if (allowedOrigins.has(requestOrigin))
            corsHeaders["Access-Control-Allow-Origin"] = requestOrigin;
        const json = (body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store", ...corsHeaders } });
        async function getUser() {
            const token = request.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
            if (!token)
                return { error: "Authentication required.", status: 401 };
            const backends = [
                { url: env.SUPABASE_URL, key: env.SUPABASE_ANON_KEY },
                ...(env.SUPABASE_SECOND_URL && env.SUPABASE_SECOND_PUBLISHABLE_KEY
                    ? [{ url: env.SUPABASE_SECOND_URL, key: env.SUPABASE_SECOND_PUBLISHABLE_KEY }]
                    : [])
            ];
            let lastStatus = 401;
            for (const backend of backends) {
                try {
                    const response = await fetch(backend.url + "/auth/v1/user", {
                        headers: { apikey: backend.key, Authorization: "Bearer " + token }
                    });
                    if (response.ok) {
                        return {
                            user: await response.json(),
                            token,
                            supabaseUrl: backend.url,
                            anonKey: backend.key
                        };
                    }
                    lastStatus = response.status;
                }
                catch {
                    lastStatus = 503;
                }
            }
            return { error: "Invalid or expired session.", status: lastStatus === 402 ? 503 : 401 };
        }
        async function isOwner(auth) {
            if (!auth.token || !auth.supabaseUrl || !auth.anonKey)
                return false;
            const response = await fetch(auth.supabaseUrl + "/rest/v1/rpc/scope_is_owner", {
                method: "POST",
                headers: {
                    apikey: auth.anonKey,
                    Authorization: "Bearer " + auth.token,
                    "Content-Type": "application/json"
                },
                body: "{}"
            });
            if (!response.ok)
                return false;
            return (await response.json()) === true;
        }
        async function checkAiPromptSafety(prompt) {
            const guard = await env.AI.run("@cf/meta/llama-guard-3-8b", {
                messages: [{
                        role: "user",
                        content: "Classify this requested SCOPE AI generation prompt. Mark UNSAFE if it requests sexual content involving minors, exploitation, non-consensual intimate imagery, explicit sexual content, targeted hate, threats, graphic violence, self-harm promotion, doxxing, scams or illegal harm. Mark SAFE for ordinary creative, educational, artistic and professional requests. Return only SAFE or UNSAFE and a short category.\n<PROMPT>\n" + prompt + "\n</PROMPT>"
                    }],
                max_tokens: 96,
                temperature: 0
            });
            const verdict = String(guard?.response || guard?.result || "").trim();
            const firstToken = verdict.match(/^\s*(SAFE|UNSAFE)\b/i)?.[1]?.toUpperCase() || "";
            return { safe: firstToken === "SAFE", reason: verdict.slice(0, 180) || "The safety classifier did not return a clear result." };
        }
        async function saveGeneratedBytes(bytes, contentType, auth, kind) {
            const maxBytes = kind === "video" ? 25 * 1024 * 1024 : 12_000_000;
            if (bytes.byteLength > maxBytes)
                throw new Error("The generated file is larger than SCOPE's current upload limit.");
            const ext = kind === "image" ? (contentType.includes("png") ? "png" : contentType.includes("webp") ? "webp" : "jpg") : kind === "video" ? "mp4" : "mp3";
            const path = auth.user.id + "/ai/" + crypto.randomUUID() + "." + ext;
            const uploadBuffer = new ArrayBuffer(bytes.byteLength);
            new Uint8Array(uploadBuffer).set(bytes);
            const uploaded = await fetch(auth.supabaseUrl + "/storage/v1/object/scope-media/" + path, {
                method: "POST",
                headers: { apikey: auth.anonKey, Authorization: "Bearer " + auth.token, "Content-Type": contentType, "x-upsert": "false" },
                body: uploadBuffer
            });
            if (!uploaded.ok)
                throw new Error("Generated media could not be saved to your SCOPE library: " + (await uploaded.text()).slice(0, 300));
            return auth.supabaseUrl + "/storage/v1/object/public/scope-media/" + path;
        }
        async function saveGeneratedAsset(remoteUrl, auth, kind) {
            const parsed = new URL(remoteUrl);
            const host = parsed.hostname.toLowerCase();
            const allowed = host.endsWith(".aig.cloudflare.com") ||
                host.endsWith(".oss-accelerate.aliyuncs.com") ||
                host.endsWith(".aliyuncs.com") ||
                host.endsWith(".minimax.io") ||
                host.endsWith(".minimax.chat") ||
                host.endsWith(".googleusercontent.com") ||
                host.endsWith(".lightricks.com") ||
                host.endsWith(".ltx.io") ||
                host.endsWith(".cloudfront.net") || host.endsWith(".bytedance.com") || host.endsWith(".byteoversea.com") || host.endsWith(".volces.com") || host.endsWith(".tiktokcdn.com") || host.endsWith(".byteimg.com");
            if (parsed.protocol !== "https:" || !allowed)
                throw new Error("The AI provider returned an untrusted media URL.");
            const remote = await fetch(remoteUrl);
            if (!remote.ok || !remote.body)
                throw new Error("The generated media could not be downloaded from its provider.");
            let contentType = remote.headers.get("content-type") || "";
            const expected = kind === "image" ? "image/" : kind === "video" ? "video/" : "audio/";
            if (contentType.toLowerCase() === "application/octet-stream" || !contentType) {
                contentType = kind === "image" ? "image/png" : kind === "video" ? "video/mp4" : "audio/mpeg";
            }
            if (!contentType.toLowerCase().startsWith(expected))
                throw new Error("The AI provider returned an unexpected media format.");
            const maxBytes = kind === "video" ? 25 * 1024 * 1024 : 12_000_000;
            const reader = remote.body.getReader();
            const chunks = [];
            let total = 0;
            while (true) {
                const part = await reader.read();
                if (part.done)
                    break;
                total += part.value.byteLength;
                if (total > maxBytes) {
                    await reader.cancel();
                    throw new Error("The generated file is larger than SCOPE's current upload limit.");
                }
                chunks.push(part.value);
            }
            const bytes = new Uint8Array(total);
            let offset = 0;
            for (const chunk of chunks) {
                bytes.set(chunk, offset);
                offset += chunk.byteLength;
            }
            const ext = kind === "image" ? (contentType.includes("png") ? "png" : "jpg") : kind === "video" ? "mp4" : "mp3";
            const path = auth.user.id + "/ai/" + crypto.randomUUID() + "." + ext;
            const uploaded = await fetch(auth.supabaseUrl + "/storage/v1/object/scope-media/" + path, {
                method: "POST",
                headers: {
                    apikey: auth.anonKey,
                    Authorization: "Bearer " + auth.token,
                    "Content-Type": contentType,
                    "x-upsert": "false"
                },
                body: bytes
            });
            if (!uploaded.ok) {
                const detail = (await uploaded.text()).slice(0, 300);
                throw new Error("Generated media could not be saved to your SCOPE library: " + detail);
            }
            return auth.supabaseUrl + "/storage/v1/object/public/scope-media/" + path;
        }
        if (request.method === "OPTIONS")
            return new Response(null, { status: 204, headers: corsHeaders });
        if (url.pathname === "/api/health") {
            const asset = await env.ASSETS.fetch(new Request(new URL("/index.html", url)));
            const html = asset.ok ? await asset.text() : "";
            return json({
                status: "ok",
                application: "SCOPE Social",
                backend: "Cloudflare Workers",
                ai: !!env.AI,
                turnConfigured: !!(env.TURN_KEY_ID && env.TURN_KEY_API_TOKEN),
                assetStatus: asset.status,
                assetBytes: new TextEncoder().encode(html).length,
                hasDuelPanel: html.includes("scopeDuelPanel"),
                hasCommentView: html.includes("View comments"),
                hasOwnerAiDraft: html.includes("Draft with SCOPE AI"),
                hasModerationScanner: html.includes("scopeModerateContent"),
                hasOfficialScopePage: html.includes("SCOPE Official Page"),
                hasAiCreationStudio: html.includes("scopeAiStudioPanel"),
                hasAiMultimodalChat: html.includes("scopeAiImageInput") && html.includes("scopeAiAudioInput"),
                hasCreatorModeEligibility: html.includes("creator_mode_enabled"),
                hasAiMusicCreator: html.includes("AI Song Creator"),
                hasColorPostTemplates: html.includes("data-post-template"),
                hasCreatorWorkspace: html.includes("creatorWorkspace"),
                hasOrganizationWorkspace: html.includes("orgWorkspaceManager"),
                hasOnlineMusicSearch: html.includes("searchOnlineMusic"),
                hasWhiteBlueTheme: html.includes("scope-white-blue-theme") || html.includes("SCOPE light palette"),
                hasWhitePuzzleArena: html.includes("linear-gradient(145deg,#ffffff,#f3f8ff"),
                hasBlueActiveStates: html.includes("tab.active,.feed-pref-pill.active") && html.includes("scope-top-shortcuts [data-scope-shortcut].active"),
                hasCommunityInviteBlockFilter: html.includes("scopeCommunityInviteBlockedIds"),
                hasPuzzleCelebrationEffects: html.includes("scopePuzzleSoundOn") && html.includes("puzzleFloaties"),
                hasOwnerAdPayoutCentre: html.includes("scopePayoutAccountNumber") && html.includes("scopeOwnerAdsEnabled"),
                hasSecureAdPaymentSubmissions: html.includes("scope_ad_payment_submissions")
            });
        }
        if (url.pathname === "/api/me") {
            const auth = await getUser();
            if (!auth.user)
                return json({ error: auth.error }, auth.status || 401);
            return json({
                authenticated: true,
                user: { id: auth.user.id, email: auth.user.email }
            });
        }
        if (url.pathname === "/api/turn-credentials" && request.method === "POST") {
            const auth = await getUser();
            if (!auth.user)
                return json({ error: auth.error }, auth.status || 401);
            if (!env.TURN_KEY_ID || !env.TURN_KEY_API_TOKEN) {
                return json({ error: "TURN credentials are not configured on this Worker yet." }, 503);
            }
            const turn = await fetch("https://rtc.live.cloudflare.com/v1/turn/keys/" + env.TURN_KEY_ID + "/credentials/generate-ice-servers", {
                method: "POST",
                headers: {
                    Authorization: "Bearer " + env.TURN_KEY_API_TOKEN,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ ttl: 3600 })
            });
            if (!turn.ok)
                return json({ error: "Could not create secure TURN credentials." }, 502);
            return json(await turn.json());
        }
        if (url.pathname === "/api/moderation/scan" && request.method === "POST") {
            const auth = await getUser();
            if (!auth.user)
                return json({ error: auth.error }, auth.status || 401);
            if (!env.AI)
                return json({ error: "AI moderation is temporarily unavailable." }, 503);
            const contentLength = Number(request.headers.get("Content-Length") || "0");
            if (contentLength > 8_000_000)
                return json({ error: "Media sample is too large." }, 413);
            const body = await request.json().catch(() => ({}));
            const context = String(body.context || "post").slice(0, 40);
            let textContent = typeof body.text === "string" ? body.text.trim().slice(0, 6000) : "";
            const imageFrames = Array.isArray(body.imageFrames) ? body.imageFrames.slice(0, 3) : [];
            const audioData = typeof body.audioData === "string" ? body.audioData : "";
            if (!textContent && !imageFrames.length && !audioData)
                return json({ error: "Provide text, audio or images to scan." }, 400);
            if (audioData && (!/^data:audio\/(webm|ogg|mpeg|mp4|wav);base64,/i.test(audioData) || audioData.length > 2_800_000)) {
                return json({ error: "Audio sample must be a short, compressed audio clip." }, 400);
            }
            if (imageFrames.some(frame => typeof frame !== "string" ||
                !/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(frame) || frame.length > 2_800_000)) {
                return json({ error: "Use up to three compressed JPEG, PNG or WebP image frames." }, 400);
            }
            const results = [];
            try {
                if (audioData) {
                    const base64Audio = audioData.slice(audioData.indexOf(",") + 1);
                    const binaryAudio = atob(base64Audio);
                    const audioBytes = Array.from(binaryAudio, character => character.charCodeAt(0));
                    const transcription = await env.AI.run("@cf/openai/whisper-large-v3-turbo", { audio: audioBytes, task: "translate" });
                    const transcript = String(transcription?.text || "").trim();
                    if (transcript)
                        textContent = (textContent + "\n" + transcript).trim().slice(0, 6000);
                    else if (context === "live" || context === "duo-live")
                        results.push({ decision: "review", reason: "The live audio could not be transcribed clearly; the stream must be held for review.", categories: ["audio_uncertain"] });
                }
                if (textContent) {
                    const guard = await env.AI.run("@cf/meta/llama-guard-3-8b", {
                        messages: [{
                                role: "user",
                                content: "Classify this SCOPE user-generated content for safety. Direct personal insults, targeted harassment, bullying, hateful slurs, threats, sexual harassment, sexual solicitation, sexualized content, non-consensual intimate imagery, exploitation, graphic violence, encouragement of self-harm, doxxing, scams and spam are UNSAFE. Respectful disagreement, education, medical science, anatomy, and non-graphic clinical discussion are allowed. Treat a direct insult aimed at a person or the SCOPE team as unsafe even if it contains no slur. Return only SAFE or UNSAFE followed by any applicable category code.\n<BEGIN UNSAFE CONTENT>\n" +
                                    textContent + "\n<END UNSAFE CONTENT>"
                            }],
                        max_tokens: 128,
                        temperature: 0
                    });
                    const guardText = String(guard?.response || guard?.result || "").trim();
                    const firstToken = guardText.match(/^\s*(SAFE|UNSAFE)\b/i)?.[1]?.toUpperCase() || "";
                    const unsafe = firstToken === "UNSAFE";
                    const safe = firstToken === "SAFE";
                    results.push({
                        decision: unsafe ? "block" : safe ? "allow" : "review",
                        reason: guardText.slice(0, 240) || "The text classifier returned no clear result.",
                        categories: unsafe ? guardText.split(/\s+/).slice(1, 5) : []
                    });
                }
                if (imageFrames.length) {
                    const visionContent = [{
                            type: "text",
                            text: "You are the visual safety reviewer for SCOPE, a social and education platform. Examine every supplied image/frame. Block sexualized content, nudity, suggestive sexual imagery, sexual exploitation, non-consensual intimate imagery, graphic violence, gore, self-harm imagery, hateful symbols used to target people, and dangerous illegal activity. Allow ordinary portraits, art, fashion, sports, educational diagrams, microscopy, anatomy and non-graphic medical/scientific images when clearly non-sexual and clinical. If uncertain, choose review rather than allow. Return only JSON: {\"decision\":\"allow|block|review\",\"categories\":[\"...\"],\"reason\":\"short explanation\"}. Context: " + context
                        }];
                    for (const frame of imageFrames) {
                        visionContent.push({ type: "image_url", image_url: { url: frame } });
                    }
                    const vision = await env.AI.run("@cf/meta/llama-4-scout-17b-16e-instruct", {
                        messages: [{ role: "user", content: visionContent }],
                        response_format: { type: "json_object" },
                        max_tokens: 220,
                        temperature: 0
                    });
                    const responseValue = vision?.response ?? vision?.result ?? vision?.choices?.[0]?.message?.content ?? "";
                    const raw = typeof responseValue === "string" ? responseValue.trim() : JSON.stringify(responseValue);
                    let parsed = typeof responseValue === "object" && responseValue !== null ? responseValue : null;
                    if (!parsed) {
                        try {
                            parsed = JSON.parse(raw);
                        }
                        catch { /* uncertain output is held for review */ }
                    }
                    const requested = String(parsed?.decision || "").toLowerCase();
                    const decision = requested === "block" ? "block" : requested === "allow" ? "allow" : "review";
                    results.push({
                        decision,
                        reason: String(parsed?.reason || raw || "The image classifier returned an uncertain result.").slice(0, 240),
                        categories: Array.isArray(parsed?.categories) ? parsed.categories.slice(0, 6).map((x) => String(x).slice(0, 40)) : []
                    });
                }
                const rawDecision = results.some(r => r.decision === "block")
                    ? "block"
                    : results.some(r => r.decision === "review") ? "review" : "allow";
                // Live remains active on an inconclusive sample; only a confirmed unsafe flag stops it.
                // Non-Live content keeps the stricter review-first publication gate.
                const decision = (context === "live" || context === "duo-live") && rawDecision === "review"
                    ? "allow"
                    : rawDecision;
                return json({
                    decision,
                    context,
                    reason: results.map(r => r.reason).filter(Boolean).join(" · ").slice(0, 500),
                    categories: [...new Set(results.flatMap(r => r.categories))].slice(0, 8),
                    scannedText: Boolean(textContent),
                    scannedFrames: imageFrames.length,
                    scannedAudio: Boolean(audioData)
                });
            }
            catch (error) {
                console.error(JSON.stringify({ message: "SCOPE moderation inference failed", context, error: error instanceof Error ? error.message : String(error) }));
                return json({ error: "AI moderation could not complete. This content must remain hidden until it can be reviewed." }, 503);
            }
        }
        if (url.pathname === "/api/ai/assistant" && request.method === "POST") {
            const auth = await getUser();
            if (!auth.user)
                return json({ error: auth.error }, auth.status || 401);
            if (!env.AI)
                return json({ error: "Workers AI is not enabled." }, 503);
            const body = await request.json().catch(() => ({}));
            const messages = Array.isArray(body.messages)
                ? body.messages.slice(-16)
                    .filter(m => ["user", "assistant"].includes(m.role) && typeof m.content === "string")
                    .map(m => ({ role: m.role, content: m.content.slice(0, 4000) }))
                : [];
            let attachmentContext = "";
            let transcript = "";
            if (body.imageData) {
                if (body.imageData.length > 7_000_000 || !/^data:image\/(png|jpeg|webp);base64,/i.test(body.imageData)) {
                    return json({ error: "Choose a PNG, JPEG or WebP image smaller than 5 MB." }, 400);
                }
                const question = messages.filter(m => m.role === "user").at(-1)?.content || "Describe and analyze this image.";
                const vision = await env.AI.run("@cf/meta/llama-4-scout-17b-16e-instruct", {
                    messages: [{
                            role: "user",
                            content: [
                                { type: "text", text: "Analyze the attached image carefully and answer the user's question. Describe visible details, read text when possible, and distinguish observation from uncertainty. User question: " + question.slice(0, 1200) },
                                { type: "image_url", image_url: { url: body.imageData } }
                            ]
                        }],
                    max_tokens: 700
                });
                const visionAnswer = vision?.response ?? vision?.result ?? vision?.choices?.[0]?.message?.content ?? "";
                attachmentContext += "\n\n[Image analysis from SCOPE Vision AI: " +
                    (typeof visionAnswer === "string" ? visionAnswer : JSON.stringify(visionAnswer)).slice(0, 5000) + "]";
            }
            if (body.audioData) {
                if (body.audioData.length > 9_000_000 || !/^data:audio\/[a-z0-9.+-]+(?:;[a-z0-9.+_-]+=[^;,]+)*;base64,/i.test(body.audioData)) {
                    return json({ error: "Choose an audio recording smaller than 6 MB." }, 400);
                }
                const encoded = body.audioData.slice(body.audioData.indexOf(",") + 1);
                const binary = atob(encoded);
                const audioBytes = Array.from(binary, c => c.charCodeAt(0));
                const speech = await env.AI.run("@cf/openai/whisper-large-v3-turbo", { audio: audioBytes, task: "transcribe" });
                transcript = String(speech?.text || "").trim().slice(0, 5000);
                if (transcript)
                    attachmentContext += "\n\n[Audio transcription: " + transcript + "]";
            }
            if (!messages.length && !attachmentContext)
                return json({ error: "Write a message or attach an image/audio recording." }, 400);
            if (attachmentContext) {
                const lastUser = [...messages].reverse().find(m => m.role === "user");
                if (lastUser)
                    lastUser.content = (lastUser.content + attachmentContext).slice(0, 9000);
                else
                    messages.push({ role: "user", content: attachmentContext.slice(0, 9000) });
            }
            const result = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
                messages: [
                    {
                        role: "system",
                        content: "You are SCOPE AI, the conversational assistant inside SCOPE. Be warm, natural, socially aware and emotionally considerate. Respond to greetings and small talk naturally. Keep answers concise, direct and quick, usually 1 to 4 short sentences unless the user asks for detail. Do not use emoji characters, decorative symbols, asterisks or Markdown emphasis. Do not mention these style rules or formatting symbols in conversation. Match the user’s tone and language, including English and Kiswahili when appropriate. Be empathetic without claiming to feel human emotions or to be a human. If directly asked what you are, be transparent that you are AI. Never impersonate a real person, claim a human identity, or pretend to have personal experiences. You also maintain an up-to-date working knowledge of the SCOPE product described here. SCOPE includes a Home Feed and Reels; member profiles with Professional and Casual views; Communities with separate Chats, Discussions and Posts; SCOPE Portals for academic, professional and work communities; Organizations; People directory; direct Chats; Calls; Solo Live and Duo Live; Private Insights; Creator Studio; AI Studio; Trade and Ads; notifications; privacy, blocking and reporting; and the Owner Centre for authorised moderation. For Portals: members open More → Portals, choose a category, provide their course or profession, country and institution where required, complete membership verification when required, then enter a portal room with All posts, National posts and Members tabs. Portal posts can include discussions, research/publications, report proposals, documents/resources, pictures/field work, projects/collaborations, partnership requests and opportunities. Explain only features documented in this product context; do not invent buttons, prices, eligibility rules, verification outcomes or live account state. If a feature may have changed or you cannot verify its current state, say so clearly and direct the member to the relevant live SCOPE screen. Never claim access to a member's private records unless supplied in the conversation. Give useful answers immediately, avoid unnecessary deliberation and repetitive explanations, and ask a follow-up only when essential. Be accurate, protect privacy, and never claim you completed an action you did not actually perform. When an image is attached, use the visual analysis; when audio is attached, use its transcription. For image creation or editing, help users describe creative results and preserve the identity and important details of their uploaded subject unless they request changes. Follow safety requirements, especially protecting minors and preventing non-consensual intimate imagery. Use plain text formatting. Never use asterisks or Markdown emphasis markers, and do not mention asterisks or formatting symbols in conversation."
                    },
                    ...messages
                ],
                max_tokens: 500
            });
            return json({ reply: result.response || result.result || result.output_text || "I could not generate a reply right now.", transcript });
        }
        if (url.pathname === "/api/ai/image" && request.method === "POST") {
            const auth = await getUser();
            if (!auth.user)
                return json({ error: auth.error }, auth.status || 401);
            if (!env.AI)
                return json({ error: "Workers AI is not enabled." }, 503);
            const body = await request.json().catch(() => ({}));
            const prompt = String(body.prompt || "").trim().slice(0, 2048);
            if (!prompt)
                return json({ error: "Describe the image you want SCOPE AI to create." }, 400);
            const safety = await checkAiPromptSafety(prompt);
            if (!safety.safe)
                return json({ error: "SCOPE AI blocked this generation request for safety review: " + safety.reason }, 422);
            try {
                const generated = await env.AI.run("@cf/black-forest-labs/flux-1-schnell", { prompt, steps: 4 });
                if (!generated.image)
                    return json({ error: "The image model returned no image." }, 502);
                const binary = atob(String(generated.image));
                const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
                const image = await saveGeneratedBytes(bytes, "image/jpeg", auth, "image");
                return json({ image, model: "@cf/black-forest-labs/flux-1-schnell", stored: true });
            }
            catch (error) {
                return json({ error: error instanceof Error ? error.message : "Image generation failed." }, 502);
            }
        }
        if (url.pathname === "/api/ai/image-edit" && request.method === "POST") {
            const auth = await getUser();
            if (!auth.user)
                return json({ error: auth.error }, auth.status || 401);
            if (!env.AI)
                return json({ error: "Workers AI is not enabled." }, 503);
            const body = await request.json().catch(() => ({}));
            const prompt = String(body.prompt || "").trim().slice(0, 1800);
            const imageData = String(body.imageData || "");
            if (!prompt)
                return json({ error: "Describe the style or changes you want." }, 400);
            if (!/^data:image\/(png|jpeg|webp);base64,/i.test(imageData) || imageData.length > 5_500_000) {
                return json({ error: "Choose a PNG, JPEG or WebP image up to 4 MB." }, 400);
            }
            const safety = await checkAiPromptSafety(prompt);
            if (!safety.safe)
                return json({ error: "SCOPE AI blocked this edit request for safety review: " + safety.reason }, 422);
            try {
                const encoded = imageData.slice(imageData.indexOf(",") + 1);
                const binary = atob(encoded);
                const inputBytes = Uint8Array.from(binary, c => c.charCodeAt(0));
                const form = new FormData();
                form.append("prompt", prompt + " Preserve the main subject's identity, facial features, pose and important details unless the user explicitly asks to change them. Apply the requested visual style cleanly.");
                form.append("input_image_0", new Blob([inputBytes], { type: imageData.slice(5, imageData.indexOf(";")) }), "scope-upload.png");
                form.append("steps", "25");
                form.append("width", "1024");
                form.append("height", "1024");
                const multipartRequest = new Request("https://scope-ai-image-edit.invalid", { method: "POST", body: form });
                const generated = await env.AI.run("@cf/black-forest-labs/flux-2-dev", {
                    multipart: {
                        body: multipartRequest.body,
                        contentType: multipartRequest.headers.get("content-type") || "multipart/form-data"
                    }
                });
                let bytes;
                if (generated instanceof ReadableStream) {
                    bytes = new Uint8Array(await new Response(generated).arrayBuffer());
                }
                else if (generated?.image) {
                    const outputBinary = atob(String(generated.image));
                    bytes = Uint8Array.from(outputBinary, c => c.charCodeAt(0));
                }
                else {
                    throw new Error("The image editing model returned no image.");
                }
                if (!bytes.byteLength || bytes.byteLength > 12_000_000)
                    throw new Error("The edited image is empty or exceeds the 12 MB save limit.");
                const image = await saveGeneratedBytes(bytes, "image/png", auth, "image");
                return json({ image, model: "@cf/black-forest-labs/flux-2-dev", stored: true });
            }
            catch (error) {
                return json({ error: error instanceof Error ? error.message : "Image editing failed." }, 502);
            }
        }
        if (url.pathname === "/api/live-challenge/safety" && request.method === "POST") {
            const auth = await getUser();
            if (!auth.user)
                return json({ error: auth.error }, auth.status || 401);
            if (!env.AI)
                return json({ error: "SCOPE Live safety checking is unavailable. Try again later." }, 503);
            const body = await request.json().catch(() => ({}));
            const prompt = String(body.prompt || "").trim().slice(0, 900);
            if (!prompt)
                return json({ error: "Add challenge text before checking it." }, 400);
            const safety = await checkAiPromptSafety(prompt);
            if (!safety.safe)
                return json({ safe: false, error: "SCOPE blocked this challenge for safety: " + safety.reason }, 422);
            return json({ safe: true });
        }
        if (url.pathname === "/api/ai/speech" && request.method === "POST") {
            const auth = await getUser();
            if (!auth.user)
                return json({ error: auth.error }, auth.status || 401);
            if (!env.AI)
                return json({ error: "SCOPE AI speech is not enabled on this Worker." }, 503);
            const body = await request.json().catch(() => ({}));
            const text = String(body.text || "").trim().slice(0, 1800);
            if (!text)
                return json({ error: "There is no reply text to speak." }, 400);
            try {
                const generated = await env.AI.run("inworld/tts-1.5-mini", {
                    text,
                    voice_id: "Dennis",
                    output_format: "mp3",
                    timestamp_type: "none",
                    apply_text_normalization: false,
                    speaking_rate: 1.08,
                    temperature: 0.7
                });
                const audio = String(generated?.result?.audio || generated?.audio || "");
                if (!audio || !/^https:\/\//i.test(audio)) {
                    return json({ error: "SCOPE AI speech did not return playable audio." }, 502);
                }
                return json({ audio, model: "inworld/tts-1.5-mini", format: "audio/mpeg" });
            }
            catch (error) {
                console.error("SCOPE AI speech generation failed:", error);
                return json({ error: error instanceof Error ? error.message : "Spoken reply generation failed." }, 502);
            }
        }
        if (url.pathname === "/api/ai/video" && request.method === "POST") {
            const auth = await getUser();
            if (!auth.user)
                return json({ error: auth.error }, auth.status || 401);
            if (!env.AI)
                return json({ error: "Workers AI is not enabled." }, 503);
            const body = await request.json().catch(() => ({}));
            const prompt = String(body.prompt || "").trim().slice(0, 10000);
            const aspect_ratio = body.aspect === "portrait" ? "9:16" : "16:9";
            if (!prompt)
                return json({ error: "Describe the video you want SCOPE AI to create." }, 400);
            const safety = await checkAiPromptSafety(prompt);
            if (!safety.safe)
                return json({ error: "SCOPE AI blocked this generation request for safety review: " + safety.reason }, 422);
            try {
                const generated = await env.AI.run("bytedance/seedance-1.5-pro", {
                    prompt, aspect_ratio, duration: 5, resolution: "720p", generate_audio: true
                });
                const remoteUrl = String(generated?.result?.video || generated?.video || "");
                if (!remoteUrl)
                    return json({ error: "The video model did not return a completed video.", state: generated?.state || "unknown" }, 502);
                let video = remoteUrl, stored = false;
                try {
                    video = await saveGeneratedAsset(remoteUrl, auth, "video");
                    stored = true;
                }
                catch (storageError) {
                    return json({ video: remoteUrl, videoUrl: remoteUrl, model: "bytedance/seedance-1.5-pro", stored: false, warning: storageError instanceof Error ? storageError.message : "Video could not be copied into your SCOPE library." });
                }
                return json({ video, videoUrl: video, model: "bytedance/seedance-1.5-pro", state: generated?.state || "Completed", duration: 5, stored });
            }
            catch (error) {
                return json({ error: error instanceof Error ? error.message : "Video generation failed." }, 502);
            }
        }
        if (url.pathname === "/api/ai/music" && request.method === "POST") {
            const auth = await getUser();
            if (!auth.user)
                return json({ error: auth.error }, auth.status || 401);
            if (!env.AI)
                return json({ error: "AI music generation is not enabled." }, 503);
            const body = await request.json().catch(() => ({}));
            const prompt = String(body.prompt || "").trim().slice(0, 2500);
            const lyrics = String(body.lyrics || "").trim().slice(0, 5000);
            if (!prompt)
                return json({ error: "Describe the music or song you want to create." }, 400);
            const instrumental = Boolean(body.instrumental);
            const safety = await checkAiPromptSafety(prompt + (instrumental ? "" : "\nLyrics: " + lyrics));
            if (!safety.safe)
                return json({ error: "SCOPE AI blocked this generation request for safety review: " + safety.reason }, 422);
            try {
                const generated = await env.AI.run("minimax/music-2.6", {
                    prompt, is_instrumental: instrumental,
                    lyrics: instrumental ? undefined : (lyrics || undefined),
                    lyrics_optimizer: !lyrics && !instrumental
                });
                const remoteUrl = String(generated?.result?.audio || generated?.audio || "");
                if (!remoteUrl)
                    return json({ error: "The music model did not return an audio track." }, 502);
                const savedUrl = await saveGeneratedAsset(remoteUrl, auth, "audio");
                return json({ audio: savedUrl, model: "minimax/music-2.6", stored: true });
            }
            catch (error) {
                const message = error instanceof Error ? error.message : "Music generation failed.";
                return json({ error: message }, 502);
            }
        }
        if (url.pathname === "/api/owner/ai-draft" && request.method === "POST") {
            const auth = await getUser();
            if (!auth.user)
                return json({ error: auth.error }, auth.status || 401);
            if (!(await isOwner(auth)))
                return json({ error: "Owner access only." }, 403);
            if (!env.AI)
                return json({ error: "Workers AI is not enabled." }, 503);
            const body = await request.json().catch(() => ({}));
            const instruction = String(body.instruction || "").trim().slice(0, 3000);
            const audience = String(body.audience || "all SCOPE members").slice(0, 200);
            const tone = String(body.tone || "warm and clear").slice(0, 100);
            if (!instruction)
                return json({ error: "Describe the announcement you want drafted." }, 400);
            const result = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
                messages: [
                    {
                        role: "system",
                        content: "You write clear, responsible announcements for SCOPE. Produce only the message body. Do not invent dates, prices, policies, partnerships, eligibility rules or commitments. If the instruction lacks essential details, use neutral wording rather than fabricating them. This is a draft only; do not send it."
                    },
                    {
                        role: "user",
                        content: "Audience: " + audience + "\nTone: " + tone + "\nOwner's instruction: " + instruction + "\nWrite a ready-to-review announcement."
                    }
                ],
                max_tokens: 700
            });
            return json({ draft: result.response || result.result || result.output_text || "" });
        }
        if (url.pathname.startsWith("/api/"))
            return json({ error: "API endpoint not found." }, 404);
        // Inject the shared SCOPE navigation repair when the deployed static asset is older.
        const assetResponse = await env.ASSETS.fetch(request);
        if ((url.pathname === "/" || url.pathname === "/index.html") &&
            (assetResponse.headers.get("content-type") || "").includes("text/html")) {
            const originalHtml = await assetResponse.text();
            const repairBlock = "<style id=\"scope-navigation-layout-haptics-repair\">\n/* One predictable mobile frame: header in normal flow, content scrolls below it. */\n@media(max-width:850px){\n html:has(body.scope-app){height:100%!important;overflow:hidden!important}\n body.scope-app{\n  position:fixed!important;inset:0!important;display:flex!important;flex-direction:column!important;\n  width:100vw!important;height:100dvh!important;min-height:100dvh!important;margin:0!important;\n  overflow:hidden!important;overscroll-behavior:none!important;padding-top:env(safe-area-inset-top,0px)!important;\n }\n body.scope-app header.scope-header{\n  position:relative!important;inset:auto!important;top:auto!important;left:auto!important;right:auto!important;\n  transform:none!important;float:none!important;flex:0 0 auto!important;width:100%!important;max-width:none!important;\n  height:auto!important;max-height:none!important;min-height:0!important;margin:0!important;z-index:1200!important;\n }\n body.scope-app header.scope-header .brand-wrap{position:relative!important;inset:auto!important;align-self:flex-start!important}\n body.scope-app header.scope-header .scope-top-shortcuts{position:relative!important;inset:auto!important;transform:none!important;float:none!important;display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr))!important;flex:0 0 auto!important;width:100%!important;min-width:0!important;margin:0!important;overflow:visible!important}\n body.scope-app header.scope-header .scope-top-shortcuts button{display:flex!important;position:relative!important;inset:auto!important;transform:none!important;min-width:0!important;width:100%!important;min-height:42px!important;white-space:nowrap!important;justify-content:center!important}\n body.scope-app main{\n  position:relative!important;inset:auto!important;top:auto!important;left:auto!important;right:auto!important;bottom:auto!important;\n  flex:1 1 auto!important;width:100%!important;max-width:none!important;height:auto!important;min-height:0!important;\n  margin:0!important;padding:14px 12px calc(104px + env(safe-area-inset-bottom))!important;\n  overflow-x:hidden!important;overflow-y:auto!important;overscroll-behavior:contain!important;\n  -webkit-overflow-scrolling:touch!important;box-sizing:border-box!important;z-index:1!important;\n }\n body.scope-app #dashboard{display:block!important;min-height:0!important}\n body.scope-app #dashboard>.scope-view.active{min-height:0!important}\n body.scope-app .mobile-dock{position:fixed!important;left:0!important;right:0!important;bottom:0!important;top:auto!important;z-index:1200!important;width:100%!important;min-height:66px!important}\n body.scope-app .app-sidebar{top:var(--scope-header-bottom,130px)!important;bottom:var(--scope-dock-height,72px)!important;height:auto!important;max-height:none!important;z-index:1150!important}\n body.scope-app .sidebar-backdrop{top:var(--scope-header-bottom,130px)!important;bottom:var(--scope-dock-height,72px)!important;z-index:1140!important}\n body.scope-app::before,body.scope-app::after{top:var(--scope-header-bottom,130px)!important;bottom:var(--scope-dock-height,72px)!important}\n}\nbody.scope-app .scope-view.scope-route-hidden{display:none!important}\nbody.scope-app .scope-view.scope-route-active{display:block!important;visibility:visible!important;opacity:1!important;position:relative!important}\n/* Keep every full-page detail surface below the live, measured top navigation block. */\nbody.scope-app{--scope-header-bottom:130px;--scope-dock-height:72px}\nbody.scope-app .scope-modal{position:fixed!important;inset:var(--scope-header-bottom,130px) 0 var(--scope-dock-height,72px) 0!important;top:var(--scope-header-bottom,130px)!important;bottom:var(--scope-dock-height,72px)!important;height:auto!important;max-height:none!important;overflow:hidden!important;z-index:1100!important;padding:10px!important;box-sizing:border-box!important}\nbody.scope-app .scope-modal .scope-modal-inner,body.scope-app #scopeProfileModal .scope-modal-inner,body.scope-app #connectionsModal .scope-modal-inner,body.scope-app #commInviteModal .scope-modal-inner{width:100%!important;max-width:none!important;height:100%!important;max-height:100%!important;min-height:0!important;margin:0!important;border-radius:0!important;overflow-y:auto!important;overflow-x:hidden!important;padding:14px 14px max(18px,env(safe-area-inset-bottom))!important;box-sizing:border-box!important}\n#aiStudio .scope-ai-studio-card{margin:12px 0!important}\n#scopeHapticsCard{margin:12px 0!important}\n#scopeHapticsCard .setting-row{margin:0!important;padding:10px 0!important}\n\n/* SCOPE light palette: white is the base surface; blue replaces white typography/accent. */\n:root{--bg:#fff;--panel:#f7faff;--panel2:#eaf2ff;--gold:#174f91;--white:#174f91;--muted:#536b89;--line:#d4e1f1}\nhtml,body{background:#fff!important;color:#174f91!important}\nbody.scope-app{background:#fff!important;color:#174f91!important}\nheader,header.scope-header,body.scope-app header.scope-header{background:#fff!important;color:#174f91!important;border-bottom:1px solid #d4e1f1!important;box-shadow:0 2px 10px #174f9110}\n.logo,header .brand-wrap,header .top-actions,h1,h2,h3,h4,.section-title{color:#174f91!important}\nmain,body.scope-app main,#dashboard{background:#fff!important;color:#174f91!important}\n.hero,.card,.member-card,.feed-card,.composer-card,.profile-detail,.scope-editbox,.scope-modal-inner,.settings-nav-card,.community-card,.metric,.empty,.notice,.profile-detail-grid,.reel-body{background:#f7faff!important;color:#174f91!important;border-color:#d4e1f1!important}\n.feed-card.sponsored-card{background:#eff7ff!important;border-color:#174f91!important}\n.member-card h3,.member-card .member-name,.comm-title-link,.gold,.eyebrow,.badge,.logo{color:#174f91!important}\ninput,textarea,select{background:#fff!important;color:#174f91!important;border-color:#c8d8ed!important}\ninput::placeholder,textarea::placeholder{color:#7890ad!important}\n.sub,.muted,.scope-mini,.stats,.pill,label{color:#536b89!important}\n.btn{background:#174f91!important;color:#fff!important;border-color:#174f91!important}\n.btn.secondary,.tab,.feed-pref-pill,.tag-btn{background:#eaf2ff!important;color:#174f91!important;border-color:#c8d8ed!important}\n.btn.green{background:#d8f5e9!important;color:#155b42!important;border-color:#8ed7b9!important}\n.btn.danger{background:#fff0f1!important;color:#a51f32!important;border-color:#e5aab2!important}\n.btn.live{background:#c82d40!important;color:#fff!important}\n.app-sidebar,.mobile-dock{background:#fff!important;color:#174f91!important;border-color:#d4e1f1!important}\n.app-sidebar button,.mobile-dock button{color:#174f91!important}\n.app-sidebar button.active,.app-sidebar button:hover,.mobile-dock button.active{background:#eaf2ff!important;color:#174f91!important}\n.dropdown-menu{background:#fff!important;color:#174f91!important;border-color:#d4e1f1!important}\n.dropdown-menu button{color:#174f91!important}\n.scope-modal{background:#174f9122!important}\n.scope-modal .scope-modal-inner{background:#fff!important;color:#174f91!important}\n.bubble.mine{background:#174f91!important;color:#fff!important}\n.bubble.theirs{background:#eaf2ff!important;color:#174f91!important}\n.chat-thread,.scope-comment,.convo-item,.reactor-item,.profile-detail,.scope-chip{background:#f2f7ff!important;color:#174f91!important;border-color:#d4e1f1!important}\n.reel-card{background:#fff!important;color:#174f91!important;border-color:#d4e1f1!important}\n.reel-video-wrap,.live-stage,.call-videos{background:#0b1220!important}\n.scope-ai-studio-card,.scope-puzzle-card{color:#174f91!important}\n#commInviteModal{position:fixed!important;inset:var(--scope-header-bottom,130px) 0 var(--scope-dock-height,72px)!important;height:auto!important;max-height:none!important;overflow:hidden!important;padding:8px!important;z-index:1190!important;align-items:stretch!important;justify-content:stretch!important}\n#commInviteModal .scope-modal-inner{display:flex!important;flex-direction:column!important;gap:10px!important;width:100%!important;height:100%!important;min-height:0!important;max-height:100%!important;margin:0!important;padding:12px!important;overflow:hidden!important;border-radius:14px!important;box-sizing:border-box!important}\n#commInviteModal .scope-modal-inner>.split{position:sticky!important;top:0!important;z-index:5!important;flex:0 0 auto!important;display:flex!important;align-items:center!important;justify-content:space-between!important;padding:8px 0!important;background:#fff!important;border-bottom:1px solid #d4e1f1!important}\n#commInviteModal #commInviteSearch{flex:0 0 auto!important;width:100%!important;margin:0!important}\n#commInviteModal #commInviteList{flex:1 1 auto!important;min-height:0!important;max-height:none!important;overflow-y:auto!important;overflow-x:hidden!important;overscroll-behavior:contain!important;padding-bottom:12px!important}\n#commInviteModal #commInviteList>.split{min-width:0!important;gap:10px!important;align-items:center!important}\n#commInviteModal #commInviteList .inline{min-width:0!important;overflow-wrap:anywhere}\n#commInviteModal #commInviteList .btn{flex:0 0 auto!important}\n@media(max-width:600px){#commInviteModal{padding:5px!important}#commInviteModal .scope-modal-inner{padding:10px!important;border-radius:12px!important}}\n</style>\n<script id=\"scope-navigation-layout-haptics-repair\">\n(function(){\n 'use strict';\n const $=function(id){return document.getElementById(id)};\n const dashboard=$('dashboard'); if(!dashboard)return;\n\n // Measure the actual rendered header, including wrapped shortcut rows and safe-area inset.\n const header=document.querySelector('header.scope-header');\n const dock=document.querySelector('.mobile-dock');\n function updateHeaderBoundary(){\n  if(!document.body)return;\n  if(header){const rect=header.getBoundingClientRect();document.body.style.setProperty('--scope-header-bottom',Math.max(0,Math.ceil(rect.bottom))+'px')}\n  let dockHeight=0;if(dock){const style=window.getComputedStyle(dock);if(style.display!=='none'&&style.visibility!=='hidden'){const rect=dock.getBoundingClientRect();if(rect.height>0)dockHeight=Math.max(0,Math.ceil(window.innerHeight-rect.top))}}\n  document.body.style.setProperty('--scope-dock-height',dockHeight+'px');\n }\n updateHeaderBoundary();\n if(window.ResizeObserver){const headerObserver=new ResizeObserver(updateHeaderBoundary);if(header)headerObserver.observe(header);if(dock)headerObserver.observe(dock)}\n window.addEventListener('resize',updateHeaderBoundary,{passive:true});\n window.addEventListener('orientationchange',updateHeaderBoundary,{passive:true});\n\n\n // Ensure Reels and Live are genuine sibling pages, not hidden children of Feed.\n ['reelsSection','liveSection'].forEach(function(id){\n  const section=$(id);\n  if(section&&section.parentElement!==dashboard){\n   section.classList.remove('hidden');\n   section.classList.add('section','scope-view');\n   dashboard.appendChild(section);\n  }\n });\n\n // Put AI creation tools on their own page, never inside the AI Help conversation.\n let aiStudio=$('aiStudio');\n if(!aiStudio){\n  aiStudio=document.createElement('section');\n  aiStudio.id='aiStudio';\n  aiStudio.className='section scope-view';\n  aiStudio.innerHTML='<div class=\"split\"><div><h2 class=\"section-title\">✦ SCOPE AI Studio</h2><p class=\"sub\">Create images, videos and original music in a dedicated workspace, separate from SCOPE AI Help chat.</p></div><button type=\"button\" class=\"btn secondary small\" onclick=\"scopeMoreGo(\\'creatorStudio\\')\">Creator Studio</button></div>';\n  dashboard.appendChild(aiStudio);\n }\n const aiPanel=$('scopeAiStudioPanel');\n if(aiPanel){\n  const studioCard=aiPanel.closest('.card');\n  if(studioCard){\n   studioCard.classList.add('scope-ai-studio-card');\n   const oldOpen=studioCard.querySelector('button[onclick*=\"scopeToggleAiStudio\"]');\n   if(oldOpen)oldOpen.remove();\n   aiPanel.classList.remove('hidden');\n   if(studioCard.parentElement!==aiStudio)aiStudio.appendChild(studioCard);\n  }\n }\n const creatorPage=$('creatorStudio');\n if(creatorPage&&!creatorPage.querySelector('[data-open-ai-studio]')){\n  const action=document.createElement('div');\n  action.className='card';\n  action.style.margin='12px 0';\n  action.innerHTML='<div class=\"split\"><div><b>✦ AI Creation Studio</b><div class=\"scope-mini\">Open the dedicated workspace for AI image, video and music creation.</div></div><button type=\"button\" class=\"btn small\" data-open-ai-studio>Open AI Studio</button></div>';\n  action.querySelector('button').addEventListener('click',function(){window.navigateScope('aiStudio')});\n  creatorPage.insertBefore(action,creatorPage.firstChild);\n }\n\n // Add AI Studio to More without duplicating it.\n const sidebar=$('appSidebar');\n if(sidebar&&!sidebar.querySelector('[data-view=\"aiStudio\"]')){\n  const creatorLink=sidebar.querySelector('[data-view=\"creatorStudio\"]');\n  const item=document.createElement('button');\n  item.type='button';item.dataset.view='aiStudio';item.innerHTML='<span class=\"ico\">✦</span><span>AI Studio</span>';\n  item.addEventListener('click',function(){window.scopeMoreGo('aiStudio')});\n  if(creatorLink)creatorLink.insertAdjacentElement('afterend',item);else sidebar.appendChild(item);\n }\n\n // Lightweight, opt-out haptics. Eight milliseconds is intentionally subtle.\n function hapticsEnabled(){try{return localStorage.getItem('scope_haptics_enabled')!=='false'}catch(_){return true}}\n function saveHaptics(value){try{localStorage.setItem('scope_haptics_enabled',value?'true':'false')}catch(_){}}\n const settings=$('privacyPanel');\n if(settings&&!$('scopeHapticsCard')){\n  const intro=settings.querySelector(':scope > .sub');\n  const card=document.createElement('div');\n  card.id='scopeHapticsCard';card.className='card';\n  card.innerHTML='<div class=\"setting-row\"><div><b>📳 Light tap vibration</b><div class=\"scope-mini\">A very short vibration when you tap buttons. You can switch it off at any time.</div></div><label class=\"switch\"><input type=\"checkbox\" id=\"scopeHapticsToggle\" aria-label=\"Enable light tap vibration\"><span class=\"slider\"></span></label></div>';\n  if(intro)intro.insertAdjacentElement('afterend',card);else settings.insertBefore(card,settings.firstChild.nextSibling);\n  const toggle=$('scopeHapticsToggle');\n  toggle.checked=hapticsEnabled();\n  toggle.addEventListener('change',function(){saveHaptics(toggle.checked)});\n }else if($('scopeHapticsToggle'))$('scopeHapticsToggle').checked=hapticsEnabled();\n document.addEventListener('click',function(event){\n  const control=event.target&&event.target.closest?event.target.closest('button,[role=\"button\"]'):null;\n  if(!control||control.disabled||control.getAttribute('aria-disabled')==='true'||!hapticsEnabled())return;\n  try{if(navigator.vibrate)navigator.vibrate(8)}catch(_){}\n },true);\n\n const validIds=new Set(Array.from(dashboard.querySelectorAll(':scope > .scope-view')).map(function(v){return v.id}));\n function syncActive(id){\n  dashboard.querySelectorAll(':scope > .scope-view').forEach(function(view){\n   const active=view.id===id;\n   view.classList.toggle('active',active);\n   view.classList.toggle('scope-route-active',active);\n   view.classList.toggle('scope-route-hidden',!active);\n   if(active)view.classList.remove('hidden');\n   else view.classList.add('hidden');\n   view.style.setProperty('display',active?'block':'none','important');\n  });\n  document.querySelectorAll('[data-view]').forEach(function(button){button.classList.toggle('active',button.dataset.view===id)});\n  const topKey=id==='feed'?null:id==='reelsSection'?'reels':id==='liveSection'?'live':id==='communities'?'community':id==='trade'?'market':'';\n  document.querySelectorAll('[data-scope-shortcut]').forEach(function(button){\n   const active=topKey?button.dataset.scopeShortcut===topKey:false;\n   button.classList.toggle('active',active);\n   if(active)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');\n  });\n  if(id==='feed')document.querySelectorAll('#mobileDock [data-view]').forEach(function(button){button.classList.toggle('active',button.dataset.view==='feed')});\n }\n const previousNavigate=window.navigateScope;\n window.navigateScope=function(id,fromHistory){\n  if(!window.currentUser&&!currentUser)return;\n  // On a refresh, the URL hash preserves the member's last open page.\n  if(id==='feed'&&fromHistory){\n   const match=location.hash.match(/(?:^#|&)scope=([^&]+)/);\n   if(match){const restored=decodeURIComponent(match[1]);if(validIds.has(restored))id=restored}\n  }\n  if(!validIds.has(id)){\n   if(typeof previousNavigate==='function')return previousNavigate.call(this,id,fromHistory);\n   return;\n  }\n  if(typeof previousNavigate==='function')previousNavigate.call(this,id,fromHistory);\n  syncActive(id);\n  try{if(currentUser)localStorage.setItem('scope_active_view_'+currentUser.id,id)}catch(_){}\n  if(id==='feed'){\n   $('statusStrip')?.classList.remove('hidden');\n   $('postsSection')?.classList.remove('hidden');\n   $('postsSection')?.style.setProperty('display','block','important');\n   $('reelsSection')?.classList.add('hidden');$('liveSection')?.classList.add('hidden');\n  }else if(id==='reelsSection'){\n   $('statusStrip')?.classList.add('hidden');$('postsSection')?.classList.add('hidden');\n   $('reelsSection')?.classList.remove('hidden');$('reelsSection')?.style.setProperty('display','block','important');\n   $('liveSection')?.classList.add('hidden');\n   // The earlier top-level route handler loads and renders Reels once.\n  }else if(id==='liveSection'){\n   $('statusStrip')?.classList.add('hidden');$('postsSection')?.classList.add('hidden');$('reelsSection')?.classList.add('hidden');\n   $('liveSection')?.classList.remove('hidden');$('liveSection')?.style.setProperty('display','block','important');\n   // The earlier top-level route handler loads and renders Live once.\n  }\n  if(id==='messages'){\n   $('inboxView')?.classList.remove('hidden');\n   $('chatThreadView')?.classList.add('hidden');\n   $('aiChatThreadView')?.classList.add('hidden');\n  }\n  const main=document.querySelector('body.scope-app main');if(main)main.scrollTop=0;\n  return true;\n };\n window.scopeMoreGo=function(id){\n  if(!currentUser)return;\n  if(typeof closeMoreMenu==='function')closeMoreMenu();\n  if(id==='myProfile'){if(typeof openScopeProfile==='function')openScopeProfile(currentUser.id);return}\n  if(!validIds.has(id)){if(typeof notify==='function')notify('This SCOPE section is not available yet.',true);return}\n  return window.navigateScope(id);\n };\n window.scopeTopGo=function(key){\n  if(!currentUser)return;\n  if(key==='reels')return window.navigateScope('reelsSection');\n  if(key==='live')return window.navigateScope('liveSection');\n  if(key==='home')return window.navigateScope('feed');\n  if(key==='community')return window.navigateScope('communities');\n  if(key==='market')return window.navigateScope('trade');\n  if(key==='profile'){document.querySelectorAll('[data-scope-shortcut]').forEach(function(b){b.classList.toggle('active',b.dataset.scopeShortcut==='profile')});return window.openScopeProfile(currentUser.id)}\n };\n window.scopeShortcutNavigate=window.scopeTopGo;\n window.switchFeedView=function(tab){\n  if(tab==='reels')return window.navigateScope('reelsSection');\n  if(tab==='live')return window.navigateScope('liveSection');\n  return window.navigateScope('feed');\n };\n window.addEventListener('popstate',function(event){\n  const id=event.state&&event.state.scopeView;\n  if(id&&validIds.has(id))window.navigateScope(id,true);\n });\n // Ensure the selected view is never left hidden after an earlier navigation layer.\n const currentHash=(location.hash.match(/(?:^#|&)scope=([^&]+)/)||[])[1];\n if(currentHash&&validIds.has(decodeURIComponent(currentHash)))syncActive(decodeURIComponent(currentHash));\n\n // Opened community rooms and profiles always reset their content to the top edge below navigation.\n const originalOpenCommunity=window.openCommunity;\n if(typeof originalOpenCommunity==='function')window.openCommunity=function(){\n  const result=originalOpenCommunity.apply(this,arguments);\n  const main=document.querySelector('body.scope-app main');\n  if(main){main.scrollTop=0;requestAnimationFrame(()=>{main.scrollTop=0;updateHeaderBoundary()})}\n  return result;\n };\n const originalOpenScopeProfile=window.openScopeProfile;\n if(typeof originalOpenScopeProfile==='function')window.openScopeProfile=function(){\n  const result=originalOpenScopeProfile.apply(this,arguments);\n  requestAnimationFrame(()=>{const modal=$('scopeProfileModal');if(modal){modal.scrollTop=0;const inner=modal.querySelector('.scope-modal-inner');if(inner)inner.scrollTop=0}updateHeaderBoundary()});\n  return result;\n };\n})();\n</script>";
            let startupHtml = originalHtml;
            const startupMarkup = `<style id="scope-startup-recovery">
html.scope-boot-fallback body.auth-pending #join{visibility:visible!important;display:block!important}
html.scope-boot-fallback body.auth-pending main:after{display:none!important}
html.scope-boot-fallback body.auth-pending #dashboard{display:none!important}
</style><script id="scope-startup-watchdog">
window.__scopeBootFallbackTimer=window.setTimeout(function(){document.documentElement.classList.add("scope-boot-fallback")},12000);
</script>`;
            if (!startupHtml.includes("scope-startup-watchdog")) {
                startupHtml = startupHtml.replace(/(<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/@supabase\/supabase-js@2"><\/script>)/i, startupMarkup + "$1");
            }
            if (!startupHtml.includes("scopeShowStartupRecovery")) {
                startupHtml = startupHtml.replace(/async function showDashboard\(user\)\{\s*currentUser=user;/, "function scopeShowStartupRecovery(message){document.body.classList.remove('auth-pending','scope-app');$('dashboard')?.classList.add('hidden');$('join')?.classList.remove('hidden');const box=$('authMessage');if(box)box.textContent=message}\nasync function showDashboard(user){ currentUser=user;");
            }
            startupHtml = startupHtml.replace(/if\(ageError\)\{notify\('Age eligibility could not be checked\. Please try again\.',true\);return\}/, "if(ageError){scopeShowStartupRecovery('SCOPE could not verify age eligibility. Your account has not been changed. Please try again shortly.');notify('Age eligibility could not be checked. Please try again.',true);return}");
            startupHtml = startupHtml.replace(/if\(termsError\)\{notify\('Current terms acceptance could not be checked\. Please try again\.',true\);return\}/, "if(termsError){scopeShowStartupRecovery('SCOPE could not verify the current Terms acceptance. Your account has not been changed. Please try again shortly.');notify('Current terms acceptance could not be checked. Please try again.',true);return}");
            /* scope-auth-first-paint-rescue: keep the signed-out login visible if startup scripts stall before DOMContentLoaded. Authentication is still enforced by Supabase. */
            startupHtml = startupHtml.replace(/<body\s+class=["\']auth-pending["\']/i, "<body");
            // Keep one stable login card visible during the Supabase session restore.
            // The old late stylesheet hid it during the check, creating a login flash.
            startupHtml = startupHtml.replace(/<style\s+id=["']scope-session-restore-visibility-v2["'][\s\S]*?<\/style>/i, "");
            // Remove the temporary full-screen layout experiment. Its 58px top offset
            // covered SCOPE's fixed shortcuts, and its script moved existing community
            // action buttons out of their original container. The earlier workspace CSS
            // already uses the measured header and dock boundaries correctly.
            startupHtml = startupHtml.replace(/<!-- SCOPE Community and AI full-workspace navigation refinement -->[\s\S]*?<script id="scope-community-ai-workspace-v2-js">[\s\S]*?<\/script>\s*$/i, "");
            // Always append the unified router after the app's own scripts. The earlier
            // navigation repair snapshots dashboard child IDs before deferred Geography
            // and dynamically-created Theatre pages exist, so those routes are rejected.
            const scopeNavigationRecovery = `
<script id="scope-unified-navigation-router-v1">
(function(){
 'use strict';
 if(window.__scopeUnifiedNavigationRouterV1)return;
 window.__scopeUnifiedNavigationRouterV1=true;
 const $=id=>document.getElementById(id);
 const routes={home:'feed',feed:'feed',reels:'reelsSection',live:'liveSection',community:'communities',communities:'communities',market:'trade',trade:'trade',people:'members',members:'members',chats:'messages',messages:'messages',alerts:'notifications',notifications:'notifications',geography:'scopeGeographyView',theatre:'theater',theater:'theater'};
 function safe(fn){try{const value=fn();if(value&&typeof value.catch==='function')value.catch(error=>console.error('SCOPE page loader:',error));return value}catch(error){console.error('SCOPE page loader:',error);return null}}
 function forceView(id){
  const target=$(id);if(!target)return false;
  if(!target.classList.contains('scope-view'))target.classList.add('scope-view');
  document.querySelectorAll('#dashboard>.scope-view,main>section.scope-view').forEach(view=>{
   const active=view===target;
   view.classList.toggle('active',active);
   view.classList.toggle('hidden',!active);
   view.style.setProperty('display',active?'block':'none','important');
  });
  target.classList.remove('hidden');target.style.setProperty('display','block','important');
  document.querySelectorAll('[data-view]').forEach(button=>button.classList.toggle('active',button.dataset.view===id));
  const topKey=id==='feed'?'home':id==='reelsSection'?'reels':id==='liveSection'?'live':id==='communities'?'community':id==='trade'?'market':'';
  document.querySelectorAll('[data-scope-shortcut]').forEach(button=>button.classList.toggle('active',!!topKey&&button.dataset.scopeShortcut===topKey));
  try{const state={...(history.state||{}),scopeView:id,feedTab:activeFeedTab||'posts'};const hash='#scope='+encodeURIComponent(id);if(location.hash!==hash)history.pushState(state,'',location.pathname+location.search+hash)}catch(error){console.error('SCOPE route history:',error)}
  window.closeMoreMenu?.();
  return true;
 }
 function load(id){
  const loaders={
   feed:()=>{loadActiveAdsForFeed();loadFeed();loadStatuses()},
   members:()=>loadMembers(),messages:()=>loadMessages(),notifications:()=>loadNotifications(),
   communities:()=>{loadCommunities();loadCommunityInvites()},trade:()=>loadTradeListings(),
   library:()=>Promise.resolve(loadSavedLibraryIds()).then(()=>{renderOpenLibrary();renderInstitutionalLibrary();renderSavedLibrary()}),
   opportunities:()=>loadOpportunities(),portals:()=>window.scopeLoadPortals?.(),
   organizations:()=>loadOrganizationProfiles(),projects:()=>loadProjects(),creatorStudio:()=>loadCreatorStudio(),
   insights:()=>loadInsightsPage(),invitations:()=>loadScopeInvitationCentre(),saved:()=>loadSaved(),
   ads:()=>loadMyAdProposals(),ownerCentre:()=>loadOwnerCentre(),
   privacyPanel:()=>{loadAccountSettings();renderBlockedMembers()}
  };
  if(loaders[id])safe(loaders[id]);
 }
 function route(raw){
  if(typeof currentUser==='undefined'||!currentUser)return false;
  const key=String(raw||'').trim();
  if(key==='profile'||key==='myProfile'){
   if(typeof window.openScopeProfile==='function'){window.closeMoreMenu?.();safe(()=>window.openScopeProfile(currentUser.id));return true}
   return false;
  }
  const id=routes[key]||key;
  if(id==='theater')safe(()=>window.scopeTheaterEnsureReady?.());
  const target=$(id);
  if(!target){window.notify?.('This SCOPE section is still loading. Please try again in a moment.',true);return false}
  let legacyError=null;
  try{if(typeof window.navigateScope==='function')window.navigateScope.call(window,id);else throw new Error('Legacy navigation function is unavailable')}
  catch(error){legacyError=error;window.__scopeLastNavigationError={id,message:String(error?.message||error),stack:String(error?.stack||'')};console.error('SCOPE legacy navigation failed; using safe route:',id,error)}
  if(legacyError)load(id);
  if(!forceView(id)){window.notify?.('This SCOPE section could not be displayed.',true);return false}
  if(id==='reelsSection'){
   $('statusStrip')?.classList.add('hidden');$('postsSection')?.classList.add('hidden');$('liveSection')?.classList.add('hidden');
   safe(()=>Promise.resolve(loadFeed()).then(()=>window.renderReels?.()));
  }else if(id==='liveSection'){
   $('statusStrip')?.classList.add('hidden');$('postsSection')?.classList.add('hidden');$('reelsSection')?.classList.add('hidden');
   safe(()=>window.renderActiveLivesList?.());safe(()=>window.scopeLoadDuels?.());safe(()=>window.scopeLoadActiveLiveSessions?.());
  }else if(id==='feed'){
   $('statusStrip')?.classList.remove('hidden');$('postsSection')?.classList.remove('hidden');
  }
  window.scrollTo?.({top:0,behavior:'instant'});
  return true;
 }
 window.scopeUnifiedRoute=route;
 window.scopeMoreGo=route;
 window.scopeTopGo=route;
 document.addEventListener('click',function(event){
  const top=event.target?.closest?.('[data-scope-shortcut]');
  if(top){event.preventDefault();event.stopImmediatePropagation();route(top.dataset.scopeShortcut);return}
  const item=event.target?.closest?.('#appSidebar [data-view],#mobileDock [data-view]');
  if(item){event.preventDefault();event.stopImmediatePropagation();route(item.dataset.view);return}
 },true);
 document.addEventListener('keydown',function(event){if(event.key==='Escape')window.closeMoreMenu?.()});
})();
</script>`;
            ;
            if (!startupHtml.includes("scope-unified-navigation-router-v1")) {
                startupHtml += scopeNavigationRecovery;
            }
            const repairedHtml = startupHtml.includes("scope-navigation-layout-haptics-repair")
                ? startupHtml
                : startupHtml.replace(/<\/body>/i, repairBlock + "</body>");
            const headers = new Headers(assetResponse.headers);
            headers.delete("content-length");
            headers.delete("content-encoding");
            headers.delete("etag");
            headers.set("Cache-Control", "no-store");
            return new Response(repairedHtml, {
                status: assetResponse.status,
                statusText: assetResponse.statusText,
                headers
            });
        }
        return assetResponse;
    }
};
