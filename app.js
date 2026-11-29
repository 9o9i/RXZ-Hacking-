/* يقرأ البيانات: مسودة الادمن (على جهازه فقط) ثم data.js */
const D = (() => { try { const d = localStorage.getItem('rxz_draft'); if (d) return JSON.parse(d); } catch(e){} return window.RXZ_DEFAULT; })();
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl = u => /^(https?:|itms-services:|mailto:|\.?\/?[\w-]+\.\w+)/i.test(u||'') ? u : '#';
const icons = { tiktok:'fa-brands fa-tiktok', youtube:'fa-brands fa-youtube', discord:'fa-brands fa-discord', instagram:'fa-brands fa-instagram', snapchat:'fa-brands fa-snapchat', x:'fa-brands fa-x-twitter', telegram:'fa-brands fa-telegram' };
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
let installEvt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});

function secIcon(s){ return (s.brand ? 'fa-brands ' : 'fas ') + s.icon; }

function renderShell(){
  document.title = D.siteName;
  document.getElementById('brandName').textContent = D.siteName;
  document.getElementById('brandLogo').src = D.logo;
  document.querySelector('.fname').textContent = D.siteName;
  document.getElementById('year').textContent = new Date().getFullYear();
  document.getElementById('nav').innerHTML = `<a href="#home">الرئيسية</a>` +
    Object.entries(D.sections).map(([k,s]) => `<a href="#${k}"><i class="${secIcon(s)}"></i> ${esc(s.title)}</a>`).join('');
  document.getElementById('socials').innerHTML = D.socials.map(s =>
    `<a class="soc soc-${esc(s.type)}" href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener"><i class="${icons[s.type]||'fas fa-link'}"></i><span>${esc(s.name)}</span></a>`).join('');
}

function home(){
  return `
  <section class="hero">
    <img class="hero-logo" src="${esc(D.logo)}" alt="${esc(D.siteName)}">
    <h1>${esc(D.siteName)}</h1>
    <p class="tag">${esc(D.tagline)}</p>
    ${D.news ? `<div class="news"><i class="fas fa-bolt"></i> ${esc(D.news)}</div>` : ''}
    <div class="install-row">
      <button class="btn btn-primary" onclick="installIOS()"><i class="fa-brands fa-apple"></i> حمّل الموقع للايفون</button>
      <button class="btn btn-ghost" onclick="installAndroid()"><i class="fa-brands fa-android"></i> حمّل للاندرويد</button>
    </div>
  </section>
  <section class="grid">
    ${Object.entries(D.sections).map(([k,s]) => `
      <a class="card plat" href="#${k}">
        <i class="${secIcon(s)}"></i>
        <h3>${esc(s.title)}</h3>
        <p>${s.items.map(i=>esc(i.name)).join(' • ')}</p>
        <span class="count">${s.items.length} تطبيق</span>
      </a>`).join('')}
  </section>`;
}

function section(k){
  const s = D.sections[k]; if (!s) return home();
  return `
  <section class="page-head"><i class="${secIcon(s)}"></i><h1>${esc(s.title)}</h1></section>
  <section class="list">
    ${s.items.map(i => `
      <article class="card app">
        <img src="${esc(i.img)}" alt="${esc(i.name)}" loading="lazy">
        <div class="app-body">
          <h2>${esc(i.name)} ${i.version ? `<small>v${esc(i.version)}</small>` : ''}</h2>
          <ul>${(i.features||[]).map(f=>`<li>${esc(f)}</li>`).join('')}</ul>
          <div class="links">
            ${(i.links||[]).map(l => `
              <div class="dl">
                <span class="badge ${l.ok?'ok':'no'}">${l.ok?'يعمل ✓':'لا يعمل ✕'}</span>
                <a class="btn ${l.ok?'btn-primary':'btn-off'}" href="${esc(safeUrl(l.url))}"><i class="fas fa-download"></i> ${esc(l.label)}</a>
              </div>`).join('')}
          </div>
        </div>
      </article>`).join('')}
    ${s.guide && s.guide.length ? `<article class="card guide"><h2><i class="fas fa-circle-info"></i> طريقة التحميل</h2><ol>${s.guide.map(g=>`<li>${esc(g)}</li>`).join('')}</ol></article>` : ''}
  </section>`;
}

function route(){
  const k = location.hash.slice(1) || 'home';
  document.getElementById('app').innerHTML = k === 'home' ? home() : section(k);
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#'+k));
  document.body.classList.remove('nav-open');
  scrollTo({top:0, behavior:'smooth'});
}

function toast(msg){ const t=document.createElement('div'); t.className='toast'; t.innerHTML=msg; document.body.appendChild(t); setTimeout(()=>t.remove(),6000); }

function installIOS(){
  if (D.iosProfile) { location.href = D.iosProfile; return; }
  toast('اضغط زر المشاركة <i class="fas fa-arrow-up-from-bracket"></i> ثم "إضافة إلى الشاشة الرئيسية"');
}
async function installAndroid(){
  if (D.androidApk) { location.href = D.androidApk; return; }
  if (installEvt) { installEvt.prompt(); installEvt = null; return; }
  toast('افتح قائمة المتصفح ⋮ ثم اختر "تثبيت التطبيق"');
}

renderShell(); route(); addEventListener('hashchange', route);
