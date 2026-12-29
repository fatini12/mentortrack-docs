const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const menu = one('#menu');
const nav = one('#nav');
const toc = one('.toc');
const mobile = matchMedia('(max-width:960px)');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open',open);
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
if (toc) toc.open = !mobile.matches;
const input = one('input');
const results = one('.results');
function hideSearch(){
  if (results) results.hidden = true;
}
if (input) {
  function search(){
    const query = input.value.toLowerCase().trim();
    results.replaceChildren();
    results.hidden = !query;
    if (!query) return;
    const terms = query.split(/\s+/);
    const matches = entries.filter(row => terms.every(term => row.slice(2).join(' ').toLowerCase().includes(term)));
    matches.sort((a,b)=>Number(b[2].toLowerCase().includes(query))-Number(a[2].toLowerCase().includes(query)));
    for (const [url,book,title] of matches) {
      const link = document.createElement('a');
      link.href = url;
      const label = document.createElement('span');
      label.textContent = book;
      link.append(label,title);
      results.append(link);
    }
    if (!matches.length) results.textContent = 'Tiada padanan. Cuba nama menu atau kata kunci lain.';
  }
  input.oninput = search;
  input.onfocus = search;
  input.onkeydown = event => {
    if (event.key === 'Enter' && !results.hidden) results.querySelector('a')?.click();
  };
}
document.addEventListener('click',event=>{
  if (!event.target.closest('.search') || event.target.closest('.results a')) hideSearch();
  if (!event.target.closest('.drop')) one('.drop').open=false;
  if (!event.target.closest('header')) toggleMenu(false);
});
document.addEventListener('keydown',event=>{
  if(event.key === 'Escape'){
    hideSearch();
    one('.drop').open = false;
    toggleMenu(false);
  }
});
const dialog = one('dialog');
const preview = one('dialog img');
for (const button of all('.zoom')) {
  button.onclick = ()=>{
    const source = button.querySelector('img');
    preview.src = source.src;
    preview.alt = source.alt;
    preview.classList.remove('big');
    dialog.showModal();
    dialog.scrollTo(0,0);
  };
}
preview.onclick = ()=>preview.classList.toggle('big');
one('#close').onclick = ()=>dialog.close();
dialog.onclick = e=>{if(e.target===dialog)dialog.close()};
const page = one('#page');
if(page){
  for(let i=1;i<=52;i++) page.add(new Option(i,i));
  page.onchange=()=>location.hash='p'+page.value;
}
function navigate(){
  const id = location.hash.slice(1);
  if(page){
    const n = Math.max(1,Math.min(52,parseInt(id.slice(1))||1));
    page.value=n;
    one('.zoom img').src='images/show'+n+'.webp';
    one('.zoom img').alt='Interface Showcase, halaman '+n;
    one('#prev').href='#p'+(n-1);
    one('#next').href='#p'+(n+1);
    one('#prev').hidden=n===1;
    one('#next').hidden=n===52;
  }
  if(!toc)return;
  if(id==='toc'){
    toc.open=true;
    one('.toc summary').focus();
    toc.parentElement.scrollIntoView();
    return;
  }
  const target = document.getElementById(id)?.closest('article') || one('.unit article');
  const unit=target.closest('.unit');
  all('.unit').forEach(section=>section.hidden=section!==unit);
  all('.toc a').forEach(link=>link.classList.toggle('active',link.hash==='#'+target.id));
  if(mobile.matches && id)toc.open=false;
  if(id&&id!=='main'){
    target.focus({preventScroll:true});
    (unit.querySelector('article')===target?unit:target).scrollIntoView();
  }
}
window.addEventListener('hashchange',navigate);
document.addEventListener('click',e=>{
  const link=e.target.closest('a');
  if(link && link.hash && link.href===location.href)navigate();
});
navigate();