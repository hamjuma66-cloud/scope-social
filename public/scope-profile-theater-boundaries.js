/* SCOPE profile parity and Theatre boundary repair — 2026-12-30 */
(function(){
 'use strict';
 const style=document.createElement('style');
 style.id='scope-profile-theater-boundaries-v1';
 style.textContent=`
 /* Every original Theatre category stays inside the existing gold-framed page. */
 #theater,#theater *{box-sizing:border-box}
 #theater{width:100%;max-width:100%;min-width:0;overflow-x:hidden}
 #theater #scopeTheaterHome,#theater #scopeTheaterCategory,#theater #scopeTheaterViewer,
 #theater .scope-theater-hero,#theater .scope-theater-grid,#theater .scope-theater-sources,
 #theater .scope-th-grid,#theater .scope-th-list,#theater .scope-th-tools,
 #theater .scope-th-sport-grid,#theater .scope-th-sport-sources,#theater .scope-th-photo-grid,
 #theater .scope-th-gallery-viewer,#theater .scope-th-player,#theater .scope-th-note,
 #theater .scope-th-museum-section{width:100%;max-width:100%;min-width:0}
 #theater #scopeTheaterCategory,#theater #scopeTheaterViewer{overflow-x:hidden;overflow-wrap:anywhere}
 #theater .scope-theater-card,#theater .scope-theater-source,#theater .scope-th-tile,
 #theater .scope-th-track-row,#theater .scope-th-sport-card,#theater .scope-th-sport-source,
 #theater .scope-th-athlete-result{min-width:0;max-width:100%;overflow-wrap:anywhere}
 #theater img,#theater video,#theater iframe,#theater audio{max-width:100%}
 #theater .scope-th-gallery-stage,#theater .scope-th-gallery-viewer,
 #theater .scope-theater-frame-wrap{min-width:0;max-width:100%;overflow:hidden}
 #theater .scope-th-tools input,#theater .scope-th-tools select{min-width:0;max-width:100%}
 @media(max-width:430px){
  #theater .scope-th-global-bar{max-width:100%;flex-wrap:wrap}
 }
 /* The profile identity surface is white, including the avatar/name row. */
 body.scope-app #scopeProfileContent .profile-hero{
  width:100%!important;max-width:100%!important;min-width:0!important;
  padding:14px!important;margin:12px 0!important;
  background:#fff!important;color:#171717!important;
  border:1px solid #e7e7e7!important;border-radius:14px!important;
  align-items:center!important;overflow:visible!important;
 }
 body.scope-app #scopeProfileContent .profile-hero>div:last-child{
  flex:1 1 0!important;min-width:0!important;max-width:100%!important;
  overflow:visible!important;
 }
 body.scope-app #scopeProfileContent .profile-hero h2{
  display:block!important;width:100%!important;max-width:100%!important;
  margin:0!important;color:#171717!important;
  white-space:normal!important;overflow:visible!important;
  overflow-wrap:normal!important;word-break:normal!important;
  line-height:1.25!important;text-overflow:clip!important;
 }
 body.scope-app #scopeProfileContent .profile-hero .scope-mini{color:#505050!important}
 /* Profile posts use the exact same renderer and interaction classes as Feed. */
 body.scope-app #scopeProfileContent article.feed-card{
  display:block!important;width:100%!important;max-width:100%!important;
  min-width:0!important;box-sizing:border-box!important;
 }
 body.scope-app #scopeProfileContent article.feed-card .post-template{
  max-width:100%!important;overflow-wrap:anywhere!important;
 }
 body.scope-app #scopeProfileContent article.feed-card .more-menu-wrap{position:relative!important}
 body.scope-app #scopeProfileContent article.feed-card .dropdown-menu{z-index:600!important}
 /* Remove the old navy modal shell/header: profile information is pure white. */
 body.scope-app #scopeProfileModal,
 body.scope-app #scopeProfileModal.open,
 body.scope-app #scopeProfileModal .scope-modal-inner,
 body.scope-app #scopeProfileModal.open>.scope-modal-inner,
 body.scope-app #scopeProfileModal #scopeProfileContent,
 body.scope-app #scopeProfileModal .scope-modal-inner>.split{
  background:#fff!important;color:#171717!important;
 }
 body.scope-app #scopeProfileModal .scope-modal-inner>.split{
  border:0!important;box-shadow:none!important;padding:8px 0 12px!important;
 }
 body.scope-app #scopeProfileContent .profile-hero{
  background:#fff!important;color:#171717!important;border:0!important;
  border-radius:0!important;box-shadow:none!important;
 }
 body.scope-app #scopeProfileContent>.scope-editbox,
 body.scope-app #scopeProfileContent>.card,
 body.scope-app #scopeProfileContent>.profile-section,
 body.scope-app #scopeProfileContent .profile-details,
 body.scope-app #scopeProfileContent .profile-stats,
 body.scope-app #scopeProfileContent .profile-stat,
 body.scope-app #scopeProfileContent .scope-profile-section{
  background:#fff!important;color:#171717!important;
  border:0!important;border-radius:0!important;box-shadow:none!important;
 }
 /* Do not style profile feed-card surfaces: their original Feed renderer owns their boundaries and colours. */
 /* Make the whole profile canvas and its information sections consistently white. */
 body.scope-app #scopeProfileModal.open,
 body.scope-app #scopeProfileModal.open>.scope-modal-inner,
 body.scope-app #scopeProfileModal.open #scopeProfileContent{
  background:#fff!important;color:#171717!important;
 }
 body.scope-app #scopeProfileModal.open>.scope-modal-inner{border:0!important;box-shadow:none!important}
 body.scope-app #scopeProfileContent>.scope-editbox,
 body.scope-app #scopeProfileContent>.card,
 body.scope-app #scopeProfileContent>.profile-section,
 body.scope-app #scopeProfileContent .profile-details,
 body.scope-app #scopeProfileContent .profile-stats,
 body.scope-app #scopeProfileContent .profile-stat,
 body.scope-app #scopeProfileContent .scope-profile-section{
  background:#fff!important;color:#171717!important;border-color:#e5e7eb!important;box-shadow:none!important;
 }

  /* Profile is white throughout; profile posts mirror the main Feed card styling. */
  body.scope-app #scopeProfileModal,body.scope-app #scopeProfileModal.open,
  body.scope-app #scopeProfileModal .scope-modal-inner,
  body.scope-app #scopeProfileModal.open>.scope-modal-inner,
  body.scope-app #scopeProfileModal #scopeProfileContent,
  body.scope-app #scopeProfileContent,body.scope-app #scopeProfileContent .profile-hero,
  body.scope-app #scopeProfileContent>.scope-editbox,body.scope-app #scopeProfileContent>.card,
  body.scope-app #scopeProfileContent>.profile-section,body.scope-app #scopeProfileContent .profile-details,
  body.scope-app #scopeProfileContent .profile-stats,body.scope-app #scopeProfileContent .profile-stat,
  body.scope-app #scopeProfileContent .scope-profile-section{background:#fff!important;color:#172033!important}
  body.scope-app #scopeProfileContent article.feed-card,body.scope-app #scopeProfileContent>.feed-card{
    display:block!important;position:relative!important;box-sizing:border-box!important;
    width:100%!important;max-width:100%!important;min-width:0!important;margin:0 0 14px!important;padding:14px!important;
    border:1px solid #d8e2ed!important;border-left:4px solid #1769aa!important;border-radius:15px!important;
    background:#fff!important;color:#172033!important;box-shadow:0 5px 18px #1720330a!important;overflow:visible!important;
  }
  body.scope-app #scopeProfileContent .feed-card .post-text{color:#172033!important;font-size:17px!important;line-height:1.65!important;margin:13px 0 8px!important;overflow-wrap:anywhere!important}
  body.scope-app #scopeProfileContent .feed-card .sub,body.scope-app #scopeProfileContent .feed-card .muted,
  body.scope-app #scopeProfileContent .feed-card .scope-mini{color:#64748b!important}
  body.scope-app #scopeProfileContent .feed-card .badge{background:#eaf3fc!important;color:#17517e!important;border-color:#c5d9ed!important}
  body.scope-app #scopeProfileContent .feed-card .badge.sponsored{background:#e8f7ef!important;color:#176443!important;border-color:#b8e3cc!important}
  body.scope-app #scopeProfileContent .feed-card .badge.live{background:#fff0f1!important;color:#a51f32!important;border-color:#f0c4ca!important}
  body.scope-app #scopeProfileContent .feed-card .post-actions .btn,body.scope-app #scopeProfileContent .feed-card .stats-btn,
  body.scope-app #scopeProfileContent .feed-card .comment-actions button{color:#1769aa!important}
  body.scope-app #scopeProfileContent .feed-card .react-btn{background:#eef4fb!important;color:#244c78!important;border-color:#cbd8e8!important}
  body.scope-app #scopeProfileContent .feed-card .react-btn.active{background:#e8e1ff!important;color:#4d348f!important;border-color:#b7a6eb!important}
  body.scope-app #scopeProfileContent .feed-card .post-image,body.scope-app #scopeProfileContent .feed-card .post-video{
    display:block!important;width:100%!important;height:auto!important;max-height:min(48dvh,420px)!important;object-fit:contain!important;border-radius:10px!important}
  body.scope-app #scopeProfileContent .feed-card .post-actions,body.scope-app #scopeProfileContent .feed-card .react-row{
    display:flex!important;flex-wrap:wrap!important;gap:7px!important;align-items:center!important}
 `;
 document.head.appendChild(style);

 // The existing profile renderer already calls renderPostCardHtml(), the same
 // renderer used by Feed. Complete its data hydration so reaction/comment
 // counts and controls work when a profile is opened from People or search.
 const original=window.openScopeProfile;
 if(typeof original==='function'&&!original.__scopeFeedParityHydration){
  const wrapped=async function(userId){
   const result=await original.apply(this,arguments);
   try{
    if(!userId||typeof db==='undefined')return result;
    const {data:posts,error}=await db.from('posts').select('*').eq('user_id',userId).order('created_at',{ascending:false}).limit(40);
    if(error||!posts?.length)return result;
    const ids=posts.map(p=>p.id);
    const [commentsResult,reactionsResult]=await Promise.all([
     db.from('post_comments').select('*').in('post_id',ids).order('created_at',{ascending:true}),
     db.from('post_reactions').select('*').in('post_id',ids)
    ]);
    if(commentsResult.error||reactionsResult.error)return result;
    const keepComments=(window._comments||[]).filter(c=>!ids.includes(c.post_id));
    const keepReactions=(window._reactions||[]).filter(r=>!ids.includes(r.post_id));
    window._comments=[...keepComments,...(commentsResult.data||[]).filter(c=>!['pending_ai_scan','under_review','removed'].includes(c.moderation_status))];
    window._reactions=[...keepReactions,...(reactionsResult.data||[])];
    const box=document.getElementById('scopeProfileContent');
    if(!box||!document.getElementById('scopeProfileModal')?.classList.contains('open'))return result;
    posts.forEach(post=>{
     const card=box.querySelector('#scope-post-prof-'+CSS.escape(String(post.id)));
     if(card&&typeof window.renderPostCardHtml==='function'){
      const holder=document.createElement('div');
      holder.innerHTML=window.renderPostCardHtml(post,'prof');
      const fresh=holder.firstElementChild;
      if(fresh)card.replaceWith(fresh);
     }
    });
   }catch(error){console.warn('SCOPE profile feed parity hydration:',error)}
   return result;
  };
  wrapped.__scopeFeedParityHydration=true;
  window.openScopeProfile=wrapped;
 }
})();
