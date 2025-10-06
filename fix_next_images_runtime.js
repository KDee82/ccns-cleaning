// Runtime fix for static hosting: rewrite Next.js optimizer URLs (/_next/image) to direct asset URLs
(function(){
  function decodeDeep(u){
    try{
      const once = decodeURIComponent(u);
      try { return decodeURIComponent(once); } catch { return once; }
    } catch { return u; }
  }
  function fixOneUrl(u){
    try{
      if(!u) return u;
      const url = new URL(u, window.location.origin);
      if(url.pathname === '/_next/image'){
        const p = url.searchParams.get('url');
        if(p){
          const decoded = decodeDeep(p);
          // Ensure spaces and other special chars are encoded for HTTP requests
          return encodeURI(decoded);
        }
      }
    }catch(e){ /* ignore */ }
    return u;
  }
  function fixSrcsetString(s){
    if(!s || s.indexOf('/_next/image') === -1) return s;
    return s.split(',').map(part => {
      const segs = part.trim().split(/\s+/);
      if(!segs.length) return part;
      const u = segs[0];
      const rest = segs.slice(1).join(' ');
      const fixed = fixOneUrl(u);
      return rest ? (fixed + ' ' + rest) : fixed;
    }).join(', ');
  }
  function processElement(el){
    if(!el || !el.getAttribute) return;
    // IMG src
    const src = el.getAttribute('src');
    if(src && src.indexOf('/_next/image') !== -1){
      const fixed = fixOneUrl(src);
      if(fixed && fixed !== src) el.setAttribute('src', fixed);
    }
    // IMG srcset/srcSet
    const ss1 = el.getAttribute && (el.getAttribute('srcset') || el.getAttribute('srcSet'));
    if(ss1 && ss1.indexOf('/_next/image') !== -1){
      const fixed = fixSrcsetString(ss1);
      if(fixed && fixed !== ss1){
        el.setAttribute('srcset', fixed);
        el.setAttribute('srcSet', fixed);
      }
    }
    // LINK preload image attributes
    if(el.tagName === 'LINK' && el.getAttribute('rel') === 'preload' && el.getAttribute('as') === 'image'){
      const href = el.getAttribute('href');
      if(href && href.indexOf('/_next/image') !== -1){
        const fixed = fixOneUrl(href);
        if(fixed && fixed !== href) el.setAttribute('href', fixed);
      }
      const iss = el.getAttribute('imageSrcSet') || el.getAttribute('imagesrcset');
      if(iss && iss.indexOf('/_next/image') !== -1){
        const fixed = fixSrcsetString(iss);
        if(fixed && fixed !== iss){
          el.setAttribute('imageSrcSet', fixed);
          el.setAttribute('imagesrcset', fixed);
        }
      }
    }
  }
  function processAll(root){
    root = root || document;
    // Images
    root.querySelectorAll('img').forEach(processElement);
    // Preload links
    root.querySelectorAll('link[rel="preload"][as="image"]').forEach(processElement);
  }
  function setupObserver(){
    const obs = new MutationObserver(muts => {
      muts.forEach(m => {
        m.addedNodes && m.addedNodes.forEach(node => {
          if(node.nodeType !== 1) return; // ELEMENT_NODE
          processElement(node);
          // Also scan within this node
          processAll(node);
        });
      });
    });
    obs.observe(document.documentElement || document.body, { childList: true, subtree: true });
  }
  function init(){
    try { processAll(document); } catch(e){}
    try { setupObserver(); } catch(e){}
  }
  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
