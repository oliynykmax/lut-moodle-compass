(() => {
  'use strict';
  if (!/^\/my(?:\/|\/index\.php)?$/.test(location.pathname)) return;
  function reorder() {
    const body=document.body;
    if (!body) return false;
    if (body.id!=='page-my-index' || body.classList.contains('editing')) return true;
    const main=body.querySelector('#region-main');
    const secondary=main?.querySelector(':scope > .blocks-center-pre-wrapper');
    const agenda=main?.querySelector(':scope > .card #block-region-content > .block_timeline');
    if (!secondary || !agenda) return false;
    if (secondary.querySelectorAll('.block').length!==1 ||
        !secondary.querySelector('#block-region-center-pre > .block_course_list')) return true;
    let shell=agenda;
    while (shell.parentElement!==main) shell=shell.parentElement;
    if (secondary.compareDocumentPosition(shell) & Node.DOCUMENT_POSITION_FOLLOWING) shell.after(secondary);
    return true;
  }
  if (reorder()) return;
  const observer=new MutationObserver(()=>{if(reorder()) observer.disconnect()});
  observer.observe(document,{subtree:true,childList:true});
  document.addEventListener('DOMContentLoaded',()=>{observer.disconnect();reorder()},{once:true});
})();
