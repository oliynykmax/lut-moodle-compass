(() => {
  'use strict';
  const page = document.body.id;
  const mode = {'page-site-index':'home','page-my-index':'dashboard','page-my-courses':'courses'}[page];
  if (!mode || document.body.classList.contains('editing')) return;
  const main = document.querySelector('#region-main');
  if (!main || document.documentElement.dataset.lutw) return;

  const e = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  };
  const clean = s => (s || '').replace(/\s+/g,' ').trim();
  const link = (href,label,cls) => {
    const a=e('a',cls,label);
    a.href=href;
    return a;
  };
  const localized = document.documentElement.lang?.toLowerCase().startsWith('fi');
  const t = (en,fi) => localized ? fi : en;
  const pinKey='compassPins';
  let pins=[];
  const root=document.documentElement;
  const loggedIn=mode!=='home' || !!document.querySelector('#user-menu-toggle, .usermenu .userbutton, .primary-navigation a[href*="/my/courses.php"]');
  root.dataset.lutw=mode;

  const shelf=e('section','lutw-pinned');
  const shelfTitle=e('h2','',t('Pinned courses','Kiinnitetyt kurssit'));
  const shelfLinks=e('div','lutw-pin-links');
  shelf.append(shelfTitle,shelfLinks);
  shelf.hidden=true;
  if (loggedIn) main.prepend(shelf);
  function courseURL(raw) {
    try {
      const u=new URL(raw,location.origin);
      const id=u.searchParams.get('id');
      return u.origin===location.origin && u.pathname==='/course/view.php' && /^\d+$/.test(id || '') ? location.origin+'/course/view.php?id='+id : null;
    } catch { return null; }
  }
  function refreshShelf() {
    const focused = document.activeElement?.closest('.lutw-pin-links a')?.href;
    shelfLinks.replaceChildren(...pins.map(row=>link(row.url,row.name)));
    shelf.hidden=!pins.length;
    if(focused) [...shelfLinks.children].find(a=>a.href===focused)?.focus({preventScroll:true});
  }
  const courseCards = '[data-region="course-content"] .dashboard-card, .block_myoverview .dashboard-card';
  function decorateCourses() {
    for(const card of main.querySelectorAll(courseCards)) {
      let action=card.querySelector('.lutw-pin');
      const nameLink=[...card.querySelectorAll('a[href]')].find(a=>courseURL(a.href) && clean(a.textContent));
      const url=courseURL(nameLink?.href);
      if (!url) continue;
      const name=clean(nameLink.querySelector('.multiline[title]')?.getAttribute('title') ?? nameLink.querySelector('.multiline .sr-only, .multiline .visually-hidden')?.textContent ?? nameLink.textContent);
      if (!name) continue;
      if (!action) {
        action=e('button','lutw-pin');
        action.type='button';
        card.append(action);
        action.addEventListener('click',async ()=>{
          if(action.disabled) return;
          const previous=pins;
          const next=pins.some(x=>x.url===url)?pins.filter(x=>x.url!==url):[...pins,{url,name}].slice(-40);
          action.disabled=true;
          pins=next;
          refreshShelf();
          decorateCourses();
          try { await chrome.storage.local.set({[pinKey]:next}); }
          catch { pins=previous;refreshShelf();decorateCourses();action.title=t('Could not save your pin','Kiinnityksen tallentaminen epäonnistui'); }
          finally {action.disabled=false;}
        });
      }
      const on=pins.some(x=>x.url===url);
      const symbol=on?'★':'☆';
      if(action.textContent!==symbol) action.textContent=symbol;
      action.setAttribute('aria-pressed',String(on));
      action.setAttribute('aria-label',on?t('Unpin ','Irrota ')+name:t('Pin ','Kiinnitä ')+name);
      action.title=action.getAttribute('aria-label');
    }
  }
  function accept(newPins) {
    pins=Array.isArray(newPins)?newPins.filter(x=>typeof x?.name==='string' && courseURL(x.url)===x.url).slice(-40):[];
    refreshShelf();
    if(mode==='courses') decorateCourses();
  }
  if (loggedIn && globalThis.chrome?.storage?.local) {
    chrome.storage.local.get(pinKey).then(r=>accept(r[pinKey])).catch(()=>{});
    chrome.storage.onChanged.addListener((changes,area)=>{if(area==='local' && changes[pinKey])accept(changes[pinKey].newValue)});
  }
  if (mode === 'home') {
    const categories=main.querySelector('#frontpage-category-names, #frontpage-category-combo, .course_category_tree');
    if (categories) categories.classList.add('lutw-catalog');
    const forms=[...main.querySelectorAll('form[action*="/course/search.php"]')];
    for (const form of forms) form.classList.add('lutw-catalog-search');
    if(forms.length===1 && !forms[0].closest('dialog,[hidden],[aria-hidden=true]')) {
      const search=forms[0].closest('.simplesearchform') || forms[0];
      if(search!==main && main.contains(search) && !search.contains(categories)) {
        if(loggedIn) shelf.after(search);
        else main.prepend(search);
      }
    }
  }
  if (mode === 'dashboard') {
    const deadline=main.querySelector('.block_timeline, section[data-block="timeline"]');
    const calendar=main.querySelector('.block_calendar_month, section[data-block="calendar_month"]');
    const directory=main.querySelector('#block-region-center-pre .block_course_list, .block_course_list');
    const secondary=directory?.closest('.blocks-center-pre-wrapper');
    const mainBlocks=deadline?.closest('#block-region-content');
    let agendaShell=mainBlocks;
    while(agendaShell?.parentElement && agendaShell.parentElement!==main) agendaShell=agendaShell.parentElement;
    if (secondary?.parentElement===main && agendaShell?.parentElement===main &&
        !agendaShell.contains(secondary) && secondary.querySelectorAll('.block').length===1) {
      agendaShell.after(secondary);
      agendaShell.classList.add('lutw-agenda-shell');
    }
    const list=directory?.querySelector('ul.unlist, ul');
    if(list) {
      const rows=[...list.children].filter(row=>
        [...row.querySelectorAll('a[href]')].some(a=>courseURL(a.href)));
      if(rows.length>=4) {
        list.classList.add('lutw-directory');
        const search=e('input','form-control lutw-directory-filter');
        search.type='search';
        search.placeholder=t('Filter courses','Suodata kursseja');
        search.setAttribute('aria-label',search.placeholder);
        const empty=e('p','lutw-directory-empty',t('No matching courses','Ei vastaavia kursseja'));
        empty.setAttribute('role','status');
        empty.hidden=true;
        const index=rows.map(node=>({node,label:clean(node.textContent).toLocaleLowerCase()}));
        function filter() {
          const words=clean(search.value).toLocaleLowerCase().split(' ').filter(Boolean);
          let found=false;
          for(const row of index) {
            const match=words.every(word=>row.label.includes(word));
            row.node.classList.toggle('lutw-filtered-out',!match);
            found ||= match;
          }
          empty.hidden=found;
        }
        search.addEventListener('input',filter);
        list.before(search);
        list.after(empty);
      }
    }
    if(deadline && calendar && deadline!==calendar && deadline.parentElement===calendar.parentElement) {
      deadline.parentElement.classList.add('lutw-agenda');
      deadline.classList.add('lutw-agenda-timeline');
      calendar.classList.add('lutw-agenda-calendar');
      // Keep reading/tab order aligned with the visual order.
      if (calendar.compareDocumentPosition(deadline) & Node.DOCUMENT_POSITION_FOLLOWING) calendar.before(deadline);
    }
  }
  if (mode === 'courses') {
    decorateCourses();
    let pending=false;
    new MutationObserver(()=>{
      if(pending)return;
      pending=true;
      requestAnimationFrame(()=>{pending=false;decorateCourses()});
    }).observe(main,{childList:true,subtree:true});
  }
})();
