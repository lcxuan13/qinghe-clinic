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
  // 門診時間頁與看診項目頁：接下來可以掛號的時段
  document.querySelectorAll('[data-slots]').forEach(el => {
    const service = el.dataset.service ? `service=${el.dataset.service}&` : '';
    el.innerHTML = sessions(+el.dataset.slots).map(x => `<a href="appointment.html?${service}s=${x.key}"><b>${x.date}（${x.wd}）${x.half}</b>${x.doc}醫師</a>`).join('');
  });
  return { esc, days, sessions, load, save, clear, rows };
})();

// 選單：手機側滑由 CSS 的 checkbox 控制，這裡只補鍵盤操作與電腦版點擊展開
{
  const nav = document.getElementById('nav'), menu = document.getElementById('menu');
  const drops = [...nav.querySelectorAll('.drop')];
  const set = (d, on) => { d.classList.toggle('open', on); d.querySelector('button').setAttribute('aria-expanded', on); };
  const closeAll = except => drops.forEach(d => d !== except && set(d, false));
  drops.forEach(d => {
    d.querySelector('button').addEventListener('click', () => { closeAll(d); set(d, !d.classList.contains('open')); });
    d.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') closeAll(d); });
  });
  // 手機選單的細項一直展開，分組名稱不需要能按
  const small = matchMedia('(max-width: 1000px)');
  const fit = () => { drops.forEach(d => { d.querySelector('button').disabled = small.matches; }); if (!small.matches) menu.checked = false; };
  small.addEventListener('change', fit); fit();
  nav.addEventListener('click', e => { if (e.target.closest('a')) { menu.checked = false; closeAll(); } });
  document.addEventListener('click', e => { if (!e.target.closest('.drop')) closeAll(); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const open = drops.find(d => d.classList.contains('open'));
    if (open) { set(open, false); open.querySelector('button').focus(); } else if (menu.checked) { menu.checked = false; menu.focus(); }
  });
  // 從上一頁回來時，瀏覽器可能記得選單是開的
  addEventListener('pageshow', () => { menu.checked = false; });
  document.querySelectorAll('.sidebar a').forEach(l => { if (location.search && l.href === location.href.split('#')[0]) { document.querySelector('.sidebar [aria-current]')?.removeAttribute('aria-current'); l.setAttribute('aria-current', 'page'); } });
}

// 班表：手機先滑到今天；可以只看一位醫師
document.querySelectorAll('.scroll').forEach(box => {
  const today = box.querySelector('thead .is-today');
  if (today) box.scrollLeft = today.offsetLeft - box.querySelector('th').offsetWidth;
});
document.getElementById('pick')?.addEventListener('change', e => {
  document.querySelectorAll('.week td').forEach(td => td.classList.toggle('dim', !!e.target.value && !td.textContent.includes(e.target.value)));
});

// 捲動淡入：只處理還沒進畫面的區塊；沒有 JavaScript 或設定減少動態時，內容直接顯示
if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const io = new IntersectionObserver(list => list.forEach(({ target: t, isIntersecting }) => {
    if (!isIntersecting) return;
    io.unobserve(t);
    if (t.matches('.week')) return t.classList.add('drawn');
    // 快速滑過、已經在上方的區塊直接顯示
    document.querySelectorAll('.fx:not(.seen)').forEach(x => { if (x !== t && x.getBoundingClientRect().bottom < 0) { io.unobserve(x); x.classList.remove('fx'); } });
    t.classList.add('seen');
    t.addEventListener('transitionend', () => { t.classList.remove('fx', 'seen'); t.style.removeProperty('--d'); }, { once: true });
  }), { rootMargin: '0px 0px -8% 0px' });
  const blocks = '.sec > h2, .sec > .scroll, .split:not(.flip) > div h2, .flip > div:not(.shot) > *, .shot img, .items div, .news li, .duo > div > p, .duo > img, .docs > div, .posts > article, .prose > *';
  document.querySelectorAll(blocks).forEach(el => {
    if (el.closest('details, dialog') || el.getBoundingClientRect().top < innerHeight) return;
    const same = [...el.parentElement.children].filter(x => x.matches(blocks));
    el.style.setProperty('--d', Math.min(same.indexOf(el), 6) * .08 + 's');
    el.classList.add('fx');
    io.observe(el);
  });
  document.querySelectorAll('.week').forEach(w => { w.classList.add('wait'); io.observe(w); });
}
