// 預約頁：只列出真的有開診的時段，所以不會選到休診日（示範，不送出資料）
{
  const { esc } = Clinic;
  const $ = id => document.getElementById(id);
  const form = $('book');
  const q = new URLSearchParams(location.search);
  const slip = Clinic.load();

  const cell = s => s ? `<label class="opt"><input type="radio" name="slot" value="${s.key}" data-text="${s.text}"><span>${s.half}<br>${s.doc}</span></label>` : '<em>無</em>';
  $('days').innerHTML = Clinic.days(8).map(d => `<div class="day"><b>${d.date}（${d.wd}）${d.today ? '<small>今天</small>' : ''}</b>${d.am || d.pm ? cell(d.am) + cell(d.pm) : `<em style="grid-column:2/-1">${d.holiday || (d.wd === '日' ? '週日' : '今天門診已結束')}${d.holiday || d.wd === '日' ? '休診' : ''}</em>`}</div>`).join('');
  const pre = [...form.querySelectorAll('[name=slot]')].find(r => r.value === q.get('s'));
  if (pre) pre.checked = true;

  const topic = DATA.topics.find(t => t.id === slip.topic);
  form.elements.service.innerHTML = '<option value="">請選擇</option>' + DATA.services.map(s => `<option value="${s.id}">${s.title}</option>`).join('');
  const want = q.get('service') || topic?.service;
  if (DATA.services.some(s => s.id === want)) form.elements.service.value = want;

  const rows = Clinic.rows(slip);
  $('copy').innerHTML = rows.length
    ? `<h2>你的看診單</h2><dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl><a class="btn line" href="slip.html">修改</a>`
    : '<h2>看診單</h2><p>有想問醫師的事，可以先<a href="slip.html">寫在看診單</a>上。不寫也可以直接預約。</p>';

  const fail = (id, field, text) => { $(id).textContent = text; field?.setAttribute('aria-invalid', 'true'); return field; };
  form.addEventListener('submit', e => {
    e.preventDefault();
    form.querySelectorAll('.err').forEach(x => { x.textContent = ''; });
    form.querySelectorAll('[aria-invalid]').forEach(x => x.removeAttribute('aria-invalid'));
    $('done').hidden = true;
    const { name, phone, service, agree } = form.elements;
    const slot = form.querySelector('[name=slot]:checked');
    const bad = [];
    if (!slot) { fail('e-slot', null, '請選一個時段。'); bad.push(form.querySelector('[name=slot]')); }
    if (!service.value) bad.push(fail('e-service', service, '請選擇想看的項目。'));
    if (name.value.trim().length < 2) bad.push(fail('e-name', name, '請填至少 2 個字的稱呼。'));
    if (!/^(09\d{8}|0\d{8,9}|\+8869\d{8})$/.test(phone.value.replace(/[\s-]/g, ''))) bad.push(fail('e-phone', phone, '電話格式不對，例如 0912-345-678。'));
    if (!agree.checked) { fail('e-agree', null, '請先勾選確認。'); bad.push(agree); }
    if (bad.length) { bad[0].focus(); return; }
    $('done').innerHTML = `<strong>${slot.dataset.text}</strong><p>示範完成，但沒有真的預約。這個表單不會傳送或保存你填的資料。</p>`;
    $('done').hidden = false;
    $('done').scrollIntoView({ block: 'center' });
  });
}
