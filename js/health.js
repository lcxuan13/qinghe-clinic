// 衛教頁：?slug= 顯示單篇，否則顯示可篩選的列表
{
  const { esc } = Clinic;
  const $ = id => document.getElementById(id);
  const q = new URLSearchParams(location.search);
  const slug = q.get('slug');
  const a = DATA.articles.find(x => x.slug === slug);

  $('others').innerHTML = DATA.articles.filter(x => x !== a).map(x => `<li><a href="health.html?slug=${x.slug}">${esc(x.title)}</a></li>`).join('');

  if (slug) {
    $('browse').hidden = true;
    $('article').hidden = false;
    if (a) {
      // 內文的 [1] 轉成連到文末參考資料的上標
      const cite = p => esc(p).replace(/\[(\d+)\]/g, '<sup><a href="#ref$1" aria-label="參考資料 $1">[$1]</a></sup>');
      document.title = `${a.title}｜青禾家醫診所`;
      $('title').textContent = a.title;
      $('intro').textContent = `${a.category}，更新於 ${a.date}`;
      $('article').innerHTML = `<div class="read">${a.body.map(p => `<p>${cite(p)}</p>`).join('')}
        <h2>參考資料</h2><ol class="refs">${a.refs.map((r, i) => `<li id="ref${i + 1}">${esc(r.text)} <a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">查看原文</a></li>`).join('')}</ol>
        <p>有想問的，可以先寫在<a href="slip.html?topic=${a.topic}">看診單</a>上，看診時拿給醫師看。</p></div>`;
    } else {
      $('title').textContent = '找不到這篇文章';
      $('intro').textContent = '';
      $('article').innerHTML = '<a class="btn" href="health.html">看全部文章</a>';
    }
  } else {
    $('others-box').hidden = true;
    const cats = ['全部', '預防保健', '慢性病管理', '生活健康'];
    const first = cats.includes(q.get('category')) ? q.get('category') : '全部';
    $('cats').innerHTML = cats.map(c => `<label class="opt"><input type="radio" name="cat" value="${c}"${c === first ? ' checked' : ''}><span>${c}</span></label>`).join('');
    const draw = () => {
      const cat = document.querySelector('[name=cat]:checked').value, term = $('search').value.trim().toLowerCase();
      const list = DATA.articles.filter(x => (cat === '全部' || x.category === cat) && `${x.title}${x.excerpt}${x.category}`.toLowerCase().includes(term));
      $('count').textContent = list.length ? `${list.length} 篇` : '沒有符合的文章，換個關鍵字試試。';
      document.querySelector('.arts').hidden = !list.length;
      $('list').innerHTML = list.map(x => `<tr><td><h2><a href="health.html?slug=${x.slug}">${esc(x.title)}</a></h2><p>${esc(x.excerpt)}</p></td><td data-label="分類">${esc(x.category)}</td><td data-label="參考資料">${x.refs.length} 筆</td></tr>`).join('');
    };
    $('browse').addEventListener('input', draw);
    draw();
  }
}
