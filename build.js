'use strict';
/**
 * 魔法工具 Magic Tools — 静态站点生成器（零依赖）
 * 用法：node build.js        → 输出到 dist/
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { SITE, CATS, esc, abs, textOnly } = require('./src/lib/core');
const { loadBrands } = require('./src/data/brands');
const speed = require('./src/data/speedtests');
const { loadAuthor } = require('./src/data/author');
const { loadArticles } = require('./src/lib/content');
const P = require('./src/lib/pages');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');

function rmrf(p) { if (fs.existsSync(p)) fs.rmSync(p, { recursive: true, force: true }); }
function write(rel, content) {
  const f = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, content);
}
function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    if (e.isDirectory()) copyDir(s, d); else fs.copyFileSync(s, d);
  }
}

function main() {
  const t0 = Date.now();
  const brands = loadBrands();
  const brandMap = Object.fromEntries(brands.map((b) => [b.slug, b]));
  const articles = loadArticles(brandMap);
  // 同日更新时按规划编号排序（编号越大越新）
  articles.forEach((a) => { a.order = P.ARTICLE_ORDER.indexOf(a.meta.slug); });
  articles.sort((a, b) => (b.meta.updated || '').localeCompare(a.meta.updated || '') || b.order - a.order);
  const art = Object.fromEntries(articles.map((a) => [a.meta.slug, a]));
  const problems = articles.flatMap((a) => a.problems.map((p) => `${a.file}: ${p}`));
  for (const a of articles) if (!CATS[a.meta.category]) problems.push(`${a.file}: 未知栏目 ${a.meta.category}`);
  if (problems.length) { console.error('文章问题：\n' + problems.join('\n')); process.exit(1); }

  const assetVersion = crypto.createHash('md5').update(fs.readFileSync(path.join(ROOT, 'src/assets/css/site.css')) + fs.readFileSync(path.join(ROOT, 'src/assets/js/site.js'))).digest('hex').slice(0, 8);
  const featured = brands.filter((b) => b.featured);
  const others = brands.filter((b) => !b.featured);
  const author = loadAuthor();
  const ctx = { brands, brandMap, featured, others, articles, art, speed, assetVersion, author };

  const pages = [
    P.home(ctx),
    ...Object.keys(P.HUBS).map((k) => P.hubPage(ctx, k)),
    P.knowledge(ctx), P.tutorials(ctx),
    P.brandsIndex(ctx), ...Object.keys(P.COLLECTIONS).map((k) => P.collectionPage(ctx, k)), P.couponsPage(ctx),
    ...brands.map((b) => P.brandPage(ctx, b)),
    P.speedIndex(ctx), ...speed.latency.map((t) => P.speedPage(ctx, t)),
    P.articlesIndex(ctx), ...articles.map((a) => P.articlePage(ctx, a)),
    P.about(ctx), P.authorPage(ctx), P.disclosure(), P.privacy(), P.sources(ctx), P.searchPage(), P.notFound(),
  ];

  rmrf(DIST);
  for (const pg of pages) {
    const html = pg.html.replace(/\?v=1"/g, `?v=${assetVersion}"`);
    write(pg.path.endsWith('.html') ? pg.path : path.join(pg.path, 'index.html'), html);
  }

  // 静态资源
  copyDir(path.join(ROOT, 'src/assets'), path.join(DIST, 'assets'));
  copyDir(path.join(ROOT, 'src/public'), DIST);

  // sitemap.xml（含测速图片）
  const lastmod = (pg) => {
    const a = articles.find((x) => x.url === pg.path);
    if (a) return a.meta.updated;
    const b = brands.find((x) => `/brands/${x.slug}/` === pg.path);
    if (b) return b.updateDate || SITE.today;
    return SITE.today;
  };
  const imgFor = (pg) => {
    const t = speed.latency.find((x) => `/speedtest/${x.slug}/` === pg.path);
    if (!t) return '';
    const imgs = [[t.image, `${t.brand}节点延迟实测图（${t.window}）`]];
    if (t.slug === 'lingdongyun') imgs.push([speed.bandwidth.image, '灵动云 Cloudflare Speed Test 四节点测速图']);
    return imgs.map(([i, c]) => `<image:image><image:loc>${abs(`/assets/img/speedtest/original/${i}.png`)}</image:loc><image:caption>${esc(c)}</image:caption></image:image>`).join('');
  };
  const indexable = pages.filter((p) => !p.noindex && !p.skipSitemap);
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${indexable.map((p) => `<url><loc>${abs(p.path)}</loc><lastmod>${lastmod(p)}</lastmod>${imgFor(p)}</url>`).join('\n')}
</urlset>
`);

  // robots.txt
  write('robots.txt', `# 魔法工具 Magic Tools
User-agent: *
Allow: /
Disallow: /search/?

User-agent: bingbot
Allow: /

Sitemap: ${SITE.url}/sitemap.xml
`);

  // RSS
  write('feed.xml', `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/"><channel>
<title>魔法工具 Magic Tools</title><link>${SITE.url}/</link><description>魔法上网知识、魔法梯子与魔法机场资料库</description><language>zh-cn</language>
<atom:link href="${SITE.url}/feed.xml" rel="self" type="application/rss+xml"/>
${articles.map((a) => `<item><title>${esc(a.meta.h1)}</title><link>${abs(a.url)}</link><guid isPermaLink="true">${abs(a.url)}</guid><dc:creator>${esc(author.name)}</dc:creator><pubDate>${new Date(a.meta.published + 'T08:00:00+08:00').toUTCString()}</pubDate><description>${esc(a.meta.description)}</description></item>`).join('\n')}
</channel></rss>
`);

  // 站内搜索索引
  const index = pages.filter((p) => !p.skipIndex).map((p) => ({ u: p.path, t: p.title.replace(/ \| 魔法工具$/, ''), c: p.category || '', d: p.description, k: p.keywords || '', x: p.extraText || '' }));
  write('search-index.json', JSON.stringify(index));

  // IndexNow：密钥由站长本地生成并保存在 site.config.json；文件放在站点根目录
  if (SITE.indexNowKey) write(`${SITE.indexNowKey}.txt`, SITE.indexNowKey);

  // 页面清单（供检查脚本使用）
  write('.build-manifest.json', JSON.stringify({ assetVersion, pages: pages.map((p) => ({ path: p.path, title: p.title, description: p.description, noindex: !!p.noindex })), articles: articles.map((a) => ({ slug: a.meta.slug, words: a.words, brands: a.usedBrands, category: a.meta.category })) }, null, 1));

  console.log(`构建完成：${pages.length} 个页面，${articles.length} 篇文章，${brands.length} 个品牌，用时 ${Date.now() - t0} ms → dist/`);
}

main();
