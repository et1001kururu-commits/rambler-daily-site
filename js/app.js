import { loadIssue } from './api.js';
import { autofill } from './autofill.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let lang = 'zh', issue = null, pageIdx = 0;

function articleHtml(a) {
  const body = (lang === 'en' && a.bodyEn?.length ? a.bodyEn : a.bodyZh || []).map(p => `<p>${esc(p)}</p>`).join('');
  const img = a.image?.url ? `<img src="${esc(a.image.url)}" alt="${esc(a.image.alt || '')}">` : '';
  const src = (a.sources || []).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>`).join(' · ');
  return `<article class="slot ${esc(a.slot || 'main')}" data-id="${esc(a.id)}" tabindex="0" role="button" aria-label="檢視 ${esc(a.headlineZh)}">
    <div class="kicker">${esc(a.kickerEn)}</div><h2>${esc(a.headlineEn)}</h2>
    <div class="hzh">${esc(a.headlineZh)}</div>${a.dekZh ? `<div class="dek">${esc(a.dekZh)}</div>` : ''}
    <div class="body">${img}${body}</div>${src ? `<div class="src">來源：${src}</div>` : ''}</article>`;
}
function render() {
  const i = issue.issue;
  document.getElementById('paper').innerHTML = `<div class="frame">
    <header class="mast"><span class="zh">漫遊者日報</span><h1>RAMBLER</h1><div class="daily">DAILY</div>
    <div class="meta"><span>Vol. ${i.vol} · No. ${i.no}</span><span>${esc(i.date)} · ${esc(i.weatherEn)}</span>
    <button id="lang">${lang === 'zh' ? 'ENGLISH' : '中文'}</button></div></header>
    ${issue.pages.map((p, n) => `<section class="page ${p.id === 'front' ? 'front' : ''} ${n === pageIdx ? 'active' : ''}">
      <div class="folio">★ ${esc(p.folioEn)} · ${esc(p.folioZh)} ★</div>
      <div class="grid">${p.articles.map(articleHtml).join('')}</div>
      ${n === 0 && issue.ads?.length ? `<div class="ads">${issue.ads.map(ad => `<div class="ad"><small>${esc(ad.label || '廣告')}</small><b>${esc(ad.headlineEn)}</b><div>${esc(ad.headlineZh)}</div><small>${esc(ad.bodyZh)}</small></div>`).join('')}</div>` : ''}
    </section>`).join('')}</div>`;
  document.getElementById('pagenav').innerHTML = issue.pages.map((p, n) =>
    `<button data-p="${n}" ${n === pageIdx ? 'aria-current="true"' : ''}>${esc(p.folioZh)}</button>`).join('');
  document.querySelectorAll('#pagenav button').forEach(b => b.onclick = () => { pageIdx = +b.dataset.p; render(); });
  document.getElementById('lang').onclick = () => { lang = lang === 'zh' ? 'en' : 'zh'; render(); };
  document.querySelectorAll('article.slot').forEach(el => {
    const open = () => openInspect(el.dataset.id);
    el.onclick = open; el.onkeydown = e => { if (e.key === 'Enter') open(); };
  });
  requestAnimationFrame(() => autofill());
}
function openInspect(id) {
  const a = issue.pages.flatMap(p => p.articles).find(x => x.id === id); if (!a) return;
  const body = (lang === 'en' && a.bodyEn?.length ? a.bodyEn : a.bodyZh || []).map(p => `<p>${esc(p)}</p>`).join('');
  document.getElementById('inspect-body').innerHTML =
    `<div class="kicker">RAMBLER DAILY · 檢視</div><h2>${esc(a.headlineEn)}</h2><div class="hzh">${esc(a.headlineZh)}</div><div class="body">${body}</div>`;
  document.getElementById('inspect').hidden = false;
}
document.getElementById('inspect-close').onclick = () => document.getElementById('inspect').hidden = true;
document.getElementById('inspect').addEventListener('click', e => { if (e.target.id === 'inspect') e.target.hidden = true; });
addEventListener('keydown', e => { if (e.key === 'Escape') document.getElementById('inspect').hidden = true; });
addEventListener('resize', () => autofill());

loadIssue().then(d => { issue = d; render(); document.fonts?.ready.then(() => { autofill(); document.documentElement.classList.add('ready'); }); })
  .catch(e => { document.getElementById('paper').textContent = '載入失敗：' + e.message; document.documentElement.classList.add('ready'); });
