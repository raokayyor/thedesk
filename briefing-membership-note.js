// The story loads asynchronously; add this message when its headline is ready.
function addMembershipNote(){
 for(const root of document.querySelectorAll('[data-story-briefing],#briefingContent')){
  if(root.querySelector('.briefing-membership-note'))continue;
  const headline=root.querySelector('h1,h4');if(!headline)continue;
  const note=document.createElement('p');note.className='briefing-membership-note';
  note.textContent='Members get this daily, with the interpretation and a ready-to-practise interview answer.';
  headline.insertAdjacentElement('afterend',note);
 }
}
new MutationObserver(addMembershipNote).observe(document.body,{childList:true,subtree:true});
addMembershipNote();
