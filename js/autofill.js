// 自動補位：偵測空位 → 先放大字級 → 再補行距。不拉字距、不加字、不裁字。
export function detectGaps(root = document) {
  return [...root.querySelectorAll('article.slot .body')].map(el => {
    const box = el.parentElement.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const gapPx = Math.round((box.bottom - r.bottom) * 10) / 10;
    return { id: el.closest('article')?.dataset.id, gapPx, fontPx: parseFloat(getComputedStyle(el).fontSize),
      lineHeight: parseFloat(getComputedStyle(el).lineHeight), status: gapPx > 3 ? '有空位' : '滿' };
  });
}
export function autofill(root = document) {
  for (const el of root.querySelectorAll('article.slot .body')) {
    const avail = el.parentElement.clientHeight - el.offsetTop;
    if (avail <= 0) continue;
    // 第一段：行距守 1.42，二分搜尋排得完的最大字級
    let lo = 11, hi = 22, best = 11;
    el.style.lineHeight = '1.42';
    for (let i = 0; i < 18; i++) {
      const mid = (lo + hi) / 2; el.style.fontSize = mid + 'px';
      if (el.scrollHeight <= avail) { best = mid; lo = mid; } else hi = mid;
    }
    el.style.fontSize = best + 'px';
    // 第二段：字級定案，行距補剩餘空白（上限 2.12 防散）
    let llo = 1.42, lhi = 2.12, lbest = 1.42;
    for (let i = 0; i < 16; i++) {
      const mid = (llo + lhi) / 2; el.style.lineHeight = String(mid);
      if (el.scrollHeight <= avail) { lbest = mid; llo = mid; } else lhi = mid;
    }
    el.style.lineHeight = String(lbest);
  }
  window.__gapReport = detectGaps(root);
  return window.__gapReport;
}
window.detectGaps = detectGaps;
