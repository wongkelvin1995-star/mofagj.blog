'use strict';
const { SITE, DISCLOSURE, SOURCE_NOTE, ORDER_NOTE, LEGAL_NOTE, CATS, ORG, COLLECTION_LINKS, esc, abs, yuan, gbText, textOnly, logo, monogram, affButton, crumbs, breadcrumbSchema, layout } = require('./core');
const { PRICE_FIELDS } = require('../data/parse-brands');
const { brandFacts } = require('./content');

/* 文章编号顺序（与关键词规划表一致） */
const ARTICLE_ORDER = ['what-is-magic-internet', 'how-to-choose-magic-tools', 'magic-internet-faq', 'magic-ladder-recommend', 'how-to-choose-magic-ladder', 'multi-device-ladder-guide', 'what-is-magic-airport', 'magic-airport-recommend', 'magic-airport-plan-guide', 'what-is-magic-vpn', 'magic-vpn-guide', 'clash-mihomo-guide', 'shadowrocket-guide', 'v2rayn-guide', 'speedtest-archive-2026', 'how-to-read-node-latency'];

const page = (o) => ({ ...o, html: layout(o) });

/* ---------- 共用小组件 ---------- */
function postCard(a, cls = '') {
  if (!a) return '';
  const c = CATS[a.meta.category];
  return `<a class="post-card ${cls}" href="${a.url}"><span class="kicker">${esc(c ? c.name : '')}</span><h3>${esc(a.meta.h1)}</h3><p>${esc(a.meta.summary)}</p><span class="meta"><span>${esc(a.meta.updated)}</span><span>约 ${a.meta.readingMinutes || Math.ceil(a.words / 450)} 分钟</span></span></a>`;
}
function topicList(items) {
  // items: [[url, title, sub]]
  return `<ul class="topic-list">${items.map(([u, t, s], i) => `<li><a href="${u}"><span class="i">${String(i + 1).padStart(2, '0')}</span><span><b>${esc(t)}</b><small>${esc(s)}</small></span><span class="go" aria-hidden="true">→</span></a></li>`).join('')}</ul>`;
}
function articleLink(ctx, slug, sub) {
  const a = ctx.art[slug];
  return a ? [a.url, a.meta.h1, sub || a.meta.summary] : null;
}
/** 其他收录品牌：紧凑链接网格（只链到本站资料页） */
function otherBrandGrid(list) {
  return `<ul class="other-brands">${list.map((b) => `<li><a href="/brands/${b.slug}/"><span class="no">${String(b.rank).padStart(2, '0')}</span><b>${esc(b.display)}</b><small>月付 ${yuan(b.minMonthly)} 起 · 最高 ${gbText(b.maxGb)}/月</small></a></li>`).join('')}</ul>`;
}
/** 按需求找机场：筛选专题入口 */
function needGrid(ctx) {
  return `<div class="need-grid">${Object.entries(COLLECTIONS).map(([key, c]) => `<a class="need" href="/brands/${key}/"><b>${esc(c.nav)}</b><span>${ctx.brands.filter(c.filter).length} 家 · ${esc(c.short)}</span></a>`).join('')}<a class="need" href="/coupons/"><b>机场优惠码汇总</b><span>${ctx.brands.length} 家 · 优惠码、折扣与适用套餐</span></a></div>`;
}
function rankList(ctx, compact, list = ctx.featured) {
  return `<div class="rank-list">${list.map((b) => `<div class="rank-item"><span class="rank-no">${String(b.rank).padStart(2, '0')}</span><div><h3><a href="/brands/${b.slug}/">${esc(b.display)}</a>${b.speedtestPending ? '<span class="chip chip-warn">测速图待补充</span>' : b.hasSpeedtest ? '<span class="chip chip-ok">有实测图</span>' : ''}</h3><p>${esc(compact ? `月付 ${yuan(b.minMonthly)} 起 · 最高 ${gbText(b.maxGb)}/月${b.protocol ? ' · ' + b.protocol : ''}` : b.positioning)}</p></div><div class="rank-actions"><a class="btn btn-ghost" href="/brands/${b.slug}/">查看品牌详细资料</a>${affButton(b, '访问品牌官方入口')}</div></div>`).join('')}</div><p class="order-note">${esc(ORDER_NOTE)}</p>`;
}
function pageHero(cr, kicker, h1, lead) {
  return `<section class="page-hero"><div class="wrap">${crumbs(cr)}<span class="kicker">${esc(kicker)}</span><h1>${esc(h1)}</h1><p>${lead}</p></div></section>`;
}
function hubHero(cr, kicker, h1, lead) {
  return `<section class="hub-hero"><div class="wrap">${crumbs(cr)}<span class="kicker" style="color:var(--cyan)">${esc(kicker)}</span><h1>${esc(h1)}</h1><p>${lead}</p></div></section>`;
}
const webPage = (path, name, description, extra = {}) => ({ '@type': 'WebPage', '@id': abs(path) + '#page', url: abs(path), name, description, inLanguage: 'zh-CN', isPartOf: { '@id': SITE.url + '/#website' }, ...extra });
const WEBSITE = { '@type': 'WebSite', '@id': SITE.url + '/#website', url: SITE.url + '/', name: '魔法工具 Magic Tools', alternateName: 'mofagj.blog', inLanguage: 'zh-CN', publisher: { '@id': SITE.url + '/#org' }, potentialAction: { '@type': 'SearchAction', target: { '@type': 'EntryPoint', urlTemplate: SITE.url + '/search/?q={search_term_string}' }, 'query-input': 'required name=search_term_string' } };

/* =========================================================
   首页
   ========================================================= */
function home(ctx) {
  const A = (s) => ctx.art[s];
  const latest = ctx.articles.slice(0, 6);
  const tl = ctx.speed.latency;
  const body = `
<section class="portal" aria-labelledby="hero-title"><div class="wrap">
<div class="portal-grid">
<div>
<span class="kicker">MAGIC TOOLS · 魔法工具知识门户</span>
<h1 id="hero-title">探索魔法上网世界</h1>
<p class="portal-sub">魔法工具知识百科、魔法梯子使用指南、魔法机场品牌资料与 VPN 选购资讯。</p>
<p class="portal-intro">魔法工具整理魔法上网的基础概念、客户端教程、34 家机场品牌（其中 21 家为站长首推）的套餐资料与优惠码，以及品牌站长提供的节点测速记录。每条品牌资料都标注来源与核实日期，测速数据注明测试时段与统计口径。</p>
<form class="search-box" action="/search/" method="get" role="search"><label class="sr-only" for="hero-q">搜索文章、关键词或品牌</label><input id="hero-q" name="q" type="search" placeholder="搜索：魔法机场、Clash、灵动云、优惠码…" autocomplete="off"><button class="btn btn-primary" type="submit">搜索</button></form>
<div class="hot"><span>热门：</span><a href="/magic-airport/">魔法机场</a><a href="/magic-ladder/">魔法梯子</a><a href="/magic-vpn/">魔法 VPN</a><a href="/articles/clash-mihomo-guide/">Clash 教程</a><a href="/speedtest/">节点延迟</a><a href="/articles/magic-airport-plan-guide/">套餐比较</a></div>
</div>
<div class="portal-visual" aria-hidden="true">
<div class="ring ring-1"></div><div class="ring ring-2"></div><div class="ring ring-3"></div>
<div class="ring-core">${logo(64)}</div>
<span class="orbit-tag" style="top:6%;left:-4%">魔法上网</span>
<span class="orbit-tag" style="top:30%;right:-2%">魔法机场</span>
<span class="orbit-tag" style="bottom:16%;left:-6%">客户端教程</span>
<span class="orbit-tag" style="bottom:2%;right:4%">节点实测</span>
</div>
</div>
<nav class="portal-cats" aria-label="魔法工具分类入口">
<a class="portal-cat" href="/magic-internet/"><b>魔法上网</b><span>概念、原理与常见问题</span></a>
<a class="portal-cat" href="/magic-ladder/"><b>魔法梯子</b><span>选择、客户端与多设备</span></a>
<a class="portal-cat" href="/magic-airport/"><b>魔法机场</b><span>线路、倍率与套餐</span></a>
<a class="portal-cat" href="/magic-vpn/"><b>魔法 VPN</b><span>VPN 与机场的区别</span></a>
<a class="portal-cat" href="/brands/"><b>品牌资料库</b><span>34 家品牌档案</span></a>
</nav>
</div></section>

<section class="section" aria-labelledby="h-know"><div class="wrap">
<div class="section-head"><div><span class="section-num">02</span><h2 id="h-know">魔法上网知识中心</h2><p>从"什么是魔法上网"到连接排障与隐私安全，按主题分成五组基础知识，新手可以按顺序读。</p></div><a class="more" href="/knowledge/">进入知识百科 →</a></div>
<div class="know-grid">
${[
  ['01', '魔法上网基础知识', '代理、节点、订阅、客户端分别是什么，它们怎样配合工作。', A('what-is-magic-internet')],
  ['02', '魔法工具使用指南', '按预算、设备数量和每月流量，判断该选哪类工具与套餐。', A('how-to-choose-magic-tools')],
  ['03', '网络连接基础知识', '延迟、响应率、线路类型与倍率这些参数应该怎么读。', A('how-to-read-node-latency')],
  ['04', '网络隐私与安全', '订阅链接保管、客户端来源与常见连接问题的处理思路。', A('magic-internet-faq')],
  ['05', 'VPN 基础百科', 'VPN 的工作方式，以及它与机场订阅服务的区别。', A('what-is-magic-vpn')],
].map(([n, t, d, a]) => `<div class="know-card"><span class="n">${n}</span><h3>${t}</h3><p>${d}</p>${a ? `<a href="${a.url}">阅读：${esc(a.meta.h1.length > 18 ? a.meta.h1.slice(0, 18) + '…' : a.meta.h1)}</a>` : ''}</div>`).join('')}
</div>
</div></section>

<section class="section section-alt" aria-labelledby="h-ladder"><div class="wrap topic-split">
<div class="lead-box"><span class="section-num">03</span><h2 id="h-ladder">魔法梯子专题</h2><p>"梯子"是对翻墙工具的口语说法。这个专题把重点放在选购前的判断与上手过程：客户端怎么选、几台设备一起用要注意什么、连不上时先查哪里。</p><a class="btn btn-ghost" href="/magic-ladder/">进入魔法梯子专题</a></div>
${topicList([
  articleLink(ctx, 'magic-ladder-recommend', '常见工具与选购指南'),
  articleLink(ctx, 'how-to-choose-magic-ladder', '新手购买前需要了解的核心知识'),
  ['/tutorials/', '魔法梯子使用教程与客户端选择', 'Clash / Mihomo、Shadowrocket、V2RayN 教程汇总'],
  articleLink(ctx, 'multi-device-ladder-guide', '设备兼容性：Windows、Mac、iPhone 与 Android'),
  articleLink(ctx, 'magic-internet-faq', '常见连接问题与排查思路'),
].filter(Boolean))}
</div></section>

<section class="section section-dark" aria-labelledby="h-airport"><div class="wrap topic-split">
<div class="lead-box"><span class="section-num">04</span><h2 id="h-airport">魔法机场专题</h2><p>"机场"指提供代理节点订阅的服务商。看懂线路类型、节点分布、倍率和流量重置规则，比看宣传语更能帮你选到合适的套餐。</p><a class="btn btn-primary" href="/magic-airport/">进入魔法机场专题</a></div>
${topicList([
  articleLink(ctx, 'what-is-magic-airport', '什么是魔法机场：线路、节点、倍率与流量'),
  articleLink(ctx, 'magic-airport-recommend', '21 家首推品牌资料与选购参考'),
  articleLink(ctx, 'magic-airport-plan-guide', '月付、年付与不限时流量包比较'),
  articleLink(ctx, 'how-to-read-node-latency', '平均延迟、响应率与超时数据解读'),
  ['/brands/', '魔法机场品牌资料库', '34 家品牌的套餐、线路、优惠码与核实日期'],
].filter(Boolean))}
</div></section>

<section class="section" aria-labelledby="h-vpn"><div class="wrap">
<div class="section-head"><div><span class="section-num">05</span><h2 id="h-vpn">魔法 VPN 专题</h2><p>VPN 和机场经常被混为一谈，但两者在技术形态、计费方式和使用习惯上都不一样。本站资料库收录的 34 家品牌均为机场服务，不包含 VPN 品牌。</p></div><a class="more" href="/magic-vpn/">进入魔法 VPN 专题 →</a></div>
<div class="compare-duo">
<div class="duo duo-vpn"><h3>VPN</h3><ul><li>通常在系统层建立加密隧道，默认接管设备的全部网络流量</li><li>一般用厂商自己的客户端，按账号与设备数计费</li><li>选择时重点看隐私政策、日志、协议与退款条款</li></ul>${A('what-is-magic-vpn') ? `<p><a href="${A('what-is-magic-vpn').url}">VPN 与机场服务的区别 →</a></p>` : ''}</div>
<div class="duo duo-air"><h3>机场（代理订阅）</h3><ul><li>提供一组节点的订阅，配合客户端按规则分流</li><li>常见按每月流量档位计费，有月付、年付与流量包</li><li>选择时重点看线路类型、节点地区、倍率与设备规则</li></ul>${A('magic-vpn-guide') ? `<p><a href="${A('magic-vpn-guide').url}">选择网络工具时需要核对的资料 →</a></p>` : ''}</div>
</div>
</div></section>

<section class="section section-alt" aria-labelledby="h-rank"><div class="wrap">
<div class="section-head"><div><span class="section-num">06</span><h2 id="h-rank">魔法机场推荐榜 · 站长首推 21 家</h2><p>21 家首推品牌按站长指定顺序展示。每家都有独立资料页，汇总套餐价格、线路、客户端、优惠码与资料核实日期。</p></div><a class="more" href="/brands/">打开品牌资料库 →</a></div>
${rankList(ctx, true)}
<h3 class="sub-head">其他收录品牌（第 22–34 位）</h3>
${otherBrandGrid(ctx.others)}
<h3 class="sub-head">按需求找机场</h3>
${needGrid(ctx)}
<p class="order-note">推广披露：${esc(DISCLOSURE)} <a href="/disclosure/">查看完整说明</a></p>
</div></section>

<section class="section" aria-labelledby="h-speed"><div class="wrap">
<div class="section-head"><div><span class="section-num">07</span><h2 id="h-speed">机场节点实测中心</h2><p>六组品牌站长提供的节点延迟实测图，按测试时段排列。不同品牌的测试时段、样本与网络环境都不同，只能分别参考，不能当成同条件的性能排名。</p></div><a class="more" href="/speedtest/">进入实测中心 →</a></div>
<div class="timeline">
${tl.map((t) => `<a class="tl-item" href="/speedtest/${t.slug}/"><span class="t">${t.window}</span><b>${esc(t.brand)}</b><small>${t.total} 节点 · 响应率 ${t.rate}<br>平均 ${t.avg} ms（不含超时）</small></a>`).join('')}
${ctx.speed.pending.map((p) => `<div class="tl-item pending"><span class="t">${esc(p.window.split('（')[0])}</span><b>${esc(p.brand)}</b><small>${esc(p.status)}</small></div>`).join('')}
</div>
<p class="order-note">${esc(SOURCE_NOTE)}</p>
</div></section>

<section class="section section-dark" aria-labelledby="h-tut"><div class="wrap">
<div class="section-head"><div><span class="section-num">08</span><h2 id="h-tut">客户端教程中心</h2><p>按软件与平台整理客户端教程。教程只写客户端公开、通用的功能；订阅能否用于某款客户端，以品牌客服答复为准。</p></div><a class="more" href="/tutorials/" style="color:var(--cyan)">全部教程 →</a></div>
<div class="platforms">
<div class="platform"><b>Windows</b><span>Clash Verge Rev、v2rayN、品牌官方客户端</span></div>
<div class="platform"><b>macOS</b><span>Clash Verge Rev、品牌官方客户端</span></div>
<div class="platform"><b>Android</b><span>基于 Mihomo 的客户端、品牌官方客户端</span></div>
<div class="platform"><b>iOS</b><span>Shadowrocket、品牌指定客户端</span></div>
</div>
<div class="client-row">
${A('clash-mihomo-guide') ? `<a class="client" href="${A('clash-mihomo-guide').url}"><em>CLASH · MIHOMO · CLASH VERGE</em><b>Clash 与 Mihomo 使用指南</b><small>配置、订阅导入与常见问题</small></a>` : ''}
${A('shadowrocket-guide') ? `<a class="client" href="${A('shadowrocket-guide').url}"><em>SHADOWROCKET · iOS</em><b>Shadowrocket 小火箭使用指南</b><small>安装、配置与订阅管理</small></a>` : ''}
${A('v2rayn-guide') ? `<a class="client" href="${A('v2rayn-guide').url}"><em>V2RAYN · WINDOWS</em><b>V2RayN 使用指南</b><small>Windows 客户端基础教程</small></a>` : ''}
</div>
</div></section>

<section class="section" aria-labelledby="h-latest"><div class="wrap">
<div class="section-head"><div><span class="section-num">09</span><h2 id="h-latest">最新文章与知识资讯</h2><p>全部为本站原创整理，品牌数据取自已核实的品牌资料库。</p></div><a class="more" href="/articles/">全部文章 →</a></div>
<div class="post-grid">${latest.map((a, i) => postCard(a, i === 0 ? 'lg' : '')).join('')}</div>
</div></section>`;
  return page({
    path: '/',
    title: '魔法工具 Magic Tools：魔法上网知识、魔法梯子与魔法机场推荐资料库',
    description: '魔法工具（mofagj.blog）整理魔法上网基础知识、Clash 与 Shadowrocket 客户端教程、34 家魔法机场品牌资料（21 家站长首推）、机场优惠码，以及品牌站长提供的节点延迟实测记录。',
    body,
    schema: [WEBSITE, ORG, webPage('/', '魔法工具 Magic Tools 首页', '魔法上网知识、魔法梯子与魔法机场资料库', { about: [{ '@type': 'Thing', name: '魔法上网' }, { '@type': 'Thing', name: '魔法工具' }] }), brandItemList('魔法机场推荐榜 · 站长首推（指定展示顺序）', ctx.featured)],
    category: '首页', keywords: '魔法工具 魔法上网 魔法机场推荐 魔法梯子推荐',
  });
}

