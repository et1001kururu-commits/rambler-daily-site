// 資料來源：GAS Web App（公開唯讀）→ 失敗退回靜態範例/快照。
// 寫入 token 永遠不放前端；發布由 Muse 端帶 token POST 到 GAS。
export async function loadIssue() {
  const q = new URLSearchParams(location.search);
  const api = q.get('api') || window.RAMBLER_CONFIG?.apiUrl || '';
  const date = q.get('date') || '';
  if (api) {
    const url = api + (api.includes('?') ? '&' : '?') + (date ? 'action=issue&date=' + encodeURIComponent(date) : 'action=latest');
    const r = await fetch(url);
    if (!r.ok) throw new Error('API ' + r.status);
    const j = await r.json();
    if (!j.ok) throw new Error(j.error || 'API error');
    return j.data;
  }
  const r = await fetch(window.RAMBLER_CONFIG.fallbackUrl);
  if (!r.ok) throw new Error('fallback ' + r.status);
  return r.json();
}
