/* ── 只有這兩行需要填 ─────────────────────────────
   填好後，全站每一頁會一起生效；留空就不會載入。 */
const GA_ID = '';          // Google Analytics 的 Measurement ID，例如 'G-AB12CD34EF'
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

  /* 留言 */
  const talk = $('#talk');
  if (talk && CUSDIS_APP_ID) {
    talk.hidden = false;
    $$('.if-talk').forEach(e => { e.hidden = false; });
    $('#cusdis_thread').dataset.appId = CUSDIS_APP_ID;
    document.body.append(Object.assign(document.createElement('script'), { src: 'https://cusdis.com/js/cusdis.es.js', async: true }));
  }

  /* 流量統計 */
  if (GA_ID) {
    document.head.append(Object.assign(document.createElement('script'), { src: 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID, async: true }));
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', GA_ID);
  }
}
