/* ── 只有這兩行需要填 ─────────────────────────────
   填好後，全站每一頁會一起生效；留空就不會載入。 */
const GOAT = 'drleechohao'; // GoatCounter 的網站代號：網址是 abc.goatcounter.com 就填 'abc'
const CUSDIS_APP_ID = '';  // Cusdis 留言的 App ID；填入後文章底部才會出現留言區

{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* 手機選單 */
  const btn = $('.menu-btn'), nav = $('#nav');
  if (btn && nav) {
    const set = open => { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); };
    btn.addEventListener('click', () => set(!nav.classList.contains('open')));
    nav.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape') { set(false); } });
  }

  /* 切換語言時留在同一個段落 */
  $$('a.lang').forEach(a => a.addEventListener('click', () => {
    if (location.hash) a.href = a.href.split('#')[0] + location.hash;
  }));

  /* 舊瀏覽器沒有 CSS log()：改由這裡算出森林圖的位置 */
  if (!CSS.supports('left', 'calc(log(2) * 1%)')) {
    const v = (el, n) => parseFloat(getComputedStyle(el).getPropertyValue(n));
    $$('.forest, .fp').forEach(f => f.style.setProperty('--one', Math.log(1 / v(f, '--min')) / Math.log(v(f, '--max') / v(f, '--min'))));
    $$('.est').forEach(e => {
      const lo = v(e, '--min'), k = 100 / Math.log(v(e, '--max') / lo), x = n => Math.log(v(e, n) / lo) * k;
      $('.pt', e).style.left = x('--hr') + '%';
      Object.assign($('.ci', e).style, { left: x('--lo') + '%', width: x('--up') - x('--lo') + '%' });
    });
    $$('.scale i').forEach(i => { i.style.left = Math.log(v(i, '--v') / v(i, '--min')) / Math.log(v(i, '--max') / v(i, '--min')) * 100 + '%'; });
  }

  /* 森林圖捲進畫面時，信賴區間由中心展開一次 */
  if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    const seen = new IntersectionObserver(list => list.forEach(e => {
      if (e.isIntersecting) { e.target.classList.remove('wait'); seen.unobserve(e.target); }
    }), { rootMargin: '0px 0px -18% 0px' });
    $$('.plot').forEach(p => {
      if (p.getBoundingClientRect().top > innerHeight) { p.classList.add('wait'); seen.observe(p); }
    });
  }

  /* 文章目錄：手機先收起來，桌機標出目前讀到的段落 */
  const box = $('.toc');
  if (box && innerWidth <= 1020) box.open = false;
  const toc = $$('.toc a');
  if (toc.length && 'IntersectionObserver' in window) {
    const heads = toc.map(a => document.getElementById(decodeURIComponent(a.hash.slice(1)))).filter(Boolean);
    const mark = () => {
      let cur = heads[0];
      for (const h of heads) if (h.getBoundingClientRect().top < innerHeight * .3) cur = h;
      toc.forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + cur.id));
    };
    addEventListener('scroll', () => requestAnimationFrame(mark), { passive: true });
    mark();
  }

  /* 研究總覽：停在方塊上顯示該篇的提問；按方法名稱，下面的清單只留那一類 */
  const map = $('.map');
  if (map) {
    const say = $('.map-say'), only = $('.only'), items = $$('.asks>li');
    const show = m => {
      let n = 0, name = '';
      items.forEach(i => { i.hidden = !!m && i.dataset.m !== m; if (!i.hidden) n++; });
      $$('.topic').forEach(t => { t.hidden = $$('.asks>li', t).every(i => i.hidden); });
      $$('[data-c]', map).forEach(c => c.classList.toggle('off', !!m && c.dataset.c !== m));
      $$('button', map).forEach(b => {
        const on = b.dataset.m === m;
        b.setAttribute('aria-pressed', on);
        if (on) name = b.textContent;
      });
      only.hidden = !m;
      only.textContent = m ? only.dataset.t.replace('{}', name).replace('{}', n) : '';
      if (m) {
        const all = Object.assign(document.createElement('button'), { type: 'button', textContent: only.dataset.all });
        all.addEventListener('click', () => { show(); $('button', map).focus(); });
        only.append(all);
      }
    };
    $$('.m', map).forEach(s => {
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.m = s.dataset.m; b.innerHTML = s.innerHTML;
      b.setAttribute('aria-pressed', false);
      b.addEventListener('click', () => show(b.getAttribute('aria-pressed') === 'true' ? undefined : b.dataset.m));
      s.replaceWith(b);
    });
    $$('.dot', map).forEach(d => {
      const tell = () => {
        const i = document.getElementById(d.hash.slice(1));
        say.textContent = $('h3', i).textContent;
        say.append(Object.assign(document.createElement('span'), { textContent: d.dataset.j }));
      };
      d.addEventListener('mouseenter', tell); d.addEventListener('focus', tell);
      d.addEventListener('click', () => { if (document.getElementById(d.hash.slice(1)).hidden) show(); });
    });
  }

  /* 獎項與研究計畫的時間軸：停在方塊或橫條上，下方顯示那一項的名稱 */
  $$('.yrs a').forEach(a => {
    const tell = () => {
      const i = document.getElementById(a.hash.slice(1)), say = $('.map-say');
      say.textContent = $('b', i).textContent;
      say.append(Object.assign(document.createElement('span'), { textContent: $('dt', i).textContent }));
    };
    a.addEventListener('mouseenter', tell); a.addEventListener('focus', tell);
  });

  /* 留言 */
  const talk = $('#talk');
  if (talk && CUSDIS_APP_ID) {
    talk.hidden = false;
    $$('.if-talk').forEach(e => { e.hidden = false; });
    $('#cusdis_thread').dataset.appId = CUSDIS_APP_ID;
    document.body.append(Object.assign(document.createElement('script'), { src: 'https://cusdis.com/js/cusdis.es.js', async: true }));
  }

  /* 流量統計（GoatCounter，不用 cookie）：瀏覽次數自動計算，另外記下論文、CV、電子郵件與外部連結的點擊 */
  if (GOAT) {
    $$('a[href]').forEach(a => {
      const u = new URL(a.href, location), doi = u.href.match(/10\.\d{4,9}\/[^?#]+/);
      const name = u.protocol === 'mailto:' ? 'click/email'
        : /\.pdf$/.test(u.pathname) ? 'click/cv'
        : u.host === location.host ? ''
        : doi ? 'click/paper/' + decodeURIComponent(doi[0])
        : 'click/link/' + u.host.replace(/^www\./, '');
      if (name) Object.assign(a.dataset, { goatcounterClick: name, goatcounterTitle: a.textContent.trim().slice(0, 140) });
    });
    const s = Object.assign(document.createElement('script'), { src: 'https://gc.zgo.at/count.js', async: true });
    s.dataset.goatcounter = `https://${GOAT}.goatcounter.com/count`;
    document.body.append(s);
    const fine = $('.foot .fine');
    if (fine) fine.append(Object.assign(document.createElement('span'), {
      textContent: document.documentElement.lang === 'en' ? 'Page views and clicks are counted without cookies and without identifying visitors.' : '本站統計瀏覽與點擊次數，不使用 cookie，也不辨識個人。'
    }));
  }
}
