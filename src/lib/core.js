'use strict';
/** 公共工具、站点配置、页面骨架与通用组件 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const cfgFile = path.join(ROOT, 'site.config.json');
const userCfg = fs.existsSync(cfgFile) ? JSON.parse(fs.readFileSync(cfgFile, 'utf8')) : {};

const SITE = {
  url: 'https://mofagj.blog',
  name: '魔法工具',
  nameEn: 'Magic Tools',
  lang: 'zh-CN',
  today: '2026-12-19',
  bingVerification: userCfg.bingVerification || '',
  indexNowKey: userCfg.indexNowKey || '',
  ogImage: '/assets/img/og-default.png',
};

const DISCLOSURE = '本站部分品牌链接为推广链接，网站可能通过推广合作获得佣金，但不会因此增加用户购买价格。品牌信息以现有资料、品牌提供内容及实际购买页面为准。';
const SOURCE_NOTE = '本专题部分品牌资料、套餐信息及节点测试图片由品牌站长提供，本站负责整理、分类与内容展示。测试结果仅代表对应测试时间、地区、套餐及测试环境，不代表所有用户的长期使用表现。';
const ORDER_NOTE = '品牌展示顺序为站长指定顺序（第 1–21 位为站长首推，第 22–34 位为其他收录品牌），不是第三方独立测速排名，也不是客观性能排名。';
const LEGAL_NOTE = '请遵守所在地法律法规，仅将网络工具用于合法用途。';

const CATS = {
  'magic-internet': { name: '魔法上网', url: '/magic-internet/' },
  'magic-ladder': { name: '魔法梯子', url: '/magic-ladder/' },
  'magic-airport': { name: '魔法机场', url: '/magic-airport/' },
  'magic-vpn': { name: '魔法 VPN', url: '/magic-vpn/' },
  tutorials: { name: '客户端教程', url: '/tutorials/' },
  speedtest: { name: '节点实测', url: '/speedtest/' },
};

const NAV = [
  ['/magic-internet/', '魔法上网'],
  ['/magic-ladder/', '魔法梯子'],
  ['/magic-airport/', '魔法机场'],
  ['/magic-vpn/', '魔法 VPN'],
  ['/tutorials/', '客户端教程'],
  ['/brands/', '品牌资料库'],
  ['/speedtest/', '实测中心'],
  ['/knowledge/', '知识百科'],
];

/** 品牌筛选专题（由品牌资料自动生成，见 pages.js COLLECTIONS） */
const COLLECTION_LINKS = [
  ['/brands/cheap/', '便宜机场（月付 ¥20 内）'],
  ['/brands/large-traffic/', '大流量机场'],
  ['/brands/unlimited-traffic/', '不限时流量包机场'],
  ['/brands/yearly/', '年付小包机场'],
  ['/brands/iepl/', 'IEPL 专线机场'],
  ['/brands/iplc/', 'IPLC 专线机场'],
];

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const abs = (p) => SITE.url + p;
const yuan = (n) => (n == null ? '—' : '¥' + (Number.isInteger(n) ? n : String(n)));
const gbText = (n) => (n == null ? '—' : n >= 1000 && n % 1000 === 0 ? n / 1000 + ' TB' : n + ' GB');
const textOnly = (html) => String(html).replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();

let logoSeq = 0;
function logo(size = 32) {
  const id = 'lg' + ++logoSeq;
  return `<svg viewBox="0 0 32 32" width="${size}" height="${size}" aria-hidden="true" focusable="false"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5ee1ff"/><stop offset="1" stop-color="#7c5cff"/></linearGradient></defs><circle cx="16" cy="16" r="13" fill="none" stroke="url(#${id})" stroke-width="2.4"/><circle cx="16" cy="16" r="7.6" fill="none" stroke="#c9bcff" stroke-width="1.2" stroke-dasharray="2 2.4"/><path d="M16 9.4l1.7 4.9 4.9 1.7-4.9 1.7L16 22.6l-1.7-4.9L9.4 16l4.9-1.7z" fill="#fff"/></svg>`;
}

function monogram(brand, cls = '') {
  const ch = brand.display.trim().charAt(0);
  const h = (brand.rank * 23 + 250) % 360;
  return `<span class="monogram ${cls}" style="background:linear-gradient(135deg,hsl(${h} 78% 62%),hsl(${(h + 34) % 360} 66% 38%))" aria-hidden="true">${esc(ch)}</span>`;
}

function affButton(brand, label = '访问品牌官方入口', cls = 'btn btn-aff') {
  return `<a class="${cls}" href="${esc(brand.affUrl)}" rel="sponsored nofollow noopener" target="_blank" data-brand="${brand.slug}">${esc(label)}<span class="sr-only">（${esc(brand.display)} 推广链接，新窗口打开）</span></a>`;
}

function crumbs(items) {
  // items: [[label, url]]，最后一项为当前页
  const li = items.map(([label, url], i) => (i === items.length - 1 ? `<li aria-current="page">${esc(label)}</li>` : `<li><a href="${url}">${esc(label)}</a></li>`)).join('');
  return `<nav class="crumbs" aria-label="面包屑导航"><ol>${li}</ol></nav>`;
}

