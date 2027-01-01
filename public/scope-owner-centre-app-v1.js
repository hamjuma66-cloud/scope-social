/* SCOPE Owner Centre App Navigation + Opportunity Review v1 */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const defs=[
{id:"overview",title:"Overview",icon:"◈",desc:"Platform snapshot and quick controls.",test:n=>n.classList.contains("metric-grid")||/Founder Quick Control/i.test(n.textContent||"")},
{id:"opportunities",title:"Opportunities & Autopost",icon:"◎",desc:"Discover, review, publish and manage automation.",test:n=>n.id==="scopeAutopostCard"},
{id:"verification",title:"Verifications",icon:"✓",desc:"Review identity and portal membership requests.",test:n=>n.id==="scopeIdentityReviewPanel"||n.id==="scopePortalVerificationQueue"},
{id:"safety",title:"Reports & Safety",icon:"▣",desc:"Member reports, automated flags and moderation.",test:n=>/Safety & Moderation Reports|AI & three-report review queue/i.test(n.textContent||"")},
{id:"communications",title:"Announcements & Official Page",icon:"✉",desc:"Founder announcements, scheduling and official posts.",test:n=>/Founder Announcement|SCOPE Official Page/i.test(n.textContent||"")},
{id:"prompts",title:"One-Time App Prompts",icon:"◉",desc:"Target, schedule, pause and review member prompts.",test:n=>n.id==="scopeOneTimePromptAdmin"},
{id:"members",title:"Members & Badges",icon:"♙",desc:"Find members and manage SCOPE badges.",test:n=>/Award Member & Organization Badges/i.test(n.textContent||"")},
{id:"finance",title:"Finance Centre",icon:"▤",desc:"Ledger, income, expenses and private receiving details.",test:n=>/Owner Finance Ledger|Owner Payout & Advertiser Payment Details/i.test(n.textContent||"")},
{id:"ads",title:"Advertising & Marketplace",icon:"▧",desc:"Ad settings, campaigns, advertiser proposals and trade requests.",test:n=>/Advertising Controls & Campaign Earnings|Ads Proposals & Active Feed Ads|Pending Trade Requests/i.test(n.textContent||"")},
{id:"feedback",title:"Feedback & Support",icon:"♡",desc:"Private reviews, suggestions and member requests.",test:n=>/Private feedback inbox/i.test(n.textContent||"")},
{id:"settings",title:"Platform Settings & Branding",icon:"⚙",desc:"Feed ranking, ad frequency and official branding.",test:n=>/Feed & App Controls|Official SCOPE Logo & Branding/i.test(n.textContent||"")}
];
let built=false;
function button(parent,label,fn,cls){const b=document.createElement("button");b.type="button";b.className=cls||"scope-owner-tile";b.textContent=label;b.addEventListener("click",fn);parent.appendChild(b);return b}
function hidePages(){document.querySelectorAll(".scope-owner-category-page,.scope-owner-feature-page").forEach(x=>x.classList.add("hidden"))}
function home(){ $("scopeOwnerAppHome")?.classList.remove("hidden");$("scopeOwnerAppPages")?.classList.add("hidden");hidePages()}
function category(id){$("scopeOwnerAppHome")?.classList.add("hidden");$("scopeOwnerAppPages")?.classList.remove("hidden");hidePages();$("scopeOwnerCategory_"+id)?.classList.remove("hidden")}
function feature(id){const page=$("scopeOwnerFeature_"+id);if(!page)return;const categoryPage=page.closest(".scope-owner-category-page");document.querySelectorAll(".scope-owner-category-page").forEach(x=>x.classList.add("hidden"));document.querySelectorAll(".scope-owner-feature-page").forEach(x=>x.classList.add("hidden"));$("scopeOwnerAppPages")?.classList.remove("hidden");categoryPage?.classList.remove("hidden");page.classList.remove("hidden");window.scrollTo({top:0,behavior:"instant"})}
function styles(){
 if($("scopeOwnerAppStyles"))return;
 const s=document.createElement("style");s.id="scopeOwnerAppStyles";
 s.textContent="#ownerDashboard:not(:has(#scopeOwnerAppShell)){visibility:hidden}#scopeOwnerAppShell{visibility:visible;margin:12px 0 20px;color:var(--text,#172033)}"+
 ".scope-owner-welcome{padding:18px 16px;margin-bottom:14px;border:1px solid var(--gold,#c6a04b);border-radius:16px;background:rgba(198,160,75,.08)}"+
 ".scope-owner-eyebrow{font-size:11px;letter-spacing:1.5px;font-weight:900;color:var(--gold,#9a762d)}"+
 ".scope-owner-welcome h2{margin:7px 0 4px;font-size:24px}.scope-owner-welcome p,.scope-owner-page-desc{margin:0;color:var(--muted,#687386);font-size:13px;line-height:1.5}"+
 ".scope-owner-grid,.scope-owner-feature-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}"+
 ".scope-owner-tile,.scope-owner-category-tile,.scope-owner-feature-tile{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:6px;min-height:84px;padding:14px;border:1px solid var(--line,#e2e5e9);border-radius:14px;background:#fff;color:#182033;text-align:left;font-size:14px;font-weight:800;box-shadow:0 2px 8px rgba(0,0,0,.035)}"+
 ".scope-owner-category-tile{border-color:rgba(190,151,65,.45)}.scope-owner-category-tile small{font-size:11px;font-weight:500;color:#687386}.scope-owner-feature-tile{min-height:68px;font-size:13px}"+
 ".scope-owner-page-head{display:flex;align-items:center;gap:10px;margin:4px 0 12px;flex-wrap:wrap}.scope-owner-page-title{font-size:18px;font-weight:850;flex:1;min-width:120px}.scope-owner-page-desc{margin:0 0 14px}.scope-owner-original-feature{margin:12px 0!important}"+
 "#scopeOwnerAppShell .hidden{display:none!important}#scopeOwnerOpportunityTools{margin-top:14px;padding:14px;border:1px solid var(--gold,#c6a04b);border-radius:14px;background:#fff;color:#172033}"+
 "#scopeOwnerOpportunityTools input,#scopeOwnerOpportunityTools textarea,#scopeOwnerOpportunityTools select{width:100%;box-sizing:border-box}.scope-owner-result{padding:10px 0;border-bottom:1px solid var(--line,#e5e7eb)}.scope-owner-action-row{display:flex;gap:7px;flex-wrap:wrap;margin-top:7px}#scopeOwnerAppShell .scope-owner-review-button{background:#fff!important;color:#172033!important;border:1px solid #d9dee7!important;box-shadow:none!important}#scopeOwnerAppShell .scope-owner-review-button:active,#scopeOwnerAppShell .scope-owner-review-button:focus{background:#fff!important;color:#172033!important}"+
 "@media(max-width:360px){.scope-owner-grid,.scope-owner-feature-grid{grid-template-columns:1fr}}";
 document.head.appendChild(s)
}
function build(){
 const dash=$("ownerDashboard");if(!dash||built||$("scopeOwnerAppShell"))return;
 const shell=document.createElement("div");shell.id="scopeOwnerAppShell";
 const h=document.createElement("div");h.id="scopeOwnerAppHome";h.innerHTML='<div class="scope-owner-welcome"><div class="scope-owner-eyebrow">PRIVATE FOUNDER WORKSPACE</div><h2>Owner Centre</h2><p>Choose a section. Each feature opens on its own app page.</p></div><div id="scopeOwnerCategoryGrid" class="scope-owner-grid"></div>';
 const pages=document.createElement("div");pages.id="scopeOwnerAppPages";pages.className="hidden";shell.append(h,pages);dash.insertBefore(shell,dash.firstChild);
 const groups=new Map(defs.map(d=>[d.id,[]]));const extras=[];
 Array.from(dash.children).filter(n=>n!==shell).forEach(n=>{const d=defs.find(x=>x.test(n));if(d)groups.get(d.id).push(n);else extras.push(n)});
 if(extras.length)groups.set("additional",extras);
 const used=defs.filter(d=>(groups.get(d.id)||[]).length);if(extras.length)used.push({id:"additional",title:"Additional Founder Controls",icon:"⋯",desc:"Other existing founder controls retained."});
 used.forEach(d=>{
  const items=groups.get(d.id)||[];const tile=button($("scopeOwnerCategoryGrid"),d.icon+"  "+d.title+"  ›",()=>category(d.id));tile.classList.add("scope-owner-category-tile");
  const sm=document.createElement("small");sm.textContent=items.length+" feature page"+(items.length===1?"":"s");tile.appendChild(sm);
  const cp=document.createElement("section");cp.id="scopeOwnerCategory_"+d.id;cp.className="scope-owner-category-page hidden";
  const head=document.createElement("div");head.className="scope-owner-page-head";button(head,"‹ Owner Centre",home,"btn secondary small");
  const title=document.createElement("div");title.className="scope-owner-page-title";title.textContent=d.title;head.appendChild(title);cp.appendChild(head);
  const desc=document.createElement("p");desc.className="scope-owner-page-desc";desc.textContent=d.desc;cp.appendChild(desc);
  const fg=document.createElement("div");fg.className="scope-owner-feature-grid";const fp=document.createElement("div");fp.className="scope-owner-feature-pages";
  items.forEach((node,i)=>{
   const heading=node.querySelector("h3,h2,b");const label=(heading&&heading.textContent.trim())||"Founder feature "+(i+1);const fid=d.id+"_"+i;
   const ft=button(fg,label+"  ›",()=>feature(fid),"scope-owner-feature-tile");
   const page=document.createElement("section");page.id="scopeOwnerFeature_"+fid;page.className="scope-owner-feature-page hidden";
   const fh=document.createElement("div");fh.className="scope-owner-page-head";button(fh,"‹ "+d.title,()=>category(d.id),"btn secondary small");
   const ftit=document.createElement("div");ftit.className="scope-owner-page-title";ftit.textContent=label;fh.appendChild(ftit);page.appendChild(fh);
   node.classList.add("scope-owner-original-feature");page.appendChild(node);fp.appendChild(page);ft.dataset.featureId=fid;ft.dataset.featureLabel=label
  });
  cp.append(fg,fp);pages.appendChild(cp)
 });
 function openFeatureByLabel(catId,needle){const page=$("scopeOwnerCategory_"+catId);const tile=page&&Array.from(page.querySelectorAll("[data-feature-id]")).find(x=>(x.dataset.featureLabel||"").toLowerCase().includes(needle.toLowerCase()));if(tile){category(catId);feature(tile.dataset.featureId)}}
 const quick=Array.from(dash.querySelectorAll(".card")).find(x=>/Founder Quick Control/i.test(x.textContent||""));
 if(quick){const bs=quick.querySelectorAll("button");if(bs[0])bs[0].onclick=()=>openFeatureByLabel("members","Award Member");if(bs[1])bs[1].onclick=()=>openFeatureByLabel("ads","Pending Trade Requests");if(bs[2])bs[2].onclick=()=>openFeatureByLabel("ads","Ads Proposals");if(bs[3])bs[3].onclick=()=>openFeatureByLabel("communications","Founder Announcement")}
 built=true;home()
}
function oppStatus(t,err){const n=$("scopeOwnerOppStatus");if(n){n.textContent=t||"";n.style.color=err?"var(--red)":"var(--muted)"}}
function ensureOppTools(){
 const card=$("scopeAutopostCard");if(!card||$("scopeOwnerOpportunityTools"))return;
 const box=document.createElement("div");box.id="scopeOwnerOpportunityTools";
 box.innerHTML='<div id="scopeOwnerOpportunityReviewTools"><hr class="hr"><h4>Search, Review & Publish Opportunities</h4><p class="scope-mini">Search discovered listings, inspect and edit them, then publish approved opportunities to the public SCOPE Opportunities page. Manual entries are also supported.</p>'+
 '<div class="two-col"><div><label>Search discovered listings</label><input id="scopeOwnerOppSearch" maxlength="100" placeholder="Title, organisation or keyword"></div><div class="actions" style="align-self:end"><button type="button" class="btn secondary" id="scopeOwnerOppSearchBtn">Search</button><button type="button" class="btn secondary" id="scopeOwnerOppPendingBtn">Pending review</button></div></div><div id="scopeOwnerOppSearchResults" class="scope-mini">Load pending listings or search by keyword.</div>'+
 '<hr class="hr"><div class="split"><h4 id="scopeOwnerOppFormTitle">Add an opportunity manually</h4><button type="button" class="btn secondary small" id="scopeOwnerOppNewBtn">Clear form</button></div><input id="scopeOwnerOppId" type="hidden">'+
 '<div class="two-col"><div><label>Opportunity title *</label><input id="scopeOwnerOppTitle" maxlength="500"></div><div><label>Organisation *</label><input id="scopeOwnerOppOrg" maxlength="300"></div>'+
 '<div><label>Category *</label><select id="scopeOwnerOppCategory"><option value="">Choose category</option><option>Scholarship</option><option>Bursary</option><option>Internship</option><option>Fellowship</option><option>Grant / Funding</option><option>Job</option><option>Training</option><option>Research</option><option>Volunteering</option><option>Other</option></select></div>'+
 '<div><label>Country *</label><input id="scopeOwnerOppCountry" placeholder="Kenya, Uganda, International"></div><div><label>Location / region</label><input id="scopeOwnerOppLocation" placeholder="Nairobi, East Africa, Remote"></div>'+
 '<div><label>Application deadline</label><input id="scopeOwnerOppDeadline" type="date"></div><div><label>Official application URL *</label><input id="scopeOwnerOppUrl" type="url" placeholder="https://…"></div>'+
 '<div><label>Source URL</label><input id="scopeOwnerOppSourceUrl" type="url" placeholder="https://…"></div><div><label>Funding</label><select id="scopeOwnerOppPaid"><option value="">Not specified</option><option value="true">Paid / funded</option><option value="false">Unpaid</option></select></div></div>'+
 '<label>Description *</label><textarea id="scopeOwnerOppDescription" rows="5" maxlength="12000" placeholder="Eligibility, requirements, benefits and application steps…"></textarea>'+
 '<div class="scope-owner-action-row"><button type="button" class="btn secondary" id="scopeOwnerOppSaveBtn">Save review edits</button><button type="button" class="btn" id="scopeOwnerOppPublishBtn">Approve & Publish</button><button type="button" class="btn secondary" id="scopeOwnerOppRejectBtn">Reject listing</button></div><div id="scopeOwnerOppStatus" class="scope-mini" aria-live="polite"></div></div>'+
 '<div id="scopeOwnerSourceManager"><hr class="hr"><h4>Approved source management</h4><div class="two-col"><div><label>Source name</label><input id="scopeOwnerSourceName" maxlength="120"></div><div><label>Feed URL (HTTPS)</label><input id="scopeOwnerSourceUrl" type="url" placeholder="https://…"></div><div><label>Geographic scope</label><select id="scopeOwnerSourceScope"><option>Kenya</option><option>East Africa</option><option>Africa</option><option>International</option></select></div><div><label>Items per run</label><input id="scopeOwnerSourceMax" type="number" min="1" max="100" value="40"></div></div><label><input id="scopeOwnerSourceAuto" type="checkbox"> Allow automatic publishing of high-confidence listings</label><div class="scope-owner-action-row"><button type="button" class="btn secondary" id="scopeOwnerSourceAddBtn">Add approved source</button><button type="button" class="btn secondary" id="scopeOwnerSourceRefreshBtn">Refresh sources</button></div><div id="scopeOwnerSourceManageList" class="scope-mini">Loading sources…</div></div>';
 card.appendChild(box);
 $("scopeOwnerOppSearchBtn").onclick=()=>searchOpp(false);$("scopeOwnerOppPendingBtn").onclick=()=>searchOpp(true);$("scopeOwnerOppNewBtn").onclick=clearOpp;
 $("scopeOwnerOppSaveBtn").onclick=saveOpp;$("scopeOwnerOppPublishBtn").onclick=publishOpp;$("scopeOwnerOppRejectBtn").onclick=rejectOpp;
 $("scopeOwnerSourceAddBtn").onclick=addSource;$("scopeOwnerSourceRefreshBtn").onclick=loadSources;
 searchOpp(true);loadSources()
}
function clearOpp(){["scopeOwnerOppId","scopeOwnerOppTitle","scopeOwnerOppOrg","scopeOwnerOppCategory","scopeOwnerOppCountry","scopeOwnerOppLocation","scopeOwnerOppDeadline","scopeOwnerOppUrl","scopeOwnerOppSourceUrl","scopeOwnerOppPaid","scopeOwnerOppDescription"].forEach(id=>{if($(id))$(id).value=""});$("scopeOwnerOppFormTitle").textContent="Add an opportunity manually";oppStatus("Manual entry mode. Complete the details and publish after checking the official listing.")}
function fillOpp(x){$("scopeOwnerOppId").value=x.id||"";$("scopeOwnerOppTitle").value=x.title||"";$("scopeOwnerOppOrg").value=x.organization||"";$("scopeOwnerOppCategory").value=x.category||"";$("scopeOwnerOppCountry").value=x.country||"";$("scopeOwnerOppLocation").value=x.location||"";$("scopeOwnerOppDeadline").value=x.deadline?new Date(x.deadline).toISOString().slice(0,10):"";$("scopeOwnerOppUrl").value=x.application_url||"";$("scopeOwnerOppSourceUrl").value=x.source_url||"";$("scopeOwnerOppPaid").value=x.is_paid===true?"true":x.is_paid===false?"false":"";$("scopeOwnerOppDescription").value=x.description||"";$("scopeOwnerOppFormTitle").textContent="Review: "+(x.title||"Opportunity");oppStatus("Check the details, save edits and approve when ready.")}
async function searchOpp(pending){
 if(!scopeOwnerAccess)return;const box=$("scopeOwnerOppSearchResults");if(!box)return;box.textContent="Searching…";
 try{let q=db.from("scope_autopost_discoveries").select("id,title,organization,category,country,location,deadline,application_url,source_url,source_name,description,external_reference,status").order("discovered_at",{ascending:false}).limit(50);
 if(pending)q=q.eq("status","pending");else{const term=String($("scopeOwnerOppSearch").value||"").trim().replace(/[^a-zA-Z0-9 @_-]/g," ").trim();if(term)q=q.or("title.ilike.%"+term+"%,organization.ilike.%"+term+"%,description.ilike.%"+term+"%")}
 const r=await q;if(r.error)throw r.error;window.scopeOwnerOppCache=Object.fromEntries((r.data||[]).map(x=>[x.id,x]));
 box.innerHTML=(r.data||[]).map(x=>'<div class="scope-owner-result"><b>'+esc(x.title)+'</b> · '+esc(x.status)+'<div class="scope-mini">'+esc(x.organization)+' · '+esc(x.category)+' · '+esc(x.country||x.location||"Location not set")+(x.deadline?' · '+esc(new Date(x.deadline).toLocaleDateString()):' · No deadline')+'</div>'+(x.application_url?'<a href="'+esc(scopeSafeUrl(x.application_url))+'" target="_blank" rel="noopener">Open application ↗</a>':'<span class="scope-mini">Application link missing</span>')+'<div class="scope-owner-action-row"><button type="button" class="btn secondary small scope-owner-review-button" data-owner-opp="'+esc(x.id)+'">Review / Edit</button></div></div>').join("")||"No matching discovered listings.";
 box.querySelectorAll("[data-owner-opp]").forEach(b=>b.onclick=()=>fillOpp(window.scopeOwnerOppCache[b.dataset.ownerOpp]))
 }catch(e){box.textContent="Opportunity search failed: "+e.message}
}
function readOpp(){
 const p={title:$("scopeOwnerOppTitle").value.trim(),organization:$("scopeOwnerOppOrg").value.trim(),category:$("scopeOwnerOppCategory").value.trim(),country:$("scopeOwnerOppCountry").value.trim(),location:$("scopeOwnerOppLocation").value.trim()||null,application_url:$("scopeOwnerOppUrl").value.trim(),source_url:$("scopeOwnerOppSourceUrl").value.trim()||$("scopeOwnerOppUrl").value.trim(),description:$("scopeOwnerOppDescription").value.trim()};
 if(!p.title||!p.organization||!p.category||!p.country||!p.description||!p.application_url){oppStatus("Complete title, organisation, category, country, official application URL and description.",true);return null}
 if(!/^https:\/\//i.test(p.application_url)||!/^https:\/\//i.test(p.source_url)){oppStatus("Use HTTPS for the official application and source links.",true);return null}
 const day=$("scopeOwnerOppDeadline").value;p.deadline=day?new Date(day+"T23:59:59").toISOString():null;return p
}
async function saveOpp(){const id=$("scopeOwnerOppId").value;if(!id)return oppStatus("This is a new manual listing. Use Approve & Publish.",true);const p=readOpp();if(!p)return;const r=await db.from("scope_autopost_discoveries").update({...p,updated_at:new Date().toISOString()}).eq("id",id).eq("status","pending");if(r.error)return oppStatus("Could not save edits: "+r.error.message,true);oppStatus("Review edits saved.");await searchOpp(true)}
async function publishOpp(){
 if(!scopeOwnerAccess)return;const p=readOpp();if(!p)return;const id=$("scopeOwnerOppId").value;const paid=$("scopeOwnerOppPaid").value;oppStatus("Publishing to public SCOPE Opportunities…");
 try{let r;if(id){const s=await db.from("scope_autopost_discoveries").update({...p,updated_at:new Date().toISOString()}).eq("id",id).eq("status","pending");if(s.error)throw s.error;r=await db.rpc("scope_owner_publish_discovery",{p_discovery_id:id})}
 else r=await db.rpc("scope_owner_publish_manual_opportunity",{p_title:p.title,p_organization:p.organization,p_description:p.description,p_category:p.category,p_country:p.country,p_location:p.location,p_application_url:p.application_url,p_deadline:p.deadline,p_is_paid:paid===""?null:paid==="true",p_source_url:p.source_url});
 if(r.error)throw r.error;oppStatus("Published successfully. Record ID: "+r.data);notify("Opportunity approved and published.");clearOpp();await searchOpp(true);await scopeLoadAutopostControl()
 }catch(e){oppStatus("Publishing failed: "+e.message,true)}
}
async function rejectOpp(){if(!scopeOwnerAccess)return;const id=$("scopeOwnerOppId").value;if(!id)return oppStatus("Select a discovered listing first.",true);const note=window.prompt("Optional reason for rejection:","Not suitable for SCOPE members.");if(note===null)return;const r=await db.from("scope_autopost_discoveries").update({status:"rejected",review_note:note,updated_at:new Date().toISOString()}).eq("id",id).eq("status","pending");if(r.error)return oppStatus("Could not reject listing: "+r.error.message,true);clearOpp();oppStatus("Listing rejected and recorded.");await searchOpp(true);await scopeLoadAutopostControl()}
async function loadSources(){if(!scopeOwnerAccess)return;const box=$("scopeOwnerSourceManageList");if(!box)return;box.textContent="Loading sources…";const r=await db.from("scope_autopost_sources").select("id,source_name,feed_url,country_scope,is_active,auto_publish,last_error").order("source_name");if(r.error){box.textContent=r.error.message;return}
 box.innerHTML=(r.data||[]).map(s=>'<div class="scope-owner-result"><b>'+esc(s.source_name)+'</b> · '+esc(s.country_scope)+'<div class="scope-mini">'+esc(s.feed_url)+' · '+(s.is_active?"Active":"Paused")+' · '+(s.auto_publish?"Auto-publish eligible":"Founder review required")+(s.last_error?" · "+esc(s.last_error):"")+'</div><div class="scope-owner-action-row"><button class="btn secondary small" data-src-active="'+esc(s.id)+'" data-value="'+(!s.is_active)+'">'+(s.is_active?"Pause":"Activate")+'</button><button class="btn secondary small" data-src-auto="'+esc(s.id)+'" data-value="'+(!s.auto_publish)+'">'+(s.auto_publish?"Require review":"Allow auto-publish")+'</button></div></div>').join("")||"No sources configured.";
 box.querySelectorAll("[data-src-active]").forEach(b=>b.onclick=()=>updateSource(b.dataset.srcActive,"is_active",b.dataset.value==="true"));box.querySelectorAll("[data-src-auto]").forEach(b=>b.onclick=()=>updateSource(b.dataset.srcAuto,"auto_publish",b.dataset.value==="true"))
}
async function updateSource(id,key,value){const r=await db.from("scope_autopost_sources").update({[key]:value,updated_at:new Date().toISOString()}).eq("id",id);if(r.error)return notify(r.error.message,true);await loadSources();await scopeLoadAutopostControl()}
async function addSource(){const name=$("scopeOwnerSourceName").value.trim(),feed=$("scopeOwnerSourceUrl").value.trim();if(!name||!/^https:\/\//i.test(feed))return notify("Enter a source name and HTTPS feed URL.",true);let host;try{host=new URL(feed).hostname}catch(e){return notify("Invalid feed URL.",true)}const max=Math.max(1,Math.min(100,Number($("scopeOwnerSourceMax").value)||40));const r=await db.from("scope_autopost_sources").insert({source_name:name,feed_url:feed,allowed_host:host,country_scope:$("scopeOwnerSourceScope").value,is_active:true,auto_publish:$("scopeOwnerSourceAuto").checked,max_items:max});if(r.error)return notify("Could not add source: "+r.error.message,true);$("scopeOwnerSourceName").value="";$("scopeOwnerSourceUrl").value="";$("scopeOwnerSourceAuto").checked=false;notify("Opportunity source added.");await loadSources();await scopeLoadAutopostControl()}

function buildAutopostPages(){
 const card=$("scopeAutopostCard");if(!card||card.dataset.scopeNestedPages==="1")return;
 const nav=document.createElement("div");nav.className="scope-owner-feature-grid";nav.style.margin="12px 0";
 const wrap=document.createElement("div");wrap.id="scopeOwnerAutopostPages";
 const panels={};
 function makePanel(id,label){const p=document.createElement("section");p.id="scopeOwnerAutopost_"+id;p.className="scope-owner-autopost-panel";p.style.display="none";panels[id]=p;button(nav,label+"  ›",()=>{Object.values(panels).forEach(x=>x.style.display="none");nav.classList.add("hidden");p.style.display="block";window.scrollTo({top:0,behavior:"instant"})},"scope-owner-feature-tile");const back=document.createElement("div");back.className="scope-owner-page-head";button(back,"‹ Opportunities & Autopost",()=>{Object.values(panels).forEach(x=>x.style.display="none");nav.classList.remove("hidden");if(panels.automation)panels.automation.style.display="block";window.scrollTo({top:0,behavior:"instant"})},"btn secondary small");const heading=document.createElement("div");heading.className="scope-owner-page-title";heading.textContent=label;p.append(back,heading);wrap.appendChild(p);return p}
 const automation=makePanel("automation","Automation & Schedule");
 const review=makePanel("review","Search, Review & Publish");
 const sources=makePanel("sources","Approved Sources");
 const history=makePanel("history","Run History");
 const header=card.querySelector(".split");const stats=card.querySelector(".two-col");const actions=card.querySelector(".actions");const status=$("scopeAutopostStatusMessage");
 [header,stats,actions,status].forEach(n=>{if(n)automation.appendChild(n)});
 function takeSection(id,panel){const target=$(id);if(!target)return;let label=target.previousElementSibling;let hr=label&&label.tagName==="B"?label.previousElementSibling:null;if(hr&&hr.tagName==="HR")panel.appendChild(hr);if(label&&label.tagName==="B")panel.appendChild(label);panel.appendChild(target)}
 takeSection("scopeAutopostSources",sources);
 takeSection("scopeAutopostReviewQueue",review);
 takeSection("scopeAutopostRuns",history);
 const tools=$("scopeOwnerOpportunityTools");const reviewTools=$("scopeOwnerOpportunityReviewTools");const sourceTools=$("scopeOwnerSourceManager");
 if(reviewTools)review.appendChild(reviewTools);
 if(sourceTools)sources.appendChild(sourceTools);
 if(tools){const empty=Array.from(tools.childNodes).filter(n=>n.nodeType===1&&!["scopeOwnerOpportunityReviewTools","scopeOwnerSourceManager"].includes(n.id));empty.forEach(n=>n.remove())}
 card.insertBefore(nav,card.firstChild);card.appendChild(wrap);
 Object.values(panels).forEach(x=>x.style.display="none");automation.style.display="block";
 card.dataset.scopeNestedPages="1";
}

function enhancePrompts(){const box=$("scopeOneTimePromptList");if(!box)return;box.querySelectorAll(".split").forEach(row=>{if(row.querySelector("[data-prompt-delete]"))return;const b=row.querySelector("button[onclick*='scopeToggleOneTimePrompt']");const m=b?.getAttribute("onclick")?.match(/scopeToggleOneTimePrompt\('([^']+)'/);if(!m)return;const d=document.createElement("button");d.type="button";d.className="btn danger small";d.textContent="Delete";d.dataset.promptDelete=m[1];d.onclick=()=>deletePrompt(m[1]);row.appendChild(d)})}
async function deletePrompt(id){if(!scopeOwnerAccess||!confirm("Delete this one-time prompt and its delivery history?"))return;const r=await db.from("scope_one_time_prompts").delete().eq("id",id);if(r.error)return notify(r.error.message,true);notify("Prompt deleted.");await window.scopeLoadOneTimePrompts()}
function install(){
 styles();
 const oldLoad=window.loadOwnerCentre;if(typeof oldLoad==="function"&&!oldLoad.__ownerAppWrapped){const f=async function(){const r=await oldLoad.apply(this,arguments);build();ensureOppTools();buildAutopostPages();return r};f.__ownerAppWrapped=true;window.loadOwnerCentre=f}
 const oldAuto=window.scopeLoadAutopostControl;if(typeof oldAuto==="function"&&!oldAuto.__ownerReviewWrapped){const f=async function(){const r=await oldAuto.apply(this,arguments);const box=$("scopeAutopostReviewQueue");if(box&&scopeOwnerAccess){const q=await db.from("scope_autopost_discoveries").select("id,title,organization,category,country,location,deadline,application_url,status").eq("status","pending").order("deadline",{ascending:true}).limit(50);if(!q.error){box.innerHTML=(q.data||[]).map(x=>'<div style="padding:8px 0;border-bottom:1px solid var(--line)"><b>'+esc(x.title)+'</b> · '+esc(x.category)+'<div class="scope-mini">'+esc(x.organization)+' · '+esc(x.country||x.location||"Location needs review")+(x.deadline?" · Deadline "+esc(new Date(x.deadline).toLocaleDateString()):" · Deadline not confirmed")+'</div>'+(x.application_url?'<a href="'+esc(scopeSafeUrl(x.application_url))+'" target="_blank" rel="noopener">Open official listing ↗</a>':"")+'<div class="scope-owner-action-row"><button type="button" class="btn secondary small scope-owner-review-button" data-owner-review="'+esc(x.id)+'">Review / Edit / Publish</button></div></div>').join("")||"No listings awaiting Founder review.";box.querySelectorAll("[data-owner-review]").forEach(b=>b.onclick=async()=>{await searchOpp(false);const z=await db.from("scope_autopost_discoveries").select("*").eq("id",b.dataset.ownerReview).maybeSingle();if(z.data)fillOpp(z.data)})}}if($("scopeOwnerOpportunityTools"))await loadSources();return r};f.__ownerReviewWrapped=true;window.scopeLoadAutopostControl=f}
 const oldPrompt=window.scopeLoadOneTimePrompts;if(typeof oldPrompt==="function"&&!oldPrompt.__promptDeleteWrapped){const f=async function(){const r=await oldPrompt.apply(this,arguments);enhancePrompts();return r};f.__promptDeleteWrapped=true;window.scopeLoadOneTimePrompts=f}
 if($("ownerDashboard")&&scopeOwnerAccess){build();ensureOppTools();buildAutopostPages()}
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",install,{once:true});else install();
window.scopeOwnerBuildAppNavigation=build;
})();