/* =========================================================
   专题 Hub
   ========================================================= */
function hubPage(ctx, key) {
  const H = HUBS[key];
  const cr = [['首页', '/'], [H.crumb, H.path]];
  const arts = ctx.articles.filter((a) => a.meta.category === key);
  const extra = H.extra ? H.extra(ctx) : '';
  const body = `${hubHero(cr, H.kicker, H.h1, H.lead)}
<section class="section"><div class="wrap topic-split">
<div class="lead-box"><span class="kicker">专题规划</span><h2>${esc(H.planTitle)}</h2><p>${H.planText}</p></div>
${topicList(H.plan(ctx).filter(Boolean))}
</div></section>
${extra}
${arts.length ? `<section class="section section-alt"><div class="wrap"><div class="section-head"><div><h2>${esc(H.crumb)}专题文章</h2><p>${esc(H.artText)}</p></div></div><div class="post-grid">${arts.map((a) => postCard(a)).join('')}</div></div></section>` : ''}`;
  return page({ path: H.path, title: H.title, description: H.description, body, schema: [webPage(H.path, H.h1, H.description), breadcrumbSchema(cr), itemListSchema(arts)], category: '专题', keywords: H.keywords });
}
function brandItemList(name, list) {
  return { '@type': 'ItemList', name, itemListOrder: 'https://schema.org/ItemListUnordered', numberOfItems: list.length, itemListElement: list.map((b, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/brands/${b.slug}/`), name: b.display })) };
}
function itemListSchema(arts) {
  return { '@type': 'ItemList', itemListElement: arts.map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(a.url), name: a.meta.h1 })) };
}

const HUBS = {
  'magic-internet': {
    path: '/magic-internet/', crumb: '魔法上网', kicker: 'MAGIC INTERNET',
    title: '魔法上网是什么？魔法上网教程与常见问题专题 | 魔法工具',
    description: '魔法上网专题：讲清代理、节点、订阅与客户端的关系，整理魔法上网教程、选购思路、连接失败排查与安全注意事项。',
    h1: '魔法上网知识中心', keywords: '魔法上网 魔法上网教程 魔法上网常见问题',
    lead: '"魔法上网"是中文网络里对访问境外网络服务的一种委婉说法，通常借助代理节点与客户端实现。这个专题从概念讲起，再到工具选择、日常使用与问题排查。' + esc(LEGAL_NOTE),
    planTitle: '五个板块，从概念到排障', planText: '先读基础知识，搞清楚"节点、订阅、客户端"三者的关系；再按自己的预算和设备选工具；遇到连接问题时回到常见问题页对照排查。',
    plan: (ctx) => [
      articleLink(ctx, 'what-is-magic-internet', '魔法上网基础知识'),
      articleLink(ctx, 'how-to-choose-magic-tools', '魔法工具使用指南'),
      ['/knowledge/', '网络连接基础知识', '节点、线路、倍率、延迟等术语速查'],
      articleLink(ctx, 'magic-internet-faq', '网络隐私与安全 · 常见问题'),
      articleLink(ctx, 'what-is-magic-vpn', 'VPN 基础百科'),
    ],
    artText: '本专题下的原创文章。',
  },
  'magic-ladder': {
    path: '/magic-ladder/', crumb: '魔法梯子', kicker: 'MAGIC LADDER',
    title: '魔法梯子推荐与选择指南：客户端、设备兼容与连接问题 | 魔法工具',
    description: '魔法梯子专题：魔法梯子推荐、魔法梯子怎么选择、客户端选择指南、多设备兼容性与常见连接问题，帮助新手少走弯路。',
    h1: '魔法梯子专题：选择、客户端与设备', keywords: '魔法梯子 魔法梯子推荐 魔法梯子怎么选择',
    lead: '"梯子"是翻墙工具的口语叫法。选梯子时真正影响体验的，往往不是宣传里的速度数字，而是客户端是否顺手、设备规则是否符合你的家庭情况、遇到问题时有没有人能帮你处理。',
    planTitle: '魔法梯子的五个关键问题', planText: '推荐清单只是起点。建议先读"怎么选择"，再根据自己的设备看客户端教程，最后对照常见连接问题做好心理准备。',
    plan: (ctx) => [
      articleLink(ctx, 'magic-ladder-recommend', '魔法梯子推荐'),
      articleLink(ctx, 'how-to-choose-magic-ladder', '魔法梯子怎么选择'),
      ['/tutorials/', '魔法梯子使用教程与客户端选择指南', 'Clash / Mihomo、Shadowrocket、V2RayN'],
      articleLink(ctx, 'multi-device-ladder-guide', '设备兼容性'),
      articleLink(ctx, 'magic-internet-faq', '常见连接问题'),
    ],
    artText: '围绕魔法梯子的选择与使用。',
    extra: (ctx) => `<section class="section" style="padding-top:0"><div class="wrap"><div class="section-head"><div><h2>34 家品牌的客户端支持速查</h2><p>资料来自品牌资料库。订阅链接多数需要联系客服获取，具体以品牌答复为准。</p></div></div><div class="data-table-wrap"><table class="data-table"><thead><tr><th>品牌</th><th>使用方式</th><th>支持系统</th><th>设备数</th></tr></thead><tbody>${ctx.brands.map((b) => `<tr><td><a href="/brands/${b.slug}/">${esc(b.display)}</a></td><td style="white-space:normal;text-align:left">${esc(b.clientUsage)}</td><td style="white-space:normal;text-align:left">${esc(b.systems)}</td><td style="white-space:normal;text-align:left">${esc(b.devices)}</td></tr>`).join('')}</tbody></table></div></div></section>`,
  },
  'magic-airport': {
    path: '/magic-airport/', crumb: '魔法机场', kicker: 'MAGIC AIRPORT',
    title: '魔法机场推荐与选购指南：线路、套餐比较与品牌资料 | 魔法工具',
    description: '魔法机场专题：什么是魔法机场、IEPL 与 IPLC 线路知识、魔法机场套餐比较与选购指南，并收录 34 家品牌资料（21 家站长首推）、机场优惠码与站长提供的节点实测。',
    h1: '魔法机场专题：线路、套餐与品牌资料', keywords: '魔法机场 魔法机场推荐 魔法机场套餐比较',
    lead: '"机场"是提供代理节点订阅的服务商的俗称。不同机场在线路类型、节点地区、倍率、流量重置方式和设备规则上差别很大，这些参数决定了一个套餐是否适合你。',
    planTitle: '读懂一个魔法机场的五步', planText: '先了解线路与计费术语，再看品牌资料，最后按自己的用量挑选计费周期。测速数据请结合测试时段一起看。',
    plan: (ctx) => [
      articleLink(ctx, 'what-is-magic-airport', '什么是魔法机场'),
      articleLink(ctx, 'magic-airport-recommend', '魔法机场推荐'),
      articleLink(ctx, 'magic-airport-plan-guide', '魔法机场套餐比较'),
      articleLink(ctx, 'how-to-read-node-latency', '魔法机场线路与节点延迟知识'),
      ['/brands/', '魔法机场选购指南 · 品牌资料库', '34 家品牌的套餐、线路、优惠码'],
    ],
    artText: '线路、计费与选购。',
    extra: (ctx) => `<section class="section section-alt"><div class="wrap"><div class="section-head"><div><h2>34 家魔法机场套餐速查</h2><p>数值取自品牌资料库（核实日期见各品牌页）。起步价为常规周期套餐月付最低价，最高月流量为周期套餐最高档。第 1–21 位为站长首推，第 22–34 位为其他收录品牌。</p></div><a class="more" href="/brands/">全部品牌档案 →</a></div><div class="data-table-wrap"><table class="data-table"><caption>按站长指定顺序排列</caption><thead><tr><th>No.</th><th>品牌</th><th>月付起步</th><th>最高月流量</th><th>协议</th><th>优惠码</th><th>不限时流量包</th></tr></thead><tbody>${ctx.brands.map((b) => `<tr${b.rank === 22 ? ' class="group-start"' : ''}><td>${b.rank}</td><td><a href="/brands/${b.slug}/">${esc(b.display)}</a></td><td>${yuan(b.minMonthly)}</td><td>${gbText(b.maxGb)}</td><td>${esc(b.protocol)}</td><td><code>${esc(b.couponCode)}</code></td><td>${b.hasUnlimitedPack ? '有' : '—'}</td></tr>`).join('')}</tbody></table></div></div></section>`,
  },
  'magic-vpn': {
    path: '/magic-vpn/', crumb: '魔法 VPN', kicker: 'MAGIC VPN',
    title: '魔法 VPN 专题：VPN 基础知识、与机场的区别和选择注意事项 | 魔法工具',
    description: '魔法 VPN 专题：VPN 基础知识、VPN 与机场服务的区别、VPN 工具选择方法与使用注意事项。本站资料库不含 VPN 品牌，只提供核对方法。',
    h1: '魔法 VPN 专题', keywords: '魔法 VPN VPN 工具 VPN 和机场区别',
    lead: 'VPN 与机场都能用来访问境外服务，但两者的技术形态、计费方式和隐私考量不同。需要说明的是：本站品牌资料库收录的 34 家都是机场服务，没有 VPN 品牌资料，因此本专题只讲知识与核对方法，不推荐具体 VPN 产品。',
    planTitle: 'VPN 专题四个部分', planText: '先弄清 VPN 是什么、与机场有何不同，再看选择 VPN 工具时应核对哪些资料。',
    plan: (ctx) => [
      articleLink(ctx, 'what-is-magic-vpn', 'VPN 基础知识'),
      articleLink(ctx, 'what-is-magic-vpn', 'VPN 与机场的区别'),
      articleLink(ctx, 'magic-vpn-guide', 'VPN 工具选择'),
      articleLink(ctx, 'magic-vpn-guide', 'VPN 使用注意事项'),
    ].map((x, i) => x && [x[0], ['VPN 基础知识', 'VPN 与机场的区别', 'VPN 工具选择', 'VPN 使用注意事项'][i], x[1]]),
    artText: 'VPN 相关知识文章。',
  },
};

/* 知识百科：术语表（通用知识，不涉及品牌数据） */
const GLOSSARY = [
  ['节点', '机场或代理服务提供的一台可连接的中转服务器入口，客户端里一行就是一个节点，通常以地区命名，如"香港01"。'],
  ['订阅链接', '一条包含全部节点配置的网址。把它导入客户端后，客户端会定期拉取最新节点列表。订阅链接相当于账号凭证，不应外传。'],
  ['客户端', '在设备上运行、负责连接节点并按规则转发流量的软件，例如 Clash 系客户端、Shadowrocket、v2rayN，或品牌自己的官方客户端。'],
  ['协议', '客户端与节点之间的通信方式，常见的有 Shadowsocks、VLESS、Trojan、Hysteria2 等。客户端必须支持对应协议才能使用该节点。'],
  ['IEPL / IPLC', '国际以太网专线 / 国际私有租用线路，指跨境的专用线路。机场宣传中常用来说明线路类型；节点名称里带这些字样，并不代表线路经过独立核验。'],
  ['BGP 中转', '通过多线 BGP 机房做入口、再转发到境外出口的方式，一般用于优化不同运营商的接入。'],
  ['倍率', '使用某个节点时流量的计费倍数。1x 表示用多少算多少，2x 表示按两倍扣除。'],
  ['流量重置', '周期套餐每月（或每 30 天）恢复流量额度，未用完的部分通常不结转。'],
  ['不限时流量包', '一次性购买一定流量，没有月度重置，用完为止，适合用量不固定的人。'],
  ['分流规则', '客户端按域名、IP 等条件决定流量走代理还是直连。规则模式下国内网站一般直连，境外服务走节点。'],
  ['系统代理 / TUN', '系统代理只接管遵守系统代理设置的应用；TUN 模式创建虚拟网卡，可接管更多应用的流量。'],
  ['延迟', '客户端测得的连接耗时（ms），反映响应快慢，不等于下载速度。'],
  ['响应率', '一次测试中有读数的节点占全部被测节点的比例，只代表那一次测试，不等于长期在线率。'],
  ['超时', '在客户端设定时间内没有返回结果的节点。计算平均延迟时通常不计入超时节点，需要看统计口径。'],
];

function knowledge(ctx) {
  const cr = [['首页', '/'], ['知识百科', '/knowledge/']];
  const keyArts = ['what-is-magic-internet', 'what-is-magic-airport', 'what-is-magic-vpn', 'how-to-read-node-latency', 'magic-internet-faq'].map((s) => ctx.art[s]).filter(Boolean);
  const body = `${pageHero(cr, 'KNOWLEDGE BASE', '魔法工具知识百科', '把魔法上网相关的常用术语、原理文章与排障知识放在一处。术语解释只写通用概念；涉及具体品牌的数值，请以品牌资料页为准。')}
<section class="section"><div class="wrap">
<div class="section-head"><div><h2>常用术语速查</h2><p>14 个最常遇到的词，一句话讲清楚。</p></div></div>
<div class="kv" style="grid-template-columns:170px 1fr">${GLOSSARY.map(([k, v]) => `<dt id="${esc(k.replace(/[\s/]/g, ''))}">${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</div>
</div></section>
<section class="section section-alt"><div class="wrap"><div class="section-head"><div><h2>原理与知识文章</h2><p>从概念、线路、VPN 区别到测速解读。</p></div><a class="more" href="/articles/">全部文章 →</a></div><div class="post-grid">${keyArts.map((a) => postCard(a)).join('')}</div></div></section>`;
  const schema = [webPage('/knowledge/', '魔法工具知识百科', '魔法上网术语与原理'), breadcrumbSchema(cr), { '@type': 'DefinedTermSet', name: '魔法上网常用术语', hasDefinedTerm: GLOSSARY.map(([k, v]) => ({ '@type': 'DefinedTerm', name: k, description: v })) }];
  return page({ path: '/knowledge/', title: '魔法工具知识百科：节点、订阅、协议、倍率等术语解释 | 魔法工具', description: '魔法工具知识百科：节点、订阅链接、协议、IEPL/IPLC、倍率、分流规则、TUN、延迟与响应率等魔法上网常用术语的通俗解释与原理文章。', body, schema, category: '专题', keywords: '魔法工具知识 网络连接基础 术语' });
}

function tutorials(ctx) {
  const cr = [['首页', '/'], ['客户端教程', '/tutorials/']];
  const arts = ctx.articles.filter((a) => a.meta.category === 'tutorials');
  const body = `${hubHero(cr, 'CLIENT TUTORIALS', '魔法工具客户端教程中心', '按软件与平台整理常见客户端的使用教程。教程只描述客户端公开、通用的功能，不同版本的界面可能有差异；品牌订阅能否导入某款客户端，请以品牌客服答复为准。')}
<section class="section"><div class="wrap">
<div class="section-head"><div><h2>按平台查找</h2><p>同一家品牌在不同平台的客户端可能不同，多设备使用前建议先读多设备指南。</p></div>${ctx.art['multi-device-ladder-guide'] ? `<a class="more" href="${ctx.art['multi-device-ladder-guide'].url}">多设备使用指南 →</a>` : ''}</div>
<div class="data-table-wrap"><table class="data-table"><thead><tr><th>平台</th><th>常见第三方客户端</th><th>对应教程</th></tr></thead><tbody>
<tr><td>Windows</td><td style="text-align:left">Clash Verge Rev（Mihomo 内核）、v2rayN</td><td style="text-align:left"><a href="/articles/clash-mihomo-guide/">Clash 与 Mihomo</a> · <a href="/articles/v2rayn-guide/">V2RayN</a></td></tr>
<tr><td>macOS</td><td style="text-align:left">Clash Verge Rev（Mihomo 内核）</td><td style="text-align:left"><a href="/articles/clash-mihomo-guide/">Clash 与 Mihomo</a></td></tr>
<tr><td>Android</td><td style="text-align:left">基于 Mihomo 内核的客户端</td><td style="text-align:left"><a href="/articles/clash-mihomo-guide/">Clash 与 Mihomo</a></td></tr>
<tr><td>iOS / iPadOS</td><td style="text-align:left">Shadowrocket（App Store 付费应用）</td><td style="text-align:left"><a href="/articles/shadowrocket-guide/">Shadowrocket 小火箭</a></td></tr>
</tbody></table></div>
<p class="order-note">多数品牌以官方客户端为主（账号登录即用），第三方客户端订阅一般需联系客服获取。各品牌的支持系统见 <a href="/magic-ladder/">魔法梯子专题</a> 的速查表。</p>
</div></section>
<section class="section section-alt"><div class="wrap"><div class="section-head"><div><h2>客户端教程</h2><p>Clash / Mihomo、Shadowrocket、V2RayN。</p></div></div><div class="post-grid">${arts.map((a) => postCard(a)).join('')}</div></div></section>`;
  return page({ path: '/tutorials/', title: '魔法工具客户端教程：Clash、Mihomo、Shadowrocket、V2RayN | 魔法工具', description: '魔法工具客户端教程中心：Clash 与 Mihomo、Clash Verge、Shadowrocket 小火箭、V2RayN 的订阅导入与常见问题，覆盖 Windows、macOS、Android、iOS。', body, schema: [webPage('/tutorials/', '魔法工具客户端教程中心', '客户端教程'), breadcrumbSchema(cr), itemListSchema(arts)], category: '专题', keywords: '魔法工具客户端 Clash Shadowrocket V2RayN' });
}

/* =========================================================
   品牌资料库
   ========================================================= */
function brandsIndex(ctx) {
  const cr = [['首页', '/'], ['品牌资料库', '/brands/']];
  const allTags = ['入门低价', '大流量档', '不限时流量包', '年付小包', '独享 / 定制', '学生友好', 'IPLC', 'IEPL'];
  // card 在下方定义（首推 / 其他收录两组共用）
  const card = (b, i) => `<article class="bcard${b.featured && i < 2 ? ' featured' : ''}" data-tags="${esc(b.tags.join('|'))}">
<span class="rk">${b.featured ? '首推 ' : ''}No.${String(b.rank).padStart(2, '0')}</span>
<div class="bcard-top">${monogram(b)}<div><h3><a href="/brands/${b.slug}/">${esc(b.display)}</a></h3><span class="en">${esc(b.nameEn)}${b.alias ? ' · ' + esc(b.alias) : ''}</span></div></div>
<p class="pos">${esc(b.positioning)}</p>
<div class="stat-row"><div class="stat"><small>月付起步</small><b>${yuan(b.minMonthly)}</b></div><div class="stat"><small>最高月流量</small><b>${gbText(b.maxGb)}</b></div><div class="stat"><small>优惠码</small><b>${esc(b.couponCode)}</b></div></div>
<div class="tags">${b.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join('')}${b.hasSpeedtest ? '<span class="chip chip-ok">有实测图</span>' : ''}${b.speedtestPending ? '<span class="chip chip-warn">测速图待补充</span>' : ''}</div>
<div class="actions"><a class="btn btn-ghost" href="/brands/${b.slug}/">查看品牌详细资料</a>${affButton(b, '访问品牌官方入口')}</div>
</article>`;
  const body = `${hubHero(cr, 'BRAND INTELLIGENCE DIRECTORY', '魔法工具品牌资料库', `${ctx.brands.length} 家机场品牌的独立档案：品牌定位、线路节点、协议倍率、套餐价格、流量规则、客户端支持、优惠码与资料核实日期。` + esc(ORDER_NOTE))}
<section class="section"><div class="wrap">
<div class="filter-bar" role="group" aria-label="按特征筛选品牌"><button type="button" data-tag="all" aria-pressed="true">全部 ${ctx.brands.length} 家</button>${allTags.map((t) => `<button type="button" data-tag="${esc(t)}" aria-pressed="false">${esc(t)}</button>`).join('')}<span id="filter-count" class="chip" aria-live="polite">显示 ${ctx.brands.length} 家</span></div>
<h2 class="group-title" id="featured">站长首推 · 第 1–${ctx.featured.length} 位</h2>
<div class="bento">
${ctx.featured.map(card).join('')}
</div>
<h2 class="group-title" id="others">其他收录品牌 · 第 ${ctx.featured.length + 1}–${ctx.brands.length} 位</h2>
<p class="order-note" style="margin-top:0">以下品牌按资料库原顺序排列，资料同样完整，均有独立资料页。</p>
<div class="bento">
${ctx.others.map(card).join('')}
</div>
<p class="order-note">标签由品牌资料自动归类：入门低价＝常规周期套餐月付 ≤ ¥20；大流量档＝周期套餐最高档 ≥ 1500 GB/月；IPLC / IEPL 取自资料中的线路类型描述。</p>
<h2 class="group-title">按需求找机场</h2>
${needGrid(ctx)}
</div></section>
<section class="section section-alt"><div class="wrap"><div class="section-head"><div><h2>套餐与价格对比表</h2><p>常规周期套餐的入门档与最高档。完整价格（季付、半年付、年付、长周期）见各品牌页。</p></div></div>
<div class="data-table-wrap"><table class="data-table"><thead><tr><th>No.</th><th>品牌</th><th>入门档</th><th>入门月付</th><th>最高档</th><th>最高档月付</th><th>线路类型</th></tr></thead><tbody>
${ctx.brands.map((b) => { const ps = b.plans.filter((p) => !/限时/.test(p.raw)); const lo = ps[0], hi = ps.reduce((m, p) => (p.gb > (m ? m.gb : -1) ? p : m), null); return `<tr${b.rank === ctx.featured.length + 1 ? ' class="group-start"' : ''}><td>${b.rank}</td><td><a href="/brands/${b.slug}/">${esc(b.display)}</a></td><td>${esc(lo.name)}（${esc(lo.quotaText)}）</td><td>${yuan(lo.prices['月付'])}</td><td>${esc(hi.name)}（${esc(hi.quotaText)}）</td><td>${yuan(hi.prices['月付'])}</td><td style="white-space:normal;text-align:left;min-width:220px">${esc(b.lineType)}</td></tr>`; }).join('')}
</tbody></table></div>
<p class="order-note">推广披露：${esc(DISCLOSURE)}</p>
</div></section>`;
  const schema = [webPage('/brands/', '魔法工具品牌资料库', `${ctx.brands.length} 家品牌资料`), breadcrumbSchema(cr), brandItemList('魔法工具品牌资料库（站长指定展示顺序）', ctx.brands)];
  return page({ path: '/brands/', title: '魔法机场推荐与品牌资料库：34 家机场套餐、线路与优惠码 | 魔法工具', description: '魔法工具品牌资料库收录 34 家机场品牌：灵动云、暮光加速、微风网络、飞猫云、大佬云等 21 家站长首推，另有 13 家收录品牌，整理线路、节点、协议、套餐价格、流量规则、客户端与优惠码。', body, schema, category: '品牌', keywords: '魔法工具推荐 魔法机场推荐 魔法机场品牌 机场推荐 品牌资料库' });
}

/* 通用块渲染（品牌资料原文） */
function renderBlocks(blocks, skip = []) {
  let html = '', dl = [];
  const flush = () => { if (dl.length) { html += `<dl class="kv">${dl.join('')}</dl>`; dl = []; } };
  for (const b of blocks) {
    if (b.type === 'kv' && skip.includes(b.key)) continue;
    if (b.type === 'kv') {
      const val = esc(b.value) + (b.children.length ? `<ul>${b.children.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>` : '');
      if (b.key) dl.push(`<dt>${esc(b.key)}</dt><dd>${linkify(val)}</dd>`);
      else { flush(); html += `<p>${linkify(val)}</p>`; }
    } else { flush(); if (b.type === 'para') html += `<p>${esc(b.text)}</p>`; else if (b.type === 'ol') html += `<ol class="notice-list">${b.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>`; else if (b.type === 'table') html += mdTable(b); }
  }
  flush();
  return html;
}
function linkify(s) { return s; /* 品牌原文中的网址一律不转为链接，推广入口只用按钮 */ }
function mdTable(b) {
  return `<div class="data-table-wrap"><table class="data-table"><thead><tr>${b.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function priceTable(b) {
  const cols = PRICE_FIELDS.filter((f) => b.plans.some((p) => p.prices[f] != null));
  return `<div class="price-table-wrap"><table class="price-table"><caption class="sr-only">${esc(b.display)} 周期套餐价格</caption><thead><tr><th>周期套餐</th><th>月流量</th>${cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${b.plans.map((p) => `<tr><td><b>${esc(p.name)}</b>${p.note && !p.name.includes(p.note) ? `<br><small>${esc(p.note)}</small>` : ''}</td><td>${esc(p.quotaText)}</td>${cols.map((c) => `<td>${p.prices[c] != null ? yuan(p.prices[c]) : '—'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

function brandPage(ctx, b) {
  const cr = [['首页', '/'], ['品牌资料库', '/brands/'], [b.display, `/brands/${b.slug}/`]];
  const S = b.sections;
  const intro = b.intro.filter((p) => !/^本页整理/.test(p)).map((p) => p.replace(/本页整理[^。]*。?/g, '').trim()).filter(Boolean);
  const lead = intro[0] || b.positioning;
  const introRest = intro.slice(1);
  const related = ctx.articles.filter((a) => a.usedBrands.includes(b.slug));
  const fallback = ['what-is-magic-airport', 'magic-airport-plan-guide', 'how-to-choose-magic-tools'].map((s) => ctx.art[s]).filter((a) => a && !related.includes(a));
  const relatedAll = [...related, ...fallback].slice(0, 6);
  const st = ctx.speed.latency.find((t) => t.slug === b.slug);
  const audience = (b.audience || '').split(/[，、,]/).map((s) => s.trim()).filter(Boolean);
  const pkgGroups = b.packageGroups.filter((g) => !g.isPlans);
  const otherTests = b.testBlocks.filter((t) => !/宽带节点实测图/.test(t.title));
  const secs = [
    ['intro', '品牌介绍'], ['basic', '基本信息与定位'], ['line', '线路与节点'], ['price', '套餐价格'], ['traffic', '流量规则'], ['client', '客户端支持'], ['media', '流媒体与 AI'], ['coupon', '优惠码'], ['audience', '适用人群'], ['notice', '购买注意事项'], ['test', '节点测速'], ['faq', '常见问题'], ['aff', '品牌入口'], ['source', '资料来源'], ['similar', '同类品牌'], ['related', '相关专题文章'],
  ];
  const faq = brandFaq(b);
  const similar = similarBrands(ctx, b);
  const sec = (id, i, inner) => `<section class="dossier-sec" id="${id}" aria-labelledby="${id}-h"><h2 id="${id}-h"><span class="no">${String(i).padStart(2, '0')}</span>${esc(secs.find((s) => s[0] === id)[1])}</h2>${inner}</section>`;
  let n = 0;
  const body = `<section class="dossier-hero"><div class="wrap">${crumbs(cr)}
<div class="dossier-head">${monogram(b)}<div><span class="kicker" style="color:var(--cyan)">${b.featured ? '站长首推' : '收录品牌'} No.${String(b.rank).padStart(2, '0')} · 品牌资料档案</span><h1>${esc(b.display)}机场 · 品牌资料档案</h1><p class="en">${esc(b.nameEn)}${b.alias ? ' · 别名 ' + esc(b.alias) : ''}${b.founded ? ' · 成立于 ' + esc(b.founded) : ''}</p></div>
<div class="dossier-cta">${affButton(b, '访问品牌官方入口', 'btn btn-primary')}<a class="btn btn-ghost" href="#price">了解套餐与优惠</a></div></div>
<p class="dossier-lead">${esc(lead)}</p>
</div></section>
<div class="wrap">
<div class="spec-bento">
<div class="spec"><small>月付起步</small><b>${yuan(b.minMonthly)}</b></div>
<div class="spec"><small>周期套餐最高月流量</small><b>${gbText(b.maxGb)}</b></div>
<div class="spec"><small>协议</small><b>${esc(b.protocol || '见线路说明')}</b></div>
<div class="spec"><small>倍率</small><b>${esc(b.multiplier)}</b></div>
<div class="spec wide"><small>线路类型</small><b>${esc(b.lineType)}</b></div>
<div class="spec wide"><small>节点地区与数量</small><b>${esc(b.regions)}</b></div>
</div>
<div class="dossier-body">
<nav class="dossier-nav" aria-label="资料目录"><ol>${secs.map(([id, t]) => `<li><a href="#${id}">${t}</a></li>`).join('')}</ol></nav>
<div>
${sec('intro', ++n, `<div class="prose" style="max-width:none">${introRest.length ? introRest.map((p) => (/^【.+】$/.test(p) ? `<h3>${esc(p.slice(1, -1))}</h3>` : `<p>${esc(p)}</p>`)).join('') : `<p>${esc(b.positioning)}</p>`}</div>`)}
${sec('basic', ++n, renderBlocks(S['一'].blocks, ['推广链接', '官网']))}
${sec('line', ++n, renderBlocks(S['二'].blocks))}
${sec('price', ++n, `${priceTable(b)}<div class="pkg-list">${pkgGroups.map((g) => `<div class="pkg"><h3>${esc(g.key)}</h3><ul>${g.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div><p class="order-note">价格为资料核实时的标价（${esc(b.verifyDate || b.updateDate)}），实付金额以品牌结算页为准。</p>`)}
${sec('traffic', ++n, renderBlocks(S['四'].blocks))}
${sec('client', ++n, renderBlocks(S['五'].blocks))}
${sec('media', ++n, renderBlocks(S['六'].blocks))}
${sec('coupon', ++n, `<div class="coupon"><div><div class="coupon-code">${esc(b.couponCode)}</div><button class="copy-btn" type="button" data-code="${esc(b.couponCode)}">复制优惠码</button></div><div><p><b>折扣：</b>${esc(b.couponDiscount)}</p><p><b>适用：</b>${esc(b.couponScope)}</p>${b.couponExcluded ? `<p><b>不适用：</b>${esc(b.couponExcluded)}</p>` : ''}${b.couponLimit ? `<p><b>限制：</b>${esc(b.couponLimit)}</p>` : ''}<p>在结算页优惠码栏填写，实付金额以结算页显示为准。</p></div></div>`)}
${sec('audience', ++n, `<ul class="audience">${audience.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`)}
${sec('notice', ++n, `${renderBlocks(S['八'].blocks)}<h3 style="font-size:16px;margin:18px 0 8px">购买流程</h3>${renderBlocks(S['九'].blocks)}`)}
${sec('test', ++n, st ? `<div class="test-block"><h3>站长提供的节点延迟实测图 · ${esc(st.window)}</h3><ul><li>测试日期：${esc(st.date)}</li><li>样本：${esc(st.sample)}</li><li>响应 ${st.ok} / ${st.total}，响应率 ${st.rate}，超时 ${st.timeout}</li><li>平均延迟 ${st.avg} ms（${esc(st.scope)}）</li></ul><p style="margin:10px 0 0"><a class="btn btn-ghost" href="/speedtest/${b.slug}/">查看实测图与各地区数据</a></p></div>${otherTests.map(testBlock).join('')}` : `${b.speedtestPending ? '<div class="warn-box"><b>内部状态：待补充原始测速图。</b> 浪网暂未提供站长原始节点延迟实测图，因此不进入节点实测中心与任何测速对比。下方为资料库中的文字测速记录。</div>' : ''}${otherTests.length ? otherTests.map(testBlock).join('') : '<p>资料库记录：待观察实测中。</p>'}`)}
${sec('faq', ++n, `<div class="faq">${faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div>`)}
${sec('aff', ++n, `<div class="aff-panel"><b>${esc(b.display)} 官方入口</b><p style="margin:6px 0 0">通过下方推广链接进入 ${esc(b.display)} 官网注册购买。建议首次先选月付或最小套餐，在晚高峰多用几天再考虑长周期。</p><div class="btns">${affButton(b, '访问品牌官方入口', 'btn btn-primary')}${affButton(b, '了解套餐与优惠', 'btn btn-ghost')}</div><small>推广披露：${esc(DISCLOSURE)}</small></div>`)}
${sec('source', ++n, `<div class="source-box"><p style="margin:0 0 6px">${esc(b.verifyLine)}</p><p style="margin:0 0 6px">资料来源：站长提供的品牌资料库（机场资料库 34 家，2026-12-19 版），本站负责整理与展示。${b.hasSpeedtest || otherTests.length ? '测速记录的提供方（站长 / 品牌方）已在各条记录中标明。' : ''}</p><p style="margin:0">${esc(SOURCE_NOTE)}</p></div>`)}
${sec('similar', ++n, `<p style="margin-top:0">与 ${esc(b.display)} 资料特征相近的品牌（按共同标签自动匹配，不代表优劣）：</p><ul class="other-brands">${similar.map((x) => `<li><a href="/brands/${x.slug}/"><span class="no">${String(x.rank).padStart(2, '0')}</span><b>${esc(x.display)}</b><small>月付 ${yuan(x.minMonthly)} 起 · ${esc(x.shared.join('、'))}</small></a></li>`).join('')}</ul><p class="order-note">${esc(b.display)} 也出现在：${[...Object.entries(COLLECTIONS).filter(([, c]) => c.filter(b)).map(([k, c]) => `<a href="/brands/${k}/">${esc(c.nav)}</a>`), '<a href="/coupons/">机场优惠码汇总</a>'].join(' · ')}</p>`)}
${sec('related', ++n, `<div class="post-grid">${relatedAll.map((a) => postCard(a)).join('')}</div>`)}
</div></div></div>`;
  const title = `${b.display}机场怎么样？套餐价格、优惠码 ${b.couponCode} 与节点线路 | 魔法工具`;
  const description = `${b.display}（${b.nameEn}）机场资料：${lineShort(b) ? lineShort(b) + '，' : ''}月付 ${yuan(b.minMonthly)} 起、周期套餐最高 ${gbText(b.maxGb)}/月，优惠码 ${b.couponCode}（${b.couponDiscount}）。整理套餐价格、节点地区、流量规则、Clash 客户端支持与购买注意事项${b.verifyDate ? '，资料 ' + b.verifyDate + ' 核对' : ''}。`.slice(0, 160);
  const schema = [webPage(`/brands/${b.slug}/`, `${b.display}机场 · 品牌资料档案`, description, { dateModified: b.updateDate || SITE.today, about: { '@type': 'Brand', name: b.display, alternateName: b.nameEn } }), breadcrumbSchema(cr), faqSchema(faq)];
  return page({ path: `/brands/${b.slug}/`, title, description, body, schema, category: '品牌', keywords: [b.display, b.display + '机场', b.display + '优惠码', b.nameEn, b.alias, b.couponCode, ...b.tags].filter(Boolean).join(' '), extraText: [b.positioning, b.lineType, b.protocol, b.regions].join(' ') });
}
const faqSchema = (faq) => ({ '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
/** 线路简称：只取资料里出现的 IEPL / IPLC 字样 */
function lineShort(b) {
  const t = [/IEPL/.test(b.lineType) && 'IEPL', /IPLC/.test(b.lineType) && 'IPLC'].filter(Boolean);
  return t.length ? t.join(' / ') + ' 专线' : '';
}
/** 品牌页 FAQ：全部由资料字段拼成，不补写资料以外的内容 */
function brandFaq(b) {
  const ps = b.plans.filter((p) => !/限时/.test(p.raw) && p.prices['月付'] != null);
  const lo = ps.reduce((m, p) => (!m || p.prices['月付'] < m.prices['月付'] ? p : m), null);
  const hi = ps.reduce((m, p) => (!m || p.gb > m.gb ? p : m), null);
  const extra = b.packageGroups.filter((g) => !g.isPlans && /年付小包|不限时|流量包/.test(g.key)).map((g) => `${g.key.replace(/（.*?）/, '')}（${g.items.slice(0, 2).join('；')}${g.items.length > 2 ? ' 等' : ''}）`);
  const out = [];
  if (lo) out.push({ q: `${b.display}多少钱一个月？`, a: `常规周期套餐月付 ${yuan(lo.prices['月付'])} 起（${lo.name}，${lo.quotaText}）${hi && hi !== lo ? `，最高档为${hi.name}（${hi.quotaText}），月付 ${yuan(hi.prices['月付'])}` : ''}。${extra.length ? '另有' + extra.join('；') + '。' : ''}价格为资料核实时的标价，实付以结算页为准。` });
  if (b.couponCode) out.push({ q: `${b.display}优惠码是什么？`, a: `优惠码 ${b.couponCode}，${b.couponDiscount}，适用：${b.couponScope}${b.couponExcluded ? `；不适用：${b.couponExcluded}` : ''}${b.couponLimit ? `；${b.couponLimit}` : ''}。在结算页优惠码栏填写，实付金额以结算页显示为准。` });
  if (b.regions || b.lineType) out.push({ q: `${b.display}有哪些节点地区，是什么线路？`, a: `${b.regions ? '节点地区：' + b.regions + '。' : ''}${b.lineType ? '线路类型：' + b.lineType + '。' : ''}${b.protocol ? '协议：' + b.protocol + '。' : ''}线路类型为品牌方标注。` });
  if (b.clashImport || b.subscription) out.push({ q: `${b.display}支持 Clash 吗？订阅链接怎么获取？`, a: `${b.clashImport ? '可导入 Clash：' + b.clashImport + '。' : ''}${b.subscription ? '订阅链接获取：' + b.subscription + '。' : ''}${b.clientUsage ? '官方使用方式：' + b.clientUsage + '。' : ''}` });
  if (b.devices || b.systems) out.push({ q: `${b.display}能同时用几台设备，支持哪些系统？`, a: `${b.devices ? '设备数：' + b.devices + '。' : ''}${b.systems ? '支持系统：' + b.systems + '。' : ''}` });
  if (b.trial || b.refund) out.push({ q: `${b.display}有免费试用吗？可以退款吗？`, a: `${b.trial ? '试用：' + b.trial + '。' : ''}${b.refund ? '退款：' + b.refund + '。' : ''}${b.payment ? '付款方式：' + b.payment + '。' : ''}` });
  return out.map((f) => ({ q: f.q, a: f.a.replace(/。。/g, '。').replace(/；。/g, '。') }));
}
/** 同类品牌：共同标签最多者优先，其次首推、排名相近 */
function similarBrands(ctx, b) {
  return ctx.brands.filter((x) => x !== b).map((x) => ({ ...x, shared: x.tags.filter((t) => b.tags.includes(t)) }))
    .sort((x, y) => y.shared.length - x.shared.length || (y.featured - x.featured) || Math.abs(x.rank - b.rank) - Math.abs(y.rank - b.rank))
    .slice(0, 6).map((x) => (x.shared.length ? x : { ...x, shared: [lineShort(x) || '机场'] }));
}

/* =========================================================
   按需求筛选的品牌专题 + 优惠码汇总（全部由资料库自动生成）
   ========================================================= */
const firstGroup = (b, re) => b.packageGroups.find((g) => !g.isPlans && re.test(g.key));
const COLLECTIONS = {
  cheap: {
    nav: '便宜机场推荐', short: '月付 ¥20 及以下起步', filter: (b) => b.minMonthly != null && b.minMonthly <= 20,
    h1: '便宜机场推荐：月付 ¥20 以内的魔法机场', title: '便宜机场推荐：月付 ¥20 以内的魔法机场套餐与优惠码 | 魔法工具',
    description: (n) => `便宜机场推荐：从品牌资料库筛出 ${n} 家常规周期套餐月付 ¥20 及以下起步的魔法机场，列出入门档流量、年付小包、线路与优惠码，帮助预算有限的用户低成本试用。`,
    keywords: '便宜机场 便宜的机场推荐 低价机场 平价梯子 魔法机场推荐',
    intro: ['预算有限时，最直接的办法是先看各家最便宜的一档常规周期套餐。本页从品牌资料库里筛出入门月付在 ¥20 及以下的品牌，并把入门档的月流量、年付小包和优惠码放在一起，方便横向对照。', '便宜不等于划算：入门档的月流量从几十 GB 到一百多 GB 不等，同样的价格买到的流量可能相差一倍。建议先估算自己每月大概用多少流量，再看每 GB 单价，最后结合优惠码的适用范围算实际支付金额。'],
    rule: '筛选口径：常规周期套餐（不含「限时」档、年付小包、不限时流量包）中月付价最低的一档 ≤ ¥20。',
    cols: [['入门档', (b) => { const p = cheapest(b); return p ? `${p.name}（${p.quotaText}）` : '—'; }], ['入门月付', (b) => yuan(b.minMonthly)], ['年付小包', (b) => { const g = firstGroup(b, /年付小包/); return g ? g.items[0] : '—'; }], ['优惠码', (b) => `${b.couponCode}（${b.couponDiscount}）`]],
    faq: [['月付最便宜的机场就一定最划算吗？', '不一定。入门档价格相近时，月流量可能相差很多，建议用「月付价 ÷ 月流量」算出每 GB 单价再比较，并留意优惠码是否适用于你要买的那一档。'], ['只想低成本试用，选哪种套餐？', '多数品牌没有免费试用，常见做法是先买一个月的入门档，在自己常用的时段用几天，确认满意再考虑季付或年付。']],
  },
  'large-traffic': {
    nav: '大流量机场推荐', short: '周期套餐最高档 ≥ 1000 GB/月', filter: (b) => b.maxGb != null && b.maxGb >= 1000,
    h1: '大流量机场推荐：每月 1000 GB 以上套餐对照', title: '大流量机场推荐：每月 1TB 以上的魔法机场套餐与单价 | 魔法工具',
    description: (n) => `大流量机场推荐：品牌资料库中 ${n} 家机场的周期套餐最高档达到每月 1000 GB 以上，列出最高档名称、月流量、月付价与按月付折算的每 GB 单价，适合看视频、下载与多人共用。`,
    keywords: '大流量机场 大流量机场推荐 1TB 机场 魔法机场推荐',
    intro: ['经常看高清视频、下载大文件，或者一家人共用一个订阅时，月流量很快就会成为瓶颈。本页列出周期套餐最高档在每月 1000 GB 及以上的品牌，并按月付价折算每 GB 单价。', '大流量档位通常单价更低，但一次付费金额也更高。建议先用中档套餐跑一个月，看清自己的真实用量，再决定是否升到最高档；长周期折扣能进一步降低单价，前提是确定会长期使用。'],
    rule: '筛选口径：常规周期套餐中流量最高的一档 ≥ 1000 GB/月；每 GB 单价 = 该档月付价 ÷ 月流量，仅作对照参考。',
    cols: [['最高档', (b) => { const p = topPlan(b); return p ? p.name : '—'; }], ['月流量', (b) => gbText(b.maxGb)], ['最高档月付', (b) => { const p = topPlan(b); return p ? yuan(p.prices['月付']) : '—'; }], ['每 GB 单价（月付折算）', (b) => { const p = topPlan(b); return p && p.prices['月付'] ? '¥' + (p.prices['月付'] / p.gb).toFixed(3) : '—'; }]],
    faq: [['每月 1TB 流量大概够做什么？', '流量消耗主要取决于视频清晰度与下载量。不同平台、不同码率差别很大，建议在客户端里看一个月的实际用量后再选档位。'], ['大流量套餐有设备数限制吗？', '本页品牌的设备规则各不相同，多数写明不限设备，但也有按套餐限制台数的情况，请以各品牌资料页的「设备与客户端」为准。']],
  },
  'unlimited-traffic': {
    nav: '不限时流量包机场', short: '流量不过期、用完为止', filter: (b) => b.hasUnlimitedPack,
    h1: '不限时流量包机场：流量不过期、用完为止', title: '不限时流量包机场推荐：流量不过期的魔法机场套餐对照 | 魔法工具',
    description: (n) => `不限时流量包机场推荐：品牌资料库中 ${n} 家机场提供不限时（永久）流量包，流量不按月清零、用完为止。本页列出各家流量包档位与价格，适合偶尔使用、用量不固定的人。`,
    keywords: '不限时流量包 不限时机场 永久流量 按量付费机场',
    intro: ['周期套餐每月重置流量，没用完的部分通常不结转；不限时流量包则是一次性买下一定流量，不按月清零，用完为止。对于一个月只偶尔用几次、或者需要一个备用订阅的人，这种计费方式更省钱。', '需要留意的是，不同品牌的流量包可能有设备数、优惠码或续费折扣上的差别，个别品牌的流量包还写明了有效期。购买前请对照各品牌资料页里的完整说明。'],
    rule: '筛选口径：品牌资料中列有「不限时流量包」（流量不过期，用完为止）。',
    cols: [['不限时流量包（资料原文）', (b) => { const g = firstGroup(b, /不限时/); return g ? g.items.join('；') : '—'; }]],
    faq: [['不限时流量包和周期套餐怎么选？', '每月用量稳定、较大的，周期套餐通常单价更低；用量不固定、经常几周不用的，不限时流量包不会因为月底清零而浪费。'], ['不限时流量包能用优惠码吗？', '多数品牌的优惠码只适用于周期套餐，部分写明不含不限时包，具体以各品牌资料页的优惠码说明和结算页为准。']],
  },
  yearly: {
    nav: '年付小包机场', short: '每年一次付费、每月刷新', filter: (b) => b.hasYearlySmall,
    h1: '年付小包机场：一年一付的轻量套餐对照', title: '年付机场推荐：¥100 左右一年的魔法机场年付小包对照 | 魔法工具',
    description: (n) => `年付机场推荐：品牌资料库中 ${n} 家机场提供年付小包，一年付一次、每月刷新几十 GB 流量，适合轻度使用或作为备用订阅。本页列出各家年付小包的流量、价格与线路说明。`,
    keywords: '年付机场 年付小包 备用机场 轻量机场 魔法梯子推荐',
    intro: ['年付小包是一种「一年付一次、每月刷新固定流量」的轻量套餐，常见的价格在每年一百元左右、每月几十 GB。它适合主要用来查资料、使用 AI 工具等轻度场景，也常被当作主力机场之外的备用订阅。', '不同品牌的年付小包在线路、刷新方式和优惠码适用范围上有差别，有的写明不参与优惠码，有的线路与周期套餐不同。下表直接列出资料原文，方便你逐项对照。'],
    rule: '筛选口径：品牌资料中列有「年付小包」。',
    cols: [['年付小包（资料原文）', (b) => { const g = firstGroup(b, /年付小包/); return g ? g.items.join('；') : '—'; }], ['优惠码不适用范围（资料原文）', (b) => b.couponExcluded || '资料未列明，以结算页为准']],
    faq: [['年付小包适合当主力机场吗？', '每月几十 GB 的流量更适合轻度使用。如果经常看视频或多设备共用，建议选择流量更高的周期套餐，年付小包可以作为备用。'], ['年付小包可以中途升级吗？', '资料多数没有写明升级规则，需要时请先联系品牌客服确认，并以客服答复为准。']],
  },
  iepl: {
    nav: 'IEPL 专线机场', short: '资料标注含 IEPL 线路', filter: (b) => /IEPL/.test(b.lineType),
    h1: 'IEPL 专线机场推荐：线路资料与套餐对照', title: 'IEPL 专线机场推荐：IEPL 机场套餐、节点与优惠码资料 | 魔法工具',
    description: (n) => `IEPL 专线机场推荐：品牌资料库中 ${n} 家机场的线路类型标注含 IEPL，列出各家线路描述、节点地区、协议、月付起步价与优惠码，并说明 IEPL 标注的含义与核对方法。`,
    keywords: 'IEPL 机场 IEPL 专线机场推荐 专线机场 魔法机场推荐',
    intro: ['IEPL（国际以太网专线）是机场宣传中常见的线路标注，通常用来说明跨境段走的是专用线路，而不是普通公网。本页列出品牌资料中线路类型含 IEPL 字样的品牌。', '需要注意两点：一是线路类型是品牌方的标注，普通用户无法独立核验；二是不少品牌只在部分套餐或部分地区使用 IEPL，其他档位可能是 IPLC 或 BGP 中转。下表保留资料原文，购买前请看清对应档位。术语解释见 <a href="/knowledge/#IEPLIPLC">知识百科</a>。'],
    rule: '筛选口径：品牌资料「线路类型」中出现 IEPL 字样（可能只适用于部分套餐或地区）。',
    cols: [['线路类型（资料原文）', (b) => b.lineType], ['节点地区', (b) => b.regions], ['月付起步', (b) => yuan(b.minMonthly)]],
    faq: [['IEPL 和 IPLC 有什么区别？', '两者都是跨境专线的说法，IEPL 指国际以太网专线，IPLC 指国际私有租用线路。对普通用户来说，实际体验还要看节点负载、出口带宽和你所在地的网络，线路名称只是参考之一。'], ['标注 IEPL 就一定更快吗？', '不一定。线路标注由品牌方提供，无法独立核验；不同时段、地区的实际表现可能不同，建议先买月付在常用时段试用。']],
  },
  iplc: {
    nav: 'IPLC 专线机场', short: '资料标注含 IPLC 线路', filter: (b) => /IPLC/.test(b.lineType),
    h1: 'IPLC 专线机场推荐：线路资料与套餐对照', title: 'IPLC 专线机场推荐：IPLC 机场套餐、节点与优惠码资料 | 魔法工具',
    description: (n) => `IPLC 专线机场推荐：品牌资料库中 ${n} 家机场的线路类型标注含 IPLC，列出各家线路描述、节点地区、协议、月付起步价与优惠码，并说明 IPLC 标注的含义与核对方法。`,
    keywords: 'IPLC 机场 IPLC 专线机场推荐 专线机场 魔法梯子推荐',
    intro: ['IPLC（国际私有租用线路）同样是机场常见的线路标注，用来说明跨境段走的是专用线路。本页列出品牌资料中线路类型含 IPLC 字样的品牌。', '和 IEPL 一样，IPLC 标注来自品牌方，用户无法独立核验；有的品牌全线 IPLC，有的只在年付小包或部分档位使用。下表保留资料原文，请对照自己要买的档位查看。术语解释见 <a href="/knowledge/#IEPLIPLC">知识百科</a>。'],
    rule: '筛选口径：品牌资料「线路类型」中出现 IPLC 字样（可能只适用于部分套餐或地区）。',
    cols: [['线路类型（资料原文）', (b) => b.lineType], ['节点地区', (b) => b.regions], ['月付起步', (b) => yuan(b.minMonthly)]],
    faq: [['全 IPLC 和部分 IPLC 有什么不同？', '「全 IPLC」指资料标注所有节点都走 IPLC；部分品牌只在某个套餐（例如年付小包）或某些地区使用 IPLC，购买前请看清资料原文。'], ['IPLC 机场适合什么人？', '对晚高峰稳定性比较在意的用户常会关注专线标注，但最终体验仍需在自己常用的时段实际试用来判断。']],
  },
};
function cheapest(b) { const ps = b.plans.filter((p) => !/限时/.test(p.raw) && p.prices['月付'] != null); return ps.reduce((m, p) => (!m || p.prices['月付'] < m.prices['月付'] ? p : m), null); }
function topPlan(b) { const ps = b.plans.filter((p) => !/限时/.test(p.raw) && p.prices['月付'] != null && p.gb); return ps.reduce((m, p) => (!m || p.gb > m.gb ? p : m), null); }

function collectionPage(ctx, key) {
  const C = COLLECTIONS[key];
  const path = `/brands/${key}/`;
  const list = ctx.brands.filter(C.filter);
  const cr = [['首页', '/'], ['品牌资料库', '/brands/'], [C.nav, path]];
  const faq = C.faq.map(([q, a]) => ({ q, a }));
  const body = `${hubHero(cr, 'BRAND FILTER', C.h1, C.intro[0])}
<section class="section"><div class="wrap">
<div class="prose" style="max-width:860px"><p>${C.intro[1]}</p><p class="order-note">${esc(C.rule)} 共 ${list.length} 家，${esc(ORDER_NOTE)}</p></div>
<div class="data-table-wrap"><table class="data-table coupon-table"><caption>${esc(C.nav)}（${list.length} 家，按站长指定顺序）</caption><thead><tr><th>No.</th><th>品牌</th>${C.cols.map(([h]) => `<th>${esc(h)}</th>`).join('')}<th>官方入口</th></tr></thead><tbody>
${list.map((b) => `<tr><td>${b.rank}</td><td><a href="/brands/${b.slug}/">${esc(b.display)}</a>${b.featured ? '<br><small>站长首推</small>' : ''}</td>${C.cols.map(([, f]) => `<td style="white-space:normal;text-align:left;min-width:140px">${esc(f(b))}</td>`).join('')}<td>${affButton(b, '官方入口', 'btn btn-aff btn-sm')}</td></tr>`).join('')}
</tbody></table></div>
<p class="order-note">数值取自品牌资料库（核实日期见各品牌页），价格与优惠以品牌结算页为准。推广披露：${esc(DISCLOSURE)}</p>
</div></section>
<section class="section section-alt"><div class="wrap" style="max-width:860px"><h2>常见问题</h2><div class="faq">${faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div></div></section>
<section class="section"><div class="wrap"><div class="section-head"><div><h2>其他筛选方式</h2><p>同一份品牌资料，换一个条件看。</p></div><a class="more" href="/brands/">全部品牌 →</a></div>${needGrid(ctx)}
<div class="post-grid" style="margin-top:24px">${['magic-airport-recommend', 'magic-airport-plan-guide', 'what-is-magic-airport'].map((s) => postCard(ctx.art[s])).join('')}</div></div></section>`;
  const description = C.description(list.length);
  const schema = [webPage(path, C.h1, description), breadcrumbSchema(cr), brandItemList(C.h1, list), faqSchema(faq)];
  return page({ path, title: C.title, description, body, schema, category: '品牌', keywords: C.keywords, extraText: list.map((b) => b.display).join(' ') });
}

function couponsPage(ctx) {
  const path = '/coupons/';
  const cr = [['首页', '/'], ['机场优惠码汇总', path]];
  const faq = [
    { q: '机场优惠码在哪里填写？', a: '一般在下单结算页的「优惠码」栏填写，填写后先确认价格已经变化再付款。实付金额以结算页显示为准。' },
    { q: '优惠码可以用在所有套餐上吗？', a: '不可以一概而论。不少品牌的优惠码只适用于入门档、常规周期套餐或新用户首单，年付小包和不限时流量包常被排除在外，请看表中「适用」「不适用 / 限制」两列。' },
    { q: '优惠码失效了怎么办？', a: '本页优惠码来自 2026-12 的品牌资料，品牌可能随时调整活动。如果结算页提示无效，请以品牌官网公告或客服答复为准。' },
  ];
  const body = `${hubHero(cr, 'COUPON CODES', '机场优惠码汇总：34 家魔法机场优惠码与折扣', '整理品牌资料库中全部品牌的优惠码、折扣力度、适用套餐与使用限制。优惠码在结算页填写，实付金额以结算页显示为准。')}
<section class="section"><div class="wrap">
<div class="data-table-wrap"><table class="data-table coupon-table"><caption>机场优惠码（按站长指定顺序；第 1–${ctx.featured.length} 位为站长首推）</caption><thead><tr><th>No.</th><th>品牌</th><th>优惠码</th><th>折扣</th><th>适用</th><th>不适用 / 限制</th><th>官方入口</th></tr></thead><tbody>
${ctx.brands.map((b) => `<tr${b.rank === ctx.featured.length + 1 ? ' class="group-start"' : ''}><td>${b.rank}</td><td><a href="/brands/${b.slug}/#coupon">${esc(b.display)}</a></td><td><code>${esc(b.couponCode)}</code><br><button class="copy-btn" type="button" data-code="${esc(b.couponCode)}">复制</button></td><td>${esc(b.couponDiscount)}</td><td style="white-space:normal;text-align:left;min-width:180px">${esc(b.couponScope)}</td><td style="white-space:normal;text-align:left;min-width:160px">${esc([b.couponExcluded, b.couponLimit].filter(Boolean).join('；') || '—')}</td><td>${affButton(b, '官方入口', 'btn btn-aff btn-sm')}</td></tr>`).join('')}
</tbody></table></div>
<p class="order-note">优惠码资料核对于 2026-12（各品牌核实日期见资料页）。${esc(ORDER_NOTE)} 推广披露：${esc(DISCLOSURE)}</p>
</div></section>
<section class="section section-alt"><div class="wrap" style="max-width:860px"><h2>优惠码使用说明</h2><div class="faq">${faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div></div></section>
<section class="section"><div class="wrap"><div class="section-head"><div><h2>按需求找机场</h2></div><a class="more" href="/brands/">全部品牌 →</a></div>${needGrid(ctx)}</div></section>`;
  const description = `机场优惠码汇总：灵动云 ld888、暮光加速 mm88、微风网络 weifeng90 等 ${ctx.brands.length} 家魔法机场优惠码，列出折扣、适用套餐、不适用范围与新用户限制，结算前快速核对。`;
  const schema = [webPage(path, '机场优惠码汇总', description), breadcrumbSchema(cr), brandItemList('机场优惠码汇总', ctx.brands), faqSchema(faq)];
  return page({ path, title: '机场优惠码汇总：34 家魔法机场优惠码、折扣与适用套餐 | 魔法工具', description, body, schema, category: '品牌', keywords: '机场优惠码 魔法机场优惠码 梯子优惠码 ' + ctx.brands.map((b) => b.couponCode).join(' '), extraText: ctx.brands.map((b) => `${b.display} ${b.couponCode}`).join(' ') });
}
function testBlock(t) {
  const lines = t.lines.map((l) => l.trim()).filter(Boolean);
  const items = [];
  for (const l of lines) {
    if (/^- /.test(l)) items.push(l.slice(2));
    else if (/^\s*- /.test(l)) items.push(l.replace(/^\s*- /, ''));
    else if (!l.startsWith('|')) items.push(l);
  }
  return `<div class="test-block"><h3>${esc(t.title.replace(/[【】]/g, (c) => (c === '【' ? '' : ' · ')).replace(/ · $/, ''))}</h3><ul>${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
}

/* =========================================================
   测速中心
   ========================================================= */
function regionTable(t) {
  return `<div class="data-table-wrap"><table class="data-table"><caption>${esc(t.brand)} 各地区节点延迟（${esc(t.window)}，按平均延迟由低到高）</caption><thead><tr><th>地区</th><th>节点数</th><th>响应数</th><th>超时数</th><th>平均延迟</th><th>最低</th><th>最高</th><th>平均延迟示意（0–120 ms）</th></tr></thead><tbody>${t.regions.map((r) => `<tr><td>${esc(r[0])}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4] === '—' ? '—' : r[4] + ' ms'}</td><td>${r[5] === '—' ? '—' : r[5] + ' ms'}</td><td>${r[6] === '—' ? '—' : r[6] + ' ms'}</td><td>${r[4] === '—' ? '<small>无读数</small>' : `<span class="bar" style="width:${Math.min(100, (Number(r[4]) / 120) * 100).toFixed(0)}px" aria-hidden="true"></span>`}</td></tr>`).join('')}</tbody></table></div>`;
}
function metrics(t) {
  return `<div class="metric-grid"><div class="metric"><small>节点 / 样本</small><b>${t.total}</b></div><div class="metric ok"><small>正常响应</small><b>${t.ok}</b></div><div class="metric${t.timeout ? ' bad' : ''}"><small>超时</small><b>${t.timeout}</b></div><div class="metric ok"><small>响应率</small><b>${t.rate}</b></div><div class="metric"><small>平均延迟</small><b>${t.avg}<i>ms</i></b></div><div class="metric ok"><small>最低延迟</small><b>${t.min}<i>ms</i></b></div><div class="metric bad"><small>最高延迟</small><b>${t.max}<i>ms</i></b></div><div class="metric"><small>测试时段</small><b style="font-size:16px">${t.window}</b></div></div>`;
}
function figure(img, alt, w, h, caption, eager) {
  return `<figure class="figure"><a href="/assets/img/speedtest/original/${img}.png" target="_blank" rel="noopener"><img src="/assets/img/speedtest/${img}.jpg" width="${w}" height="${h}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></a><figcaption><span>${caption}</span><a href="/assets/img/speedtest/original/${img}.png" target="_blank" rel="noopener">查看原图（PNG）</a></figcaption></figure>`;
}

function speedIndex(ctx) {
  const cr = [['首页', '/'], ['节点实测中心', '/speedtest/']];
  const L = ctx.speed.latency, BW = ctx.speed.bandwidth;
  const body = `<section class="speed-hero"><div class="wrap">${crumbs(cr)}<span class="kicker" style="color:var(--cyan)">NODE LATENCY ARCHIVE</span><h1>魔法工具 · 全球节点实测中心</h1><p>收录品牌站长提供的节点测试记录，整理不同测试时段、节点响应情况与延迟数据。</p></div></section>
<section class="section"><div class="wrap">
<div class="warn-box"><b>阅读前请注意</b><ul><li>${esc(SOURCE_NOTE)}</li><li>六组数据的测试时段、套餐、节点样本和网络环境各不相同，<b>不能把它们当成同条件的横向性能排名</b>。</li><li>客户端显示的延迟不等于下载速度；单次响应率不等于长期在线率；平均延迟不含超时节点（各组统计口径见详情页）。</li></ul></div>
<h2 style="margin:36px 0 16px">全时段测试档案</h2>
<div class="timeline">${L.map((t) => `<a class="tl-item" href="/speedtest/${t.slug}/"><span class="t">${t.window}</span><b>${esc(t.brand)}</b><small>${esc(t.period)}</small></a>`).join('')}${ctx.speed.pending.map((p) => `<div class="tl-item pending"><span class="t">${esc(p.window.split('（')[0])}</span><b>${esc(p.brand)}</b><small>内部状态：${esc(p.status)}</small></div>`).join('')}</div>
<div class="data-table-wrap" style="margin-top:24px"><table class="data-table"><caption>六组实测记录（按测试时段排列，不是性能排名）</caption><thead><tr><th>测试时段</th><th>品牌</th><th>测试日期</th><th>样本</th><th>响应 / 超时</th><th>响应率</th><th>平均（不含超时）</th><th>最低</th><th>最高</th></tr></thead><tbody>${L.map((t) => `<tr><td>${t.window}</td><td><a href="/speedtest/${t.slug}/">${esc(t.brand)}</a></td><td>${t.slug === 'lingdongyun' ? '2026-11-29' : '11-30 至 12-02 之间'}</td><td>${t.total}</td><td>${t.ok} / ${t.timeout}</td><td>${t.rate}</td><td>${t.avg} ms</td><td>${t.min} ms</td><td>${t.max} ms</td></tr>`).join('')}</tbody></table></div>
<p class="order-note">梯子云样本为截图中可识别的 49 个节点；飞猫云样本为测试套餐列表中的 19 个节点（全部节点为 63 个）。</p>
</div></section>
<section class="section section-alt"><div class="wrap"><div class="section-head"><div><h2>六组节点延迟实测图</h2><p>每组都保留站长提供的原始图片，图片下方的数据表格与原图逐项核对。</p></div></div>
<div class="speed-cards">${L.map((t) => `<a class="speed-card" href="/speedtest/${t.slug}/"><img src="/assets/img/speedtest/${t.image}.jpg" width="${t.imageW}" height="${t.imageH}" alt="${esc(t.brand)}节点延迟实测图缩略，北京时间 ${t.window}" loading="lazy" decoding="async"><div><span class="kicker">${t.window}</span><h3>${esc(t.brand)}节点延迟实测</h3><p style="margin:0 0 8px;font-size:14px;color:var(--ink-2)">${esc(t.period)}</p><div class="tags"><span class="chip">${t.total} 节点</span><span class="chip chip-ok">响应率 ${t.rate}</span><span class="chip">平均 ${t.avg} ms</span></div></div></a>`).join('')}</div>
</div></section>
<section class="section"><div class="wrap"><div class="section-head"><div><h2>带宽测速：灵动云 Cloudflare Speed Test</h2><p>这是与上方延迟图不同工具、不同时段的数据，单独展示，不与客户端延迟合并计算。</p></div><a class="more" href="/speedtest/lingdongyun/#bandwidth">查看完整数据 →</a></div>
${bandwidthTable(BW)}
</div></section>
<section class="section section-alt"><div class="wrap"><div class="section-head"><div><h2>怎样读这些数据</h2><p>两篇配套文章：读图方法与六组记录的完整解读。</p></div></div><div class="post-grid">${['how-to-read-node-latency', 'speedtest-archive-2026'].map((s) => postCard(ctx.art[s])).join('')}</div></div></section>`;
  const schema = [webPage('/speedtest/', '魔法工具 · 全球节点实测中心', '站长提供的节点测试记录'), breadcrumbSchema(cr), { '@type': 'ItemList', itemListElement: L.map((t, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/speedtest/${t.slug}/`), name: `${t.brand}节点延迟实测（${t.window}）` })) }];
  return page({ path: '/speedtest/', title: '魔法机场节点测速：六个时段的机场节点延迟实测记录 | 魔法工具', description: '魔法工具节点实测中心：收录暮光加速、隐形人、飞猫云、梯子云、飞V、灵动云六组站长提供的节点延迟实测图，附各地区延迟表、响应率与统计口径说明。', body, schema, category: '实测', keywords: '魔法机场节点测速 机场节点延迟 节点实测' });
}
function bandwidthTable(BW) {
  return `<div class="data-table-wrap"><table class="data-table"><caption>${esc(BW.brand)} · ${esc(BW.tool)} · 测试时段 ${esc(BW.window)} · ${esc(BW.date)}</caption><thead><tr><th>节点</th><th>测速服务器</th><th>实测时刻</th><th>下载</th><th>上传</th><th>延迟</th><th>抖动</th><th>丢包</th></tr></thead><tbody>${BW.rows.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]} Mbps</td><td>${r[4]} Mbps</td><td>${r[5]} ms</td><td>${r[6]} ms</td><td>${r[7]}</td></tr>`).join('')}</tbody></table></div><p class="order-note">${esc(BW.note)} 来源：${esc(BW.source)}。</p>`;
}

function speedPage(ctx, t) {
  const b = ctx.brandMap[t.slug];
  const cr = [['首页', '/'], ['节点实测中心', '/speedtest/'], [`${t.brand} ${t.window}`, `/speedtest/${t.slug}/`]];
  const isLd = t.slug === 'lingdongyun';
  const others = ctx.speed.latency.filter((x) => x.slug !== t.slug);
  const body = `<section class="speed-hero"><div class="wrap">${crumbs(cr)}<span class="kicker" style="color:var(--cyan)">${esc(t.period)}</span><h1>${esc(t.brand)}节点延迟实测 · ${t.window}</h1><p>测试日期：${esc(t.date)}　测试地区：中国（未注明省市与运营商）　时区：北京时间 UTC+8${t.protocol ? '　协议：' + esc(t.protocol) : ''}</p></div></section>
<div class="wrap"><div class="speed-layout">
${figure(t.image, `${t.brand}宽带节点实测图：北京时间 ${t.window}，${t.total} 个节点中 ${t.ok} 个响应，平均延迟 ${t.avg} ms`, t.imageW, t.imageH, `原始测速图（${esc(t.source)}）`, true)}
<div>
<h2 style="margin-top:0">核心数据</h2>
${metrics(t)}
<p class="order-note">样本：${esc(t.sample)}。统计口径：${esc(t.scope)}</p>
${t.timeoutNodes.length ? `<p><b>超时节点：</b>${t.timeoutNodes.map(esc).join('、')}</p>` : '<p><b>超时节点：</b>无</p>'}
${t.helpers.length ? `<p><b>辅助策略（不计入统计）：</b>${t.helpers.map(([k, v]) => `${esc(k)} ${esc(v)}`).join('　')}</p>` : ''}
<h2>各地区节点统计</h2>
${regionTable(t)}
${t.perNode ? `<h3>逐节点延迟（ms，按节点编号）</h3><div class="data-table-wrap"><table class="data-table"><thead><tr><th>节点</th><th style="text-align:left">延迟读数</th></tr></thead><tbody>${t.perNode.map(([k, v]) => `<tr><td>${esc(k)}</td><td style="text-align:left;white-space:normal">${esc(v)}</td></tr>`).join('')}</tbody></table></div>` : ''}
<h2>数据解释</h2>
<ul>${t.notes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
<h2>适合时段与人群</h2>
<p>${esc(t.fit)}</p>
<div class="warn-box" style="margin-top:18px"><b>测试来源说明</b><ul><li>数据来源：${esc(t.source)}。</li><li>${esc(t.caveat)}</li><li>读数为客户端显示的节点延迟，不等于下载速度，也不等同于真实跨境往返时延；响应率不等于长期在线率。</li><li>不同品牌的实测图测试时段和网络环境不同，不宜直接横向比较。</li></ul></div>
</div></div>
${isLd ? `<section class="section" id="bandwidth" style="padding-top:8px"><h2>带宽测速：Cloudflare Speed Test（单独口径）</h2><p>以下数据来自另一张站长提供的 Cloudflare Speed Test 汇总图，测试工具、时段与上方延迟图不同，<b>不与客户端延迟合并计算</b>。图片未标注测试日期。</p>${figure(BW_IMG(ctx), '灵动云全球节点 Cloudflare Speed Test 实测报告：新加坡、日本、美国、香港四个节点的下载、上传、延迟、抖动与丢包', ctx.speed.bandwidth.imageW, ctx.speed.bandwidth.imageH, '原始测速图（站长提供，已隐藏 IP 与 ASN）', false)}<div style="margin-top:16px">${bandwidthTable(ctx.speed.bandwidth)}</div></section>` : ''}
<section class="section" style="padding-top:16px"><div class="aff-panel"><b>${esc(b.display)} 品牌资料</b><p style="margin:6px 0 0">套餐价格、流量规则、客户端与优惠码 <code>${esc(b.couponCode)}</code> 见品牌资料页。</p><div class="btns"><a class="btn btn-ghost" href="/brands/${b.slug}/">查看品牌详细资料</a>${affButton(b, '了解套餐与优惠')}</div><small>推广披露：${esc(DISCLOSURE)}</small></div></section>
<section class="section" style="padding-top:0"><h2>其他时段的实测记录</h2><div class="timeline" style="grid-template-columns:repeat(auto-fill,minmax(160px,1fr))">${others.map((x) => `<a class="tl-item" href="/speedtest/${x.slug}/"><span class="t">${x.window}</span><b>${esc(x.brand)}</b><small>${esc(x.period)}</small></a>`).join('')}</div></section>
</div>`;
  const title = `${t.brand}节点延迟实测（${t.window}）：${t.total} 个节点数据整理 | 魔法工具`;
  const description = `${t.brand}站长提供的节点延迟实测图，北京时间 ${t.window}（${t.period.split(' / ')[0]}）：${t.total} 个节点中 ${t.ok} 个响应，响应率 ${t.rate}，平均延迟 ${t.avg} ms，附各地区数据表与统计口径。`;
  const schema = [webPage(`/speedtest/${t.slug}/`, `${t.brand}节点延迟实测 · ${t.window}`, description, { primaryImageOfPage: { '@type': 'ImageObject', contentUrl: abs(`/assets/img/speedtest/original/${t.image}.png`), caption: `${t.brand}宽带节点实测图（${t.window}）` } }), breadcrumbSchema(cr)];
  return page({ path: `/speedtest/${t.slug}/`, title, description, body, schema, image: `/assets/img/speedtest/${t.image}.jpg`, category: '实测', keywords: `${t.brand} 节点延迟 ${t.window} 测速` });
}
const BW_IMG = (ctx) => ctx.speed.bandwidth.image;

/* =========================================================
   文章
   ========================================================= */
function articlePage(ctx, a) {
  const m = a.meta;
  const c = CATS[m.category];
  const cr = [['首页', '/'], [c.name, c.url], [m.h1.length > 22 ? m.h1.slice(0, 22) + '…' : m.h1, a.url]];
  const related = (m.related || []).map((s) => ctx.art[s]).filter(Boolean);
  const brands = a.usedBrands.map((s) => ctx.brandMap[s]).filter((x, i, arr) => arr.indexOf(x) === i);
  const faq = m.faq || [];
  const needDisclosure = brands.length && !/\/disclosure\//.test(a.body);
  const body = `<article>
<header class="article-hero"><div class="wrap">${crumbs(cr)}
<h1>${esc(m.h1)}</h1>
<div class="article-meta"><a class="chip chip-v" href="${c.url}">${esc(c.name)}</a><span>更新于 <time datetime="${m.updated}">${m.updated}</time></span><span>约 ${m.readingMinutes || Math.ceil(a.words / 450)} 分钟阅读</span><span class="byline">作者 / 编辑：<a href="${ctx.author.url}" rel="author">${esc(ctx.author.name)}</a></span></div>
</div></header>
<div class="wrap article-layout">
<div class="prose">
${a.body}
${faq.length ? `<section class="faq" aria-labelledby="faq-h"><h2 id="faq-h">常见问题</h2>${faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</section>` : ''}
${needDisclosure ? `<p class="disclosure-line">文中品牌卡片含推广链接，详见<a href="/disclosure/">推广披露</a>。品牌资料来自站长提供的品牌资料库，以品牌官网与结算页为准。</p>` : ''}
${authorCard(ctx.author)}
</div>
<aside><div class="aside-stick">
${a.toc.length ? `<nav class="toc" aria-label="文章目录"><h2>目录</h2><ol>${a.toc.map((t) => `<li><a href="#${t.id}">${esc(t.text)}</a></li>`).join('')}${faq.length ? '<li><a href="#faq-h">常见问题</a></li>' : ''}</ol></nav>` : ''}
${brands.length ? `<div class="side-card"><h2>本文提到的品牌</h2><ul>${brands.map((b) => `<li><a href="/brands/${b.slug}/">${esc(b.display)} · 资料档案</a></li>`).join('')}</ul></div>` : ''}
<div class="side-card"><h2>所属专题</h2><ul><li><a href="${c.url}">${esc(c.name)}专题</a></li><li><a href="/knowledge/">知识百科 · 术语速查</a></li><li><a href="/brands/">品牌资料库</a></li></ul></div>
</div></aside>
</div>
</article>
${related.length ? `<section class="related"><div class="wrap"><h2>相关阅读</h2><div class="post-grid">${related.map((r) => postCard(r)).join('')}</div></div></section>` : ''}`;
  const schema = [
    { '@type': 'Article', '@id': abs(a.url) + '#article', headline: m.h1, name: m.title, description: m.description, inLanguage: 'zh-CN', datePublished: m.published, dateModified: m.updated, author: { '@id': personId(ctx.author) }, editor: { '@id': personId(ctx.author) }, publisher: { '@id': SITE.url + '/#org' }, mainEntityOfPage: abs(a.url), image: abs(SITE.ogImage), keywords: (m.keywords || []).join(', '), articleSection: c.name, wordCount: a.words },
    personSchema(ctx.author),
    ORG,
    breadcrumbSchema(cr),
  ];
  if (faq.length) schema.push({ '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
  return page({ path: a.url, title: m.title.includes('魔法工具') ? m.title : `${m.title} | 魔法工具`, ogTitle: m.title, description: m.description, body, schema, ogType: 'article', progress: true, category: c.name, keywords: (m.keywords || []).join(' '), extraHead: `<meta name="author" content="${esc(ctx.author.name)}"><meta property="article:author" content="${abs(ctx.author.url)}"><meta property="article:published_time" content="${m.published}"><meta property="article:modified_time" content="${m.updated}">`, extraText: textOnly(a.body).slice(0, 400) });
}

/* =========================================================
   作者（资料只取自 source-data/mengzinan-author.md）
   ========================================================= */
const personId = (au) => abs(au.url) + '#person';
const personSchema = (au) => ({ '@type': 'Person', '@id': personId(au), name: au.name, url: abs(au.url), jobTitle: au.jobTitle, description: au.shortBio, knowsAbout: au.focus, worksFor: { '@id': SITE.url + '/#org' } });
const DATA_ROLE_NOTE = '本站品牌资料与节点测速图由品牌站长提供，作者负责整理、撰写与编辑；测速数据不是作者或本站的独立实测。';
function authorCard(au) {
  return `<aside class="author-card" aria-label="关于作者"><span class="author-avatar" aria-hidden="true">${esc(au.name.slice(0, 1))}</span><div><span class="kicker">作者 / 编辑</span><b class="author-name"><a href="${au.url}" rel="author">${esc(au.name)}</a> · ${esc(au.shortRole)}</b><p>${esc(au.shortBio)}</p><a class="more" href="${au.url}">查看作者介绍与全部文章 →</a></div></aside>`;
}
function authorPage(ctx) {
  const au = ctx.author;
  const cr = [['首页', '/'], ['关于', '/about/'], [`作者：${au.name}`, au.url]];
  const body = `<section class="page-hero author-hero"><div class="wrap">${crumbs(cr)}
<div class="author-hero-row"><span class="author-avatar author-avatar-lg" aria-hidden="true">${esc(au.name.slice(0, 1))}</span><div><span class="kicker">AUTHOR · 作者 / 编辑</span><h1>${esc(au.name)}</h1><p class="author-roles">${au.roles.map((r) => `<span class="chip">${esc(r)}</span>`).join('')}</p></div></div>
<p class="author-short">${esc(au.shortBio)}</p>
${au.motto ? `<blockquote class="author-motto">${esc(au.motto)}</blockquote>` : ''}</div></section>
<div class="wrap"><div class="plain prose" style="max-width:760px">
${au.bodyHtml}
<div class="warn-box" style="margin-top:22px"><b>资料与测速说明</b><p style="margin:6px 0 0">${esc(DATA_ROLE_NOTE)}品牌展示顺序：${esc(ORDER_NOTE)}</p></div>
</div></div>
<section class="section section-alt"><div class="wrap"><div class="section-head"><div><h2>${esc(au.name)}撰写的文章</h2><p class="lede">共 ${ctx.articles.length} 篇，按更新时间排列。</p></div><a class="more" href="/articles/">全部文章 →</a></div><div class="post-grid">${ctx.articles.map((a) => postCard(a)).join('')}</div></div></section>`;
  const description = `${au.name}：${au.tagline}。${au.shortBio}魔法工具文章作者与编辑。`.slice(0, 160);
  const schema = [
    { '@type': 'ProfilePage', '@id': abs(au.url) + '#page', url: abs(au.url), name: `关于作者：${au.name}`, description, inLanguage: 'zh-CN', isPartOf: { '@id': SITE.url + '/#website' }, mainEntity: { '@id': personId(au) }, dateModified: SITE.today },
    personSchema(au),
    ORG,
    breadcrumbSchema(cr),
    itemListSchema(ctx.articles),
  ];
  return page({ path: au.url, title: `${au.name}：魔法工具作者与编辑，${au.roles.slice(0, 2).join('、')} | 魔法工具`, description, body, schema, ogType: 'profile', category: '作者', keywords: `${au.name} 作者 编辑 机场 VPN 网络连接`, extraHead: `<meta name="author" content="${esc(au.name)}">`, extraText: au.intro.join(' ') });
}

function articlesIndex(ctx) {
  const cr = [['首页', '/'], ['全部文章', '/articles/']];
  const groups = Object.entries(CATS).map(([k, c]) => [c, ctx.articles.filter((a) => a.meta.category === k)]).filter(([, l]) => l.length);
  const body = `${pageHero(cr, 'ALL ARTICLES', '魔法工具全部文章', `共 ${ctx.articles.length} 篇原创文章，按专题分组。品牌相关数据均取自已核实的品牌资料库。`)}
${groups.map(([c, l], i) => `<section class="section${i % 2 ? ' section-alt' : ''}"><div class="wrap"><div class="section-head"><div><h2>${esc(c.name)}</h2></div><a class="more" href="${c.url}">进入专题 →</a></div><div class="post-grid">${l.map((a) => postCard(a)).join('')}</div></div></section>`).join('')}`;
  return page({ path: '/articles/', title: '魔法工具全部文章：魔法上网、梯子、机场、VPN 与客户端教程 | 魔法工具', description: `魔法工具全部 ${ctx.articles.length} 篇原创文章目录，涵盖魔法上网基础、魔法梯子选择、魔法机场套餐、VPN 知识、Clash/Shadowrocket/V2RayN 教程与节点实测解读。`, body, schema: [webPage('/articles/', '魔法工具全部文章', '文章目录'), breadcrumbSchema(cr), itemListSchema(ctx.articles)], category: '目录', keywords: '魔法工具文章' });
}

/* =========================================================
   站务页
   ========================================================= */
function plainPage(path, crumbLabel, kicker, h1, lead, inner, title, description) {
  const cr = [['首页', '/'], [crumbLabel, path]];
  const body = `${pageHero(cr, kicker, h1, lead)}<div class="wrap"><div class="plain prose" style="max-width:760px">${inner}</div></div>`;
  return page({ path, title, description, body, schema: [webPage(path, h1, description), breadcrumbSchema(cr)], category: '站务', keywords: h1 });
}
function about(ctx) {
  const au = ctx.author;
  return plainPage('/about/', '关于', 'ABOUT', '关于魔法工具 Magic Tools', '魔法工具（mofagj.blog）是一个围绕魔法上网、魔法梯子、魔法机场与 VPN 知识的中文资料门户。', `
<h2>我们做什么</h2><p>本站把三类内容放在一起：一是通俗的魔法上网知识与客户端教程；二是 34 家机场品牌（其中 21 家为站长首推）的资料档案，包含套餐价格、线路、客户端、优惠码与核实日期；三是品牌站长提供的节点测速记录，附统计口径与原始图片。</p>
<h2>内容原则</h2><ul><li>先核实，再发布：品牌资料只取自站长提供的品牌资料库，资料没写的内容不补写。</li><li>测速不夸大：所有测速都标明提供方、测试时段与统计口径，不做跨时段的性能排名。</li><li>不伪造：不编造用户评价、购买人数、评分或测试次数。</li><li>本站没有进行独立实验室测试，也不是任何品牌的官方网站。</li></ul>
<h2>作者与编辑</h2><p>本站文章由 <a href="${au.url}" rel="author">${esc(au.name)}</a> 撰写与编辑。${esc(au.name)} · ${esc(au.shortRole)}：${esc(au.shortBio)}</p><p>${esc(DATA_ROLE_NOTE)}<a href="${au.url}">查看作者介绍 →</a></p>
<h2>品牌展示顺序</h2><p>${esc(ORDER_NOTE)}</p>
<h2>推广合作</h2><p>${esc(DISCLOSURE)} 详见 <a href="/disclosure/">推广披露</a>。</p>
<h2>联系方式</h2><p>暂未公开。</p>
<h2>合规提示</h2><p>${esc(LEGAL_NOTE)}</p>`, '关于魔法工具 Magic Tools：网站定位与内容原则 | 魔法工具', '关于魔法工具（mofagj.blog）：网站定位、内容来源、品牌展示顺序说明、推广合作与内容原则。');
}
function disclosure() {
  return plainPage('/disclosure/', '推广披露', 'DISCLOSURE', '推广披露', esc(DISCLOSURE), `
<h2>哪些链接是推广链接</h2><p>品牌卡片与品牌资料页中标注"访问品牌官方入口""了解套餐与优惠"的按钮，均为对应品牌的推广链接，链接带有 <code>rel="sponsored nofollow"</code> 标记。每个推广链接只对应它所在卡片的品牌，不会互相替换。</p>
<h2>推广如何影响内容</h2><ul><li>${esc(ORDER_NOTE)}</li><li>「站长首推」是站长的展示安排，不是对品牌服务质量的认证；未列入首推的品牌也不代表更差。</li><li>推广合作不代表本站对品牌服务质量作出认证或担保。</li><li>品牌资料、套餐价格与测速图由品牌站长提供，本站负责整理与展示；价格与优惠以品牌官网结算页为准。</li></ul>
<h2>对用户价格的影响</h2><p>通过推广链接购买不会增加你的购买价格。是否使用优惠码、优惠是否生效，以品牌结算页显示为准。</p>`, '推广披露：魔法工具的推广链接与佣金说明 | 魔法工具', '魔法工具推广披露：本站部分品牌链接为推广链接，可能获得佣金但不增加用户购买价格；品牌展示顺序为站长指定顺序，非独立测速排名。');
}
function privacy() {
  return plainPage('/privacy/', '隐私政策', 'PRIVACY', '隐私政策', '本站是静态网站，不要求注册，也不收集你主动填写的个人信息。', `
<h2>本站收集的信息</h2><p>本站不设账号系统、评论或表单。站内搜索在你的浏览器本地完成，搜索词不会发送到本站服务器以外的地方。</p>
<h2>服务器日志</h2><p>与所有网站一样，托管服务器可能记录访问日志（如 IP 地址、浏览器类型、访问时间），用于安全与故障排查。</p>
<h2>第三方链接</h2><p>点击品牌推广链接后，你将进入品牌自己的网站，其数据处理适用该品牌的隐私政策。本站无法控制第三方网站的行为。</p>
<h2>Cookie</h2><p>本站本身不设置用于追踪的 Cookie。</p>
<h2>更新</h2><p>本政策最近更新于 2026-12-19。</p>`, '隐私政策：魔法工具如何处理访问数据 | 魔法工具', '魔法工具隐私政策：本站为静态网站，不设账号与表单，站内搜索在本地完成；说明服务器日志、第三方推广链接与 Cookie 的处理方式。');
}
function sources(ctx) {
  return plainPage('/sources/', '资料来源说明', 'SOURCES', '资料来源说明', esc(SOURCE_NOTE), `
<h2>品牌资料</h2><p>${ctx.brands.length} 家品牌的资料全部来自站长提供的《机场资料库（34 家）》2026-12-19 版，推广链接与资料库排名表逐家一致。每个品牌页底部写明该品牌的资料核实日期与更新日期。</p>
<h2>节点延迟实测图</h2><ul>${ctx.speed.latency.map((t) => `<li><a href="/speedtest/${t.slug}/">${esc(t.brand)}</a>：${t.window}，${esc(t.date)}；${esc(t.source)}。</li>`).join('')}</ul>
<h2>带宽测速图</h2><p>灵动云 Cloudflare Speed Test 四节点汇总图：测试时段 01:08–01:15，图片未标注日期。与客户端延迟数据分开展示。</p>
<h2>品牌方提供的测速</h2><p>部分品牌页列出"品牌方提供测速"（MiaoKo 测速机器人等），均为品牌方提供，测试线路带宽远高于一般家庭宽带，读数不代表日常使用速度。</p>
<h2>待补充资料</h2><ul><li>浪网：待补充原始测速图。</li><li>${ctx.brands.filter((b) => !b.hasSpeedtest && !b.speedtestPending).map((b) => esc(b.display)).join('、')}：暂无站长原始节点延迟实测图（部分品牌页附有品牌方提供的测速文字记录）。</li></ul>
<h2>本站不做的事</h2><p>本站没有进行独立实验室测试；不修改测速图片中的任何数字；不编造用户评价、评分、购买人数或测试次数。</p>`, '资料来源说明：品牌资料与节点测速图的来源与口径 | 魔法工具', '魔法工具资料来源说明：品牌资料来自站长提供的机场资料库，节点测速图由品牌站长提供，列明各组测试时段、日期与待补充资料。');
}
function searchPage() {
  const cr = [['首页', '/'], ['站内搜索', '/search/']];
  const body = `${pageHero(cr, 'SEARCH', '站内搜索', '搜索文章标题、关键词与品牌名称。')}<div class="wrap search-page" style="padding:32px 0 72px;max-width:820px"><form id="search-form" class="search-box" action="/search/" method="get" role="search"><label class="sr-only" for="q">搜索关键词</label><input id="q" name="q" type="search" placeholder="例如：魔法机场、Clash、灵动云、优惠码" autocomplete="off"><button class="btn btn-primary" type="submit">搜索</button></form><p id="search-status" aria-live="polite" style="color:var(--ink-3);margin-top:14px">正在加载搜索索引…</p><noscript><p>搜索需要启用 JavaScript。你也可以直接浏览 <a href="/articles/">全部文章</a> 与 <a href="/brands/">品牌资料库</a>。</p></noscript><ul id="search-results" class="search-results"></ul></div>`;
  return page({ path: '/search/', title: '站内搜索 | 魔法工具', description: '在魔法工具站内搜索文章标题、关键词与品牌名称。', body, noindex: true, schema: [breadcrumbSchema(cr)], skipIndex: true });
}
function notFound() {
  const body = `<section class="portal"><div class="wrap" style="padding:90px 0;text-align:center"><span class="kicker">404 · PAGE NOT FOUND</span><h1 style="margin:16px auto">这扇传送门没有通往任何地方</h1><p class="portal-sub" style="margin:0 auto 28px">页面可能已移动或不存在。可以从下面的入口继续浏览。</p><p><a class="btn btn-primary" href="/">返回首页</a> <a class="btn btn-ghost" href="/search/">站内搜索</a> <a class="btn btn-ghost" href="/brands/">品牌资料库</a></p></div></section>`;
  return page({ path: '/404.html', title: '页面不存在 | 魔法工具', description: '页面不存在，请返回魔法工具首页或使用站内搜索。', body, noindex: true, skipIndex: true, skipSitemap: true });
}

module.exports = { authorPage, ARTICLE_ORDER, home, hubPage, HUBS, knowledge, tutorials, brandsIndex, brandPage, COLLECTIONS, collectionPage, couponsPage, speedIndex, speedPage, articlePage, articlesIndex, about, disclosure, privacy, sources, searchPage, notFound };
