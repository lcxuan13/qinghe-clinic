// 各頁共用：門診時段推算、看診單暫存、今日班表標示
const Clinic = (() => {
  const WD = '日一二三四五六';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  // 以台北時間為準，在國外打開網站也不會算錯
  const now = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Taipei' }));
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  // 從今天起往後 n 天；看完的時段與休診回傳 null
  const days = n => Array.from({ length: n }, (_, i) => {
    const t = now();
    const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() + i);
    const holiday = DATA.holidays[iso(d)];
    const make = half => {
      const doc = !holiday && DATA.schedule[half][d.getDay()];
      // 看診結束前 30 分鐘停止掛號
      if (!doc || (i === 0 && t.getHours() * 60 + t.getMinutes() >= DATA.hours[half][1] * 60 - 30)) return null;
      const name = half === 'am' ? '上午' : '下午';
      return { key: `${iso(d)}-${half}`, half: name, doc, date: `${d.getMonth() + 1}/${d.getDate()}`, wd: WD[d.getDay()], text: `${d.getMonth() + 1}/${d.getDate()}（${WD[d.getDay()]}）${name}，${doc}醫師` };
    };
    return { iso: iso(d), date: `${d.getMonth() + 1}/${d.getDate()}`, wd: WD[d.getDay()], today: i === 0, holiday, am: make('am'), pm: make('pm') };
  });
  const sessions = n => days(14).flatMap(d => [d.am, d.pm]).filter(Boolean).slice(0, n);

  // 看診單只存在這台裝置，不會上傳；最後修改 14 天後自動刪除
  const KEEP = 14 * 864e5;
  const clear = () => { try { localStorage.removeItem('slip'); } catch { /* 無痕模式可能不給寫 */ } };
  const load = () => {
    try {
      const { at, slip } = JSON.parse(localStorage.getItem('slip')) || {};
      if (slip && Date.now() - at < KEEP) return slip;
      clear();
    } catch { clear(); }
    return {};
  };
  const save = slip => { try { localStorage.setItem('slip', JSON.stringify({ at: Date.now(), slip })); } catch { /* 同上 */ } };
  // 看診單轉成「欄位、內容」，出示畫面、圖片與預約頁共用
  const rows = s => {
    const t = DATA.topics.find(x => x.id === s.topic);
    return [['我想看的是', t?.say], ['開始時間', !t?.plain && s.since], ['這陣子', !t?.plain && s.trend], ['正在吃的藥', s.meds], ['過敏', s.allergy], ['最想問醫師', s.ask]].filter(r => r[1]);
  };

  const t = now(), day = t.getDay();
  // 班表標上這一週的日期與假日；週日看到的是下一週
  document.querySelectorAll('.week [data-d]').forEach(el => {
    const wd = +el.dataset.d, d = new Date(t.getFullYear(), t.getMonth(), t.getDate() - (day || 0) + (wd || 7));
    const holiday = DATA.holidays[iso(d)];
    if (el.tagName === 'TH') el.insertAdjacentHTML('beforeend', `<small>${d.getMonth() + 1}/${d.getDate()}</small>`);
    else if (holiday) { el.textContent = `${holiday}\n休診`; el.className = 'off'; }
    if (iso(d) === iso(t)) el.classList.add('is-today');
  });
  const box = document.getElementById('today');
  if (box) {
    const h = t.getHours(), holiday = DATA.holidays[iso(t)];
    // 今天還沒結束的診，第一個就是正在看或接下來要看的
    const left = holiday ? [] : ['am', 'pm'].map(k => ({ doc: DATA.schedule[k][day], start: DATA.hours[k][0], end: DATA.hours[k][1] })).filter(s => s.doc && h < s.end);
    const [first, second] = left;
    let text = '今天門診已結束', more = `下一診：${sessions(1)[0].text}`;
    if (holiday) text = `今天休診（${holiday}）`;
    else if (day === 0) text = '今天週日休診';
    else if (first) {
      text = h >= first.start ? `現在看診：${first.doc}醫師` : `今天 ${first.start}:00 開診，${first.doc}醫師`;
      more = `看到 ${first.end}:00，掛號到 ${first.end - 1}:30${second ? `\n下午 ${second.start}:00 起，${second.doc}醫師` : ''}`;
    }
    box.querySelector('strong').textContent = text;
    box.querySelector('span').textContent = more;
  }
  return { esc, days, sessions, load, save, clear, rows };
})();

// 上方選單：電腦滑過或點擊展開細項，手機先開選單再點擊展開
{
  const nav = document.getElementById('nav'), burger = document.querySelector('.burger');
  const drops = [...nav.querySelectorAll('.drop')];
  const set = (d, on) => { d.classList.toggle('open', on); d.querySelector('button').setAttribute('aria-expanded', on); };
  const closeAll = except => drops.forEach(d => d !== except && set(d, false));
  const menu = on => { nav.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); if (!on) closeAll(); };
  drops.forEach(d => {
    d.querySelector('button').addEventListener('click', () => { closeAll(d); set(d, !d.classList.contains('open')); });
    d.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') closeAll(d); });
  });
  burger.addEventListener('click', () => menu(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
  document.addEventListener('click', e => { if (!e.target.closest('.top')) menu(false); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const open = drops.find(d => d.classList.contains('open'));
    if (open) { set(open, false); open.querySelector('button').focus(); } else if (nav.classList.contains('open')) { menu(false); burger.focus(); }
  });
}

// 跑馬燈暫停
{
  const b = document.getElementById('pause');
  b?.addEventListener('click', () => { b.textContent = b.parentElement.classList.toggle('still') ? '播放' : '暫停'; });
}
