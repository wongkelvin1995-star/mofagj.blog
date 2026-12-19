/* 魔法工具 Magic Tools — 轻量交互（正文内容全部在 HTML 中，JS 只做增强） */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // 移动端菜单
  var btn = $('.menu-btn'), nav = $('#site-nav');
  if (btn && nav) btn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  // 阅读进度
  var bar = $('.progress'), article = $('.prose');
  if (bar && article) {
    var onScroll = function () {
      var r = article.getBoundingClientRect();
      var total = article.offsetHeight - window.innerHeight;
      var p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1;
      bar.style.width = (p * 100).toFixed(1) + '%';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // 目录高亮
  var tocLinks = $$('.toc a, .dossier-nav a');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var map = {};
    tocLinks.forEach(function (a) { map[decodeURIComponent(a.getAttribute('href').slice(1))] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && map[e.target.id]) {
          tocLinks.forEach(function (a) { a.classList.remove('active'); });
          map[e.target.id].classList.add('active');
        }
      });
    }, { rootMargin: '-80px 0px -70% 0px' });
    Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }

  // 品牌筛选
  var filter = $('.filter-bar');
  if (filter) {
    filter.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      $$('button', filter).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      var tag = b.getAttribute('data-tag');
      var shown = 0;
      $$('.bento .bcard').forEach(function (c) {
        var ok = tag === 'all' || (c.getAttribute('data-tags') || '').split('|').indexOf(tag) > -1;
        c.hidden = !ok; if (ok) shown++;
      });
      var out = $('#filter-count'); if (out) out.textContent = '显示 ' + shown + ' 家';
    });
  }

  // 复制优惠码
  $$('.copy-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var code = b.getAttribute('data-code');
      var done = function () { b.textContent = '已复制'; setTimeout(function () { b.textContent = '复制优惠码'; }, 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(code).then(done, done); else done();
    });
  });

  // 站内搜索：/search/?q=
  var form = $('#search-form'), list = $('#search-results');
  if (form && list) {
    var input = $('input', form), status = $('#search-status');
    var index = null;
    var norm = function (s) { return (s || '').toLowerCase().replace(/\s+/g, ''); };
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var run = function (q) {
      var nq = norm(q);
      if (!nq) { list.innerHTML = ''; status.textContent = '输入关键词，例如：魔法机场、Clash、灵动云、优惠码。'; return; }
      var terms = q.toLowerCase().split(/\s+/).filter(Boolean);
      var res = index.map(function (it) {
        var t = norm(it.t), k = norm(it.k), d = norm(it.d), x = norm(it.x);
        var score = 0;
        terms.forEach(function (term) {
          var n = norm(term);
          if (t.indexOf(n) > -1) score += 10;
          if (k.indexOf(n) > -1) score += 6;
          if (d.indexOf(n) > -1) score += 3;
          if (x.indexOf(n) > -1) score += 1;
        });
        return { it: it, s: score };
      }).filter(function (r) { return r.s > 0; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 30);
      status.textContent = res.length ? '找到 ' + res.length + ' 条与「' + q + '」相关的结果' : '没有找到与「' + q + '」相关的内容，换个关键词试试。';
      list.innerHTML = res.map(function (r) {
        return '<li><a href="' + esc(r.it.u) + '"><small>' + esc(r.it.c) + '</small><b>' + esc(r.it.t) + '</b><span>' + esc(r.it.d) + '</span></a></li>';
      }).join('');
    };
    var q0 = new URLSearchParams(location.search).get('q') || '';
    input.value = q0;
    fetch('/search-index.json').then(function (r) { return r.json(); }).then(function (data) {
      index = data; run(q0);
      input.addEventListener('input', function () { run(input.value); });
    }).catch(function () { status.textContent = '搜索索引加载失败，请稍后重试。'; });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      history.replaceState(null, '', '/search/?q=' + encodeURIComponent(input.value));
      if (index) run(input.value);
    });
  }
})();
