// 看診單：填寫後，要帶的東西和給家人的訊息會跟著變
{
  const { esc } = Clinic;
  const $ = id => document.getElementById(id);
  const form = $('s0');
  const state = Clinic.load();
  const wanted = new URLSearchParams(location.search).get('topic');
  if (DATA.topics.some(t => t.id === wanted)) state.topic = wanted;

  $('topics').innerHTML = DATA.topics.map(t => `<label class="opt"><input type="radio" name="topic" value="${t.id}"><span>${t.say}</span></label>`).join('');
  const fill = () => ['topic', 'since', 'trend', 'meds', 'allergy', 'ask'].forEach(k => { form.elements[k].value = state[k] || ''; });

  const message = () => {
    const t = DATA.topics.find(x => x.id === state.topic);
    const s = Clinic.sessions(1)[0];
    return `我想去青禾家醫診所${t ? `看「${t.say}」` : '看醫師'}。\n最近一診是 ${s.text}。\n${state.meds?.startsWith('有') ? '出門前提醒我帶健保卡和藥袋。' : '出門前提醒我帶健保卡。'}\n另外想問你：家裡有人有高血壓、糖尿病或心臟病嗎？大概幾歲發現的？醫師可能會問。`;
  };

  let lastMessage = '';
  const draw = () => {
    const t = DATA.topics.find(x => x.id === state.topic);
    const service = DATA.services.find(x => x.id === (t?.service || 'general'));
    $('f-since').hidden = $('f-trend').hidden = !!t?.plain;
    $('hints').innerHTML = (t || DATA.topics[0]).asks.map(q => `<button type="button">${q}</button>`).join('');
    const bring = ['健保卡', state.meds?.startsWith('有') && !(t && service.prepare.includes('藥袋')) ? '所有正在吃的藥，連藥袋一起帶' : null, t ? service.prepare : '記下最近身體的變化，以及正在使用的藥物。'].filter(Boolean);
    if ($('bring').dataset.v !== bring.join()) {
      $('bring').dataset.v = bring.join();
      $('bring').innerHTML = bring.map((b, i) => `<label for="b${i}"><input type="checkbox" id="b${i}">${b}</label>`).join('');
    }
    // 家人訊息若被手動改過就不再覆寫
    if ($('msg').value === lastMessage) $('msg').value = lastMessage = message();
    $('open').hidden = !Clinic.rows(state).length;
  };

  $('next').innerHTML = Clinic.sessions(3).map(s => `<a href="appointment.html?s=${s.key}"><b>${s.date}（${s.wd}）${s.half}</b>${s.doc}醫師</a>`).join('');

  form.addEventListener('input', () => {
    Object.assign(state, Object.fromEntries(new FormData(form)));
    Clinic.save(state); draw();
  });
  form.addEventListener('submit', e => e.preventDefault());
  $('hints').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const a = form.elements.ask;
    if (!a.value.includes(b.textContent)) a.value = a.value.trim() ? `${a.value.trim()}\n${b.textContent}` : b.textContent;
    form.dispatchEvent(new Event('input')); a.focus();
  });
  $('clear').addEventListener('click', () => {
    Object.keys(state).forEach(k => delete state[k]);
    $('tip').textContent = ''; Clinic.clear(); fill(); lastMessage = $('msg').value; draw();
  });

  // 照醫師問診的順序：主訴與病程、想問的事、用藥、過敏；沒填的要講明
  const forDoctor = () => {
    const r = Object.fromEntries(Clinic.rows(state));
    if (!Object.keys(r).length) return null;
    const course = [r['開始時間'], r['這陣子']].filter(Boolean).join('，');
    const main = r['我想看的是'] ? r['我想看的是'] + (course && `（${course}）`) : course;
    const blank = '未填，請當面確認';
    return [['主要問題', main], ['最想問醫師', r['最想問醫師']], ['正在吃的藥', r['正在吃的藥'] || blank], ['過敏', r['過敏'] || blank]].filter(x => x[1]);
  };
  const need = () => { $('tip').textContent = '先選一項，或寫下一個想問的問題。'; };
  const present = () => {
    const rows = forDoctor();
    if (!rows) return need();
    $('tip').textContent = '';
    $('show-rows').innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('');
    $('show').showModal();
    $('show').scrollTop = 0;
  };
  $('do-show').addEventListener('click', present);
  $('open').addEventListener('click', present);

  // 直接在瀏覽器裡畫成圖片，不經過伺服器
  const picture = async rows => {
    const W = 1080, P = 80, c = document.createElement('canvas'), x = c.getContext('2d');
    const font = (w, s) => `${w} ${s}px "Noto Sans TC", "Microsoft JhengHei", "PingFang TC", sans-serif`;
    const all = `看診單青禾家醫診所${rows.flat().join('')}`;
    await Promise.all([document.fonts.load(font(700, 50), all), document.fonts.load(font(500, 50), all)]).catch(() => {});
    const wrap = text => text.split('\n').flatMap(line => {
      const lines = ['']; x.font = font(500, 50);
      for (const ch of line) {
        if (x.measureText(lines[lines.length - 1] + ch).width > W - P * 2) lines.push('');
        lines[lines.length - 1] += ch;
      }
      return lines;
    });
    const blocks = rows.map(([k, v]) => [k, wrap(v)]);
    c.width = W;
    c.height = 290 + blocks.reduce((h, [, l]) => h + 110 + l.length * 72, 0);
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, c.height);
    x.fillStyle = '#30302e'; x.font = font(700, 72); x.fillText('看診單', P, 140);
    x.fillStyle = '#746d63'; x.font = font(500, 34); x.fillText(`青禾家醫診所，${new Date().toLocaleDateString('zh-TW')}`, P, 200);
    let y = 240;
    for (const [k, lines] of blocks) {
      x.fillStyle = '#c5a878'; x.fillRect(P, y, W - P * 2, 3);
      x.fillStyle = '#746d63'; x.font = font(700, 34); x.fillText(k, P, y + 52);
      x.fillStyle = '#30302e'; x.font = font(500, 50);
      lines.forEach((l, i) => x.fillText(l, P, y + 116 + i * 72));
      y += 110 + lines.length * 72;
    }
    return new Promise(r => c.toBlob(r, 'image/png'));
  };
  const saveImage = async () => {
    const rows = forDoctor();
    if (!rows) return need();
    const blob = await picture(rows);
    const file = new File([blob], '看診單.png', { type: 'image/png' });
    // 手機叫出分享選單（存相簿、傳 LINE）；電腦直接下載
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file] }); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    $('tip').textContent = '圖片已下載，傳到手機就能帶去看診。';
  };
  $('do-image').addEventListener('click', saveImage);
  $('do-copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('msg').value); $('copied').textContent = '已複製，貼到家人的對話就可以了。'; }
    catch { $('msg').select(); $('copied').textContent = '文字已選取，請按複製。'; }
  });

  const sheets = [0, 1, 2].map(i => $(`s${i}`));
  const tabs = [...document.querySelectorAll('.tabs button')];
  const show = n => sheets.forEach((s, i) => {
    s.inert = i !== n;
    tabs[i].setAttribute('aria-pressed', i === n);
  });
  tabs.forEach((b, i) => b.addEventListener('click', () => show(i)));

  fill(); show(0); draw();
}