function breadcrumbSchema(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([label, url], i) => ({ '@type': 'ListItem', position: i + 1, name: label, item: abs(url) })),
  };
}

const ORG = { '@type': 'Organization', '@id': SITE.url + '/#org', name: '魔法工具 Magic Tools', url: SITE.url + '/', logo: { '@type': 'ImageObject', url: SITE.url + '/assets/img/logo-512.png' } };

function header(current) {
  const links = NAV.map(([u, l]) => `<a href="${u}"${current && current.startsWith(u) ? ' aria-current="page"' : ''}>${l}</a>`).join('');
  return `<a class="skip" href="#main">跳到正文</a>
<header class="site-header"><div class="wrap">
<a class="brand-mark" href="/" aria-label="魔法工具 Magic Tools 首页">${logo(32)}<span>魔法工具<small>MAGIC TOOLS</small></span></a>
<button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-nav">菜单</button>
<nav class="nav" id="site-nav" aria-label="主导航">${links}</nav>
<a class="nav-search" href="/search/">搜索</a>
</div></header>`;
}

function footer() {
  return `<footer class="site-footer"><div class="wrap">
<div class="foot-grid">
<div><a class="brand-mark" href="/">${logo(30)}<span>魔法工具<small>MAGIC TOOLS</small></span></a>
<p>魔法工具（mofagj.blog）是一个整理魔法上网知识、客户端教程与机场品牌资料的中文知识门户。品牌资料与测速图由品牌站长提供，本站负责整理与展示。</p></div>
<div><h2>专题</h2><ul><li><a href="/magic-internet/">魔法上网</a></li><li><a href="/magic-ladder/">魔法梯子</a></li><li><a href="/magic-airport/">魔法机场</a></li><li><a href="/magic-vpn/">魔法 VPN</a></li><li><a href="/knowledge/">知识百科</a></li></ul></div>
<div><h2>资料</h2><ul><li><a href="/brands/">品牌资料库</a></li><li><a href="/coupons/">机场优惠码汇总</a></li><li><a href="/speedtest/">节点实测中心</a></li><li><a href="/tutorials/">客户端教程</a></li><li><a href="/articles/">全部文章</a></li><li><a href="/search/">站内搜索</a></li></ul></div>
<div><h2>按需求找机场</h2><ul>${COLLECTION_LINKS.map(([u, l]) => `<li><a href="${u}">${l}</a></li>`).join('')}</ul></div>
<div><h2>关于</h2><ul><li><a href="/about/">关于魔法工具</a></li><li><a href="/author/mengzinan/">关于作者</a></li><li><a href="/sources/">资料来源说明</a></li><li><a href="/disclosure/">推广披露</a></li><li><a href="/privacy/">隐私政策</a></li><li><a href="/sitemap.xml">Sitemap</a></li><li>联系方式：暂未公开</li></ul></div>
</div>
<div class="foot-note"><p>推广披露：${esc(DISCLOSURE)}</p><p>${esc(LEGAL_NOTE)} 测速数据仅代表对应测试时间与环境，延迟不等于下载速度，响应率不等于长期在线率。</p><p>© 2026 魔法工具 Magic Tools · mofagj.blog</p></div>
</div></footer>`;
}

/**
 * 页面骨架
 * opts: { path, title, description, body, schema[], ogType, image, noindex, navCurrent, extraHead, progress }
 */
function layout(o) {
  const canonical = abs(o.path);
  const image = abs(o.image || SITE.ogImage);
  const graph = [...(o.schema || [])];
  const ld = graph.length ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>` : '';
  return `<!DOCTYPE html>
<html lang="${SITE.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.description)}">
<link rel="canonical" href="${canonical}">
${o.noindex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
${SITE.bingVerification ? `<meta name="msvalidate.01" content="${esc(SITE.bingVerification)}">` : ''}
<meta name="theme-color" content="#0b0820">
<meta property="og:site_name" content="魔法工具 Magic Tools">
<meta property="og:locale" content="zh_CN">
<meta property="og:type" content="${o.ogType || 'website'}">
<meta property="og:title" content="${esc(o.ogTitle || o.title)}">
<meta property="og:description" content="${esc(o.description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${image}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="apple-touch-icon" href="/assets/img/logo-180.png">
<link rel="stylesheet" href="/assets/css/site.css?v=${o.assetVersion || '1'}">
<link rel="alternate" type="application/rss+xml" title="魔法工具 Magic Tools" href="/feed.xml">
${o.extraHead || ''}${ld}
</head>
<body>
${o.progress ? '<div class="progress" aria-hidden="true"></div>' : ''}${header(o.navCurrent || o.path)}
<main id="main">
${o.body}
</main>
${footer()}
<script src="/assets/js/site.js?v=${o.assetVersion || '1'}" defer></script>
</body>
</html>
`;
}

module.exports = { SITE, DISCLOSURE, SOURCE_NOTE, ORDER_NOTE, LEGAL_NOTE, CATS, NAV, ORG, COLLECTION_LINKS, esc, abs, yuan, gbText, textOnly, logo, monogram, affButton, crumbs, breadcrumbSchema, layout, ROOT };
