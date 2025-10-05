
// Year
const yearSpan = document.getElementById('year');
if(yearSpan){ yearSpan.textContent = new Date().getFullYear(); }

// Tabs (prijzen)
const tabs = document.querySelectorAll('.tab');
const panels = {
  women: document.getElementById('panel-women'),
  men: document.getElementById('panel-men'),
  hifu: document.getElementById('panel-hifu'),
  lashes: document.getElementById('panel-lashes')
};
tabs.forEach(t => t.addEventListener('click', () => {
  tabs.forEach(x => x.classList.remove('active'));
  t.classList.add('active');
  Object.values(panels).forEach(p => p.classList.remove('active'));
  const id = t.dataset.tab;
  const panel = panels[id];
  if(panel) panel.classList.add('active');
  window.location.hash = '#prijzen';
}));

// Mobile nav
const navToggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('.nav');
if(navToggle){ navToggle.addEventListener('click', () => nav.classList.toggle('open')); }

// Cookie banner
const cookieBanner = document.getElementById('cookie-banner');
const cookieAccept = document.getElementById('cookie-accept');
if(localStorage.getItem('cookie-ok')) cookieBanner.classList.add('hide');
if(cookieAccept){ cookieAccept.addEventListener('click', () => { localStorage.setItem('cookie-ok','1'); cookieBanner.classList.add('hide'); }); }

// Reveal on scroll
const reveals = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if(e.isIntersecting){
      e.target.classList.add('visible');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.15 });
reveals.forEach(el => io.observe(el));

// Active nav link on scroll
const sections = [...document.querySelectorAll('section[id]')];
function setActiveNav(){
  let idx = -1;
  const pos = window.scrollY + 120;
  for(let i=0;i<sections.length;i++){
    const s = sections[i];
    if(pos >= s.offsetTop) idx = i;
  }
  document.querySelectorAll('.nav a').forEach(a => a.classList.remove('active'));
  if(idx >= 0){
    const id = sections[idx].id;
    const link = document.querySelector(`.nav a[href="#${id}"]`);
    if(link) link.classList.add('active');
  }
}
window.addEventListener('scroll', setActiveNav);
window.addEventListener('load', setActiveNav);

// Booking submit -> /api/book
const form = document.getElementById('booking-form');
const statusEl = document.getElementById('form-status');
function getFormData(form){
  const data = new FormData(form);
  return Object.fromEntries(data.entries());
}
if(form){
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    statusEl.textContent = 'Versturen…';
    const body = getFormData(form);
    try{
      const resp = await fetch('/api/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      if(resp.ok){
        statusEl.textContent = 'Bevestiging verzonden — check je e‑mail!';
        form.reset();
      } else {
        const err = await resp.json().catch(()=>({}));
        statusEl.textContent = 'Kon niet verzenden: ' + (err.error || resp.statusText);
      }
    }catch(err){
      statusEl.textContent = 'Netwerkfout. Probeer later opnieuw.';
    }
  });
}
