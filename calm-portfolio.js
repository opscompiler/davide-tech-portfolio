(() => {
  // Deep links and role-based navigation must continue to open the relevant detail.
  function expandTarget(hash) {
    if (!hash || hash.length < 2) return;
    let target;
    try { target = document.getElementById(decodeURIComponent(hash.slice(1))); } catch { return; }
    if (!target) return;
    for (let node=target; node; node=node.parentElement) {
      if (node.tagName==='DETAILS') node.open=true;
    }
    if (target.matches('.log')) target.querySelector('.case-disclosure').open=true;
    if (target.matches('#interfaces')) target.querySelector('.gallery-disclosure').open=true;
    if (target.matches('#operating')) target.querySelector('.method-disclosure').open=true;
  }
  document.addEventListener('click', e => {
    const link=e.target.closest('a[href^="#"]');
    if (link) expandTarget(link.getAttribute('href'));
  });
  addEventListener('hashchange', ()=>expandTarget(location.hash));
  expandTarget(location.hash);
  document.querySelectorAll('.case-disclosure').forEach(detail=>{
    detail.addEventListener('toggle',()=>{
      if(detail.open) document.querySelectorAll('.case-disclosure[open]').forEach(other=>{if(other!==detail)other.open=false});
    });
  });
})();
