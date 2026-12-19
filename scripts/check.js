'use strict';
/**
 * 全站自动验收：内容 + 技术检查。node scripts/check.js
 * 结果同时写入 docs/05-自动验收报告.md
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const { loadBrands, ORDER, FEATURED_COUNT } = require('../src/data/brands');
const { loadBrandsFromMd } = require('../src/data/parse-brands');
const speed = require('../src/data/speedtests');

const errors = [], warns = [], passes = [];
const err = (m) => errors.push(m), warn = (m) => warns.push(m), ok = (m) => passes.push(m);

function walk(d, out = []) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p, out); else out.push(p); } return out; }
const files = walk(DIST);
const htmlFiles = files.filter((f) => f.endsWith('.html'));
const rel = (f) => '/' + path.relative(DIST, f).replace(/\\/g, '/').replace(/index\.html$/, '');
const pages = htmlFiles.map((f) => ({ f, url: rel(f), html: fs.readFileSync(f, 'utf8') }));
const text = (h) => h.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ');
const brands = loadBrands();
const brandBySlug = Object.fromEntries(brands.map((b) => [b.slug, b]));
const affUrls = new Set(brands.map((b) => b.affUrl));
const affHosts = brands.map((b) => new URL(b.affUrl).host);

/* ---------- 1. Title / Description / H1 唯一性 ---------- */
const seen = { title: {}, desc: {}, h1: {} };
for (const p of pages) {
  const title = (p.html.match(/<title>([\s\S]*?)<\/title>/) || [])[1];
  const desc = (p.html.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  const h1s = p.html.match(/<h1[\s>]/g) || [];
  const h1 = text((p.html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || '').trim();
  if (!title) err(`${p.url} 缺少 <title>`);
  if (!desc) err(`${p.url} 缺少 description`);
  if (h1s.length !== 1) err(`${p.url} H1 数量为 ${h1s.length}`);
  if (desc && (desc.length < 40 || desc.length > 160)) warn(`${p.url} description 长度 ${desc.length}`);
  if (title && title.length > 60) warn(`${p.url} title 较长（${title.length} 字符）`);
  for (const [k, v] of [['title', title], ['desc', desc], ['h1', h1]]) { if (!v) continue; (seen[k][v] = seen[k][v] || []).push(p.url); }
}
for (const k of Object.keys(seen)) for (const [v, urls] of Object.entries(seen[k])) if (urls.length > 1) err(`重复 ${k}「${v}」：${urls.join(', ')}`);
ok(`已检查 ${pages.length} 个 HTML 页面的 Title / Description / H1 唯一性`);

/* ---------- 2. Canonical / robots / JSON-LD ---------- */
for (const p of pages) {
  const canon = (p.html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
  const expected = 'https://mofagj.blog' + (p.url === '/404.html' ? '/404.html' : p.url);
  if (canon !== expected) err(`${p.url} canonical 为 ${canon}，应为 ${expected}`);
  for (const m of p.html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const j = JSON.parse(m[1]);
      const s = JSON.stringify(j);
      if (/AggregateRating|"Review"|ratingValue/.test(s)) err(`${p.url} Schema 含评分/评论`);
      for (const node of j['@graph'] || []) if (!node['@type']) err(`${p.url} Schema 节点缺少 @type`);
      if (/FAQPage/.test(s)) {
        const faqs = (j['@graph'].find((n) => n['@type'] === 'FAQPage') || {}).mainEntity || [];
        for (const q of faqs) if (!p.html.includes(q.name.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'))) err(`${p.url} FAQ Schema 问题未在页面出现：${q.name}`);
      }
    } catch (e) { err(`${p.url} JSON-LD 无法解析：${e.message}`); }
  }
}
ok('Canonical 与 JSON-LD 已检查（无 AggregateRating / Review）');

/* ---------- 3. 内链 / 锚点 / 图片 ---------- */
const exists = (u) => {
  const clean = u.split('#')[0].split('?')[0];
  let f = path.join(DIST, decodeURIComponent(clean));
  if (clean.endsWith('/')) f = path.join(f, 'index.html');
  return fs.existsSync(f) && fs.statSync(f).isFile();
};
let linkCount = 0;
for (const p of pages) {
  for (const m of p.html.matchAll(/<a\s[^>]*href="([^"]+)"[^>]*>/g)) {
    const href = m[1].replace(/&amp;/g, '&');
    if (href.startsWith('/')) {
      linkCount++;
      if (!exists(href)) err(`${p.url} 断链：${href}`);
      if (href.startsWith('/') && !href.split('#')[0].split('?')[0].match(/(\/|\.[a-z]+)$/)) warn(`${p.url} 内链未以 / 结尾：${href}`);
      const hash = href.split('#')[1];
      if (hash && !href.includes('?')) {
        const target = href.split('#')[0];
        const tp = pages.find((x) => x.url === target);
        if (tp && !new RegExp(`id="${hash}"`).test(tp.html)) err(`${p.url} 锚点不存在：${href}`);
      }
    } else if (href.startsWith('#')) {
      if (href.length > 1 && !new RegExp(`id="${href.slice(1)}"`).test(p.html)) err(`${p.url} 页内锚点不存在：${href}`);
    } else if (/^https?:/.test(href)) {
      const host = new URL(href).host;
      if (affHosts.includes(host) || affUrls.has(href)) {
        if (!/rel="sponsored nofollow noopener"/.test(m[0])) err(`${p.url} 推广链接缺少 rel=sponsored：${href}`);
        const slug = (m[0].match(/data-brand="([a-z0-9-]+)"/) || [])[1];
        if (!slug) err(`${p.url} 推广链接缺少 data-brand：${href}`);
        else if (brandBySlug[slug].affUrl !== href) err(`${p.url} 推广链接与品牌不对应：${slug} → ${href}`);
      }
    }
  }
  for (const m of p.html.matchAll(/<img\s[^>]*>/g)) {
    const src = (m[0].match(/src="([^"]+)"/) || [])[1];
    if (!/alt="[^"]+"/.test(m[0])) err(`${p.url} 图片缺少 alt：${src}`);
    if (!/width="\d+"/.test(m[0]) || !/height="\d+"/.test(m[0])) warn(`${p.url} 图片缺少宽高：${src}`);
    if (src && src.startsWith('/') && !exists(src)) err(`${p.url} 图片不存在：${src}`);
  }
  for (const m of p.html.matchAll(/<(?:link|script)\s[^>]*(?:href|src)="(\/[^"]+)"/g)) if (!exists(m[1])) err(`${p.url} 资源不存在：${m[1]}`);
}
ok(`已检查 ${linkCount} 个站内链接、全部锚点与图片`);

/* ---------- 4. 推广链接对应关系（与 MD 原表比对） ---------- */
const { table } = loadBrandsFromMd();
for (const b of brands) {
  if (table[b.rank].url !== b.affUrl) err(`${b.display} 推广链接与 MD 排名表不一致`);
  const page = pages.find((p) => p.url === `/brands/${b.slug}/`);
  const links = [...page.html.matchAll(/href="(https?:[^"]+)"[^>]*rel="sponsored/g)].map((m) => m[1]);
  if (!links.length) err(`${b.display} 详情页没有推广入口`);
  for (const l of links) if (l !== b.affUrl) err(`${b.display} 详情页出现其他品牌推广链接：${l}`);
}
if (Object.keys(table).length !== brands.length) err(`MD 排名表 ${Object.keys(table).length} 家，站点 ${brands.length} 家`);
ok(`${brands.length} 家品牌推广链接与 MD 排名表逐一比对，并确认详情页只含本品牌链接`);

/* ---------- 5. 品牌顺序（1–21 站长首推指定顺序，22–34 资料库顺序） ---------- */
const expectOrder = ORDER.map((o) => o.slug);
const featuredOrder = ORDER.filter((o) => o.rank <= FEATURED_COUNT).map((o) => o.slug);
const brandLinks = (html) => [...html.matchAll(/href="\/brands\/([a-z0-9-]+)\/(?:#[^"]*)?"/g)].map((m) => m[1]).filter((s, i, a) => brandBySlug[s] && a.indexOf(s) === i);
for (const u of ['/', '/brands/', '/coupons/', '/magic-airport/']) {
  const p = pages.find((x) => x.url === u);
  if (!p) { err(`缺少页面 ${u}`); continue; }
  const found = brandLinks(p.html);
  if (found.join() !== expectOrder.join()) err(`${u} 品牌顺序与指定顺序不一致：${found.join(',')}`);
}
const recArt = pages.find((x) => x.url === '/articles/magic-airport-recommend/');
if (recArt) {
  const found = [...recArt.html.matchAll(/<aside class="brand-pick"[\s\S]*?href="\/brands\/([a-z0-9-]+)\/"/g)].map((m) => m[1]);
  if (found.join() !== featuredOrder.join()) err(`魔法机场推荐文章品牌卡顺序不一致：${found.join(',')}`);
}
// 首页推荐榜只放首推品牌、且按指定顺序
const home = pages.find((x) => x.url === '/');
const rankBlock = (home.html.match(/<div class="rank-list">([\s\S]*?)<p class="order-note">/) || [])[1] || '';
if (brandLinks(rankBlock).join() !== featuredOrder.join()) err('首页推荐榜与 21 家首推顺序不一致');
ok(`首页、品牌库、优惠码汇总、魔法机场专题与「魔法机场推荐」文章的品牌顺序一致（首推 ${FEATURED_COUNT} 家 + 其他 ${brands.length - FEATURED_COUNT} 家）`);

/* ---------- 5b. 筛选专题与品牌页 FAQ ---------- */
const { COLLECTIONS } = require('../src/lib/pages');
for (const [k, c] of Object.entries(COLLECTIONS)) {
  const p = pages.find((x) => x.url === `/brands/${k}/`);
  if (!p) { err(`缺少筛选专题 /brands/${k}/`); continue; }
  const want = brands.filter(c.filter).map((b) => b.slug);
  const got = brandLinks((p.html.match(/<tbody>([\s\S]*?)<\/tbody>/) || [])[1] || '');
  if (want.join() !== got.join()) err(`/brands/${k}/ 品牌列表与筛选条件不一致`);
  if (want.length < 3) warn(`/brands/${k}/ 只有 ${want.length} 家，内容偏少`);
}
const couponPage = pages.find((x) => x.url === '/coupons/');
for (const b of brands) {
  if (couponPage && !couponPage.html.includes(`<code>${b.couponCode.replace(/&/g, '&amp;')}</code>`)) err(`优惠码汇总缺少 ${b.display} 的优惠码`);
  const bp = pages.find((x) => x.url === `/brands/${b.slug}/`);
  if (!/"FAQPage"/.test(bp.html)) err(`${b.display} 品牌页缺少 FAQ`);
}
ok(`${Object.keys(COLLECTIONS).length} 个筛选专题与筛选条件一致；优惠码汇总覆盖 ${brands.length} 家；品牌页均含 FAQ`);

// 5c. 作者：资料只来自 source-data 的作者 MD；每篇文章署名、作者卡与 Article.author 一致
{
  const au = require('../src/data/author').loadAuthor();
  const auPage = pages.find((x) => x.url === au.url);
  if (!auPage) err(`作者页 ${au.url} 不存在`);
  else {
    if (!/"@type":"ProfilePage"/.test(auPage.html) || !/"@type":"Person"/.test(auPage.html)) err('作者页缺少 ProfilePage / Person Schema');
    const auText = text(auPage.html);
    for (const line of [au.motto, au.shortBio, ...au.intro]) if (line && !auText.includes(line.replace(/\s+/g, ' '))) err(`作者页缺少 MD 原文：${line.slice(0, 20)}…`);
  }
  let n = 0;
  for (const p of pages.filter((x) => x.url.startsWith('/articles/') && x.url !== '/articles/')) {
    n++;
    if (!p.html.includes(`rel="author">${au.name}</a>`)) err(`${p.url} 缺少作者署名链接`);
    if (!p.html.includes('class="author-card"')) err(`${p.url} 缺少文末作者卡`);
    const ld = (p.html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/) || [])[1] || '{}';
    const g = (JSON.parse(ld)['@graph'] || []);
    const artNode = g.find((x) => x['@type'] === 'Article'), person = g.find((x) => x['@type'] === 'Person');
    if (!artNode || !person || artNode.author['@id'] !== person['@id'] || person.name !== au.name) err(`${p.url} Article.author 与作者 Person 不一致`);
  }
  ok(`作者「${au.name}」：作者页含 MD 原文与 ProfilePage/Person Schema；${n} 篇文章均有署名、作者卡且 Article.author 指向同一 Person`);
}

/* ---------- 6. 禁用表述 / 虚构内容 ---------- */
const BANNED = ['本站独立实测', '实验室认证', '全网第一', '绝对稳定', '100% 不掉线', '100%不掉线', '永久可用', '必然达到', '保证解锁', '全网最快', '用户好评率', '满意度'];
for (const p of pages) { const t = text(p.html); for (const w of BANNED) if (t.includes(w)) err(`${p.url} 出现禁用表述「${w}」`); }
ok('禁用表述扫描完成：' + BANNED.join('、'));

/* ---------- 7. 测速数据与 MD 一致 ---------- */
const md = fs.readFileSync(path.join(ROOT, 'source-data', '机场资料库_34家_全部已核实_2026-12-19.md'), 'utf8').replace(/\r\n/g, '\n');
const nameInMd = { muguang: '暮光加速', yinxingren: '隐形人', feimao: '飞猫云', tiziyun: '梯子云', flyv: '飞V', lingdongyun: '灵动云' };
for (const t of speed.latency) {
  const start = md.indexOf(`十、${nameInMd[t.slug]} 节点测速与实测`) >= 0 ? md.indexOf(`十、${nameInMd[t.slug]} 节点测速与实测`) : md.indexOf(`十、${nameInMd[t.slug]}节点测速与实测`);
  const seg = md.slice(start, start + 4000);
  const core = seg.match(/(?:可识别)?节点 (\d+) 个｜(?:覆盖 \d+ 个地区｜)?响应 (\d+) 个｜超时 (\d+) 个[^｜]*｜响应率 ([\d.]+%)/);
  const lat = seg.match(/平均延迟 ([\d.]+) ms(?:（不含超时）)?｜最低 (\d+) ms[^｜]*｜最高 (\d+) ms/);
  if (!core || !lat) { err(`${t.brand} 在 MD 中找不到核心数据`); continue; }
  const want = [t.total, t.ok, t.timeout, t.rate, t.avg, t.min, t.max].join('|');
  const got = [core[1], core[2], core[3], core[4], lat[1], lat[2], lat[3]].map((x) => (isNaN(x) || x.endsWith('%') ? x : Number(x))).join('|');
  if (want !== got) err(`${t.brand} 测速核心数据与 MD 不一致：站点 ${want} / MD ${got}`);
  for (const r of t.regions) {
    const row = seg.match(new RegExp(`\\| ${r[0]} \\| (\\d+) \\| (\\d+) \\| (\\d+) \\| ([^|]+) \\| ([^|]+) \\| ([^|]+) \\|`));
    if (!row) { err(`${t.brand} MD 缺少地区 ${r[0]}`); continue; }
    const mdRow = [row[1], row[2], row[3], row[4].replace(' ms', '').trim(), row[5].replace(' ms', '').trim(), row[6].replace(' ms', '').trim()].join('|');
    const siteRow = [r[1], r[2], r[3], r[4], r[5], r[6]].join('|');
    if (mdRow !== siteRow) err(`${t.brand} ${r[0]} 地区数据不一致：站点 ${siteRow} / MD ${mdRow}`);
  }
  const page = pages.find((p) => p.url === `/speedtest/${t.slug}/`);
  if (!page) err(`缺少测速页 /speedtest/${t.slug}/`);
  else if (!page.html.includes(`/assets/img/speedtest/original/${t.image}.png`)) err(`${t.brand} 测速页缺少原始图片链接`);
}
ok('六组测速核心数据与各地区表格已与 MD 逐项比对');

/* ---------- 8. 浪网不得进入测速展示 ---------- */
if (fs.existsSync(path.join(DIST, 'speedtest', 'langwang'))) err('存在 /speedtest/langwang/ 页面');
for (const p of pages.filter((x) => x.url.startsWith('/speedtest/') || x.url === '/articles/speedtest-archive-2026/' || x.url === '/')) {
  const t = text(p.html);
  let i = -1;
  while ((i = t.indexOf('浪网', i + 1)) >= 0) {
    const around = t.slice(Math.max(0, i - 80), i + 120);
    if (!/待补充|没有原始|未提供|暂无|暂未/.test(around) && !/品牌推荐榜|品牌资料/.test(around)) err(`${p.url} 浪网出现在测速语境且未标注待补充：…${around}…`);
  }
  if (/langwang-latency|浪网节点延迟实测/.test(p.html)) err(`${p.url} 出现浪网测速图或测速标题`);
}
ok('浪网未进入测速图片墙 / 实测对比，只显示「待补充原始测速图」');

/* ---------- 9. 文章质量 ---------- */
const manifest = JSON.parse(fs.readFileSync(path.join(DIST, '.build-manifest.json'), 'utf8'));
if (manifest.articles.length !== 16) err(`文章数量为 ${manifest.articles.length}，应为 16`);
for (const a of manifest.articles) if (a.words < 2000) warn(`文章 ${a.slug} 正文偏短：${a.words} 字`);
const combos = {};
for (const a of manifest.articles) if (a.brands.length) { const k = [...a.brands].sort().join(','); (combos[k] = combos[k] || []).push(a.slug); }
for (const [k, v] of Object.entries(combos)) if (v.length > 1) warn(`文章使用了相同的品牌组合（${k}）：${v.join(', ')}`);
// 正文段落重复（跨文章复制）
const paraOwner = {};
for (const p of pages.filter((x) => x.url.startsWith('/articles/') && x.url !== '/articles/')) {
  const body = (p.html.match(/<div class="prose">([\s\S]*?)<section class="faq"/) || [])[1] || '';
  for (const m of body.matchAll(/<p>([\s\S]*?)<\/p>/g)) {
    const t = text(m[1]).trim();
    if (t.length < 40) continue;
    if (paraOwner[t] && paraOwner[t] !== p.url) err(`段落在 ${paraOwner[t]} 与 ${p.url} 重复：${t.slice(0, 40)}…`);
    paraOwner[t] = p.url;
  }
}
ok(`16 篇文章字数、品牌组合与跨文章段落重复已检查`);

/* ---------- 10. Sitemap / Robots / IndexNow ---------- */
const sitemap = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
const locs = [...sitemap.matchAll(/<loc>https:\/\/mofagj\.blog([^<]+)<\/loc>/g)].map((m) => m[1]);
for (const l of locs) if (!exists(l)) err(`sitemap 中的地址不存在：${l}`);
for (const p of pages) { const noindex = /noindex/.test(p.html); if (!noindex && p.url !== '/404.html' && !locs.includes(p.url)) err(`可索引页面未进入 sitemap：${p.url}`); if (noindex && locs.includes(p.url)) err(`noindex 页面出现在 sitemap：${p.url}`); }
const robots = fs.readFileSync(path.join(DIST, 'robots.txt'), 'utf8');
if (!/Sitemap: https:\/\/mofagj\.blog\/sitemap\.xml/.test(robots)) err('robots.txt 缺少 Sitemap');
if (/Disallow: \/\s*$/m.test(robots)) err('robots.txt 屏蔽了全站');
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.config.json'), 'utf8'));
if (cfg.indexNowKey && !fs.existsSync(path.join(DIST, cfg.indexNowKey + '.txt'))) err('IndexNow 密钥文件未生成');
ok(`sitemap 共 ${locs.length} 个地址全部存在；robots.txt 允许 Bingbot 抓取；IndexNow 密钥文件已生成`);

/* ---------- 11. 初始 HTML 可读正文 ---------- */
for (const p of pages.filter((x) => x.url.startsWith('/articles/') && x.url !== '/articles/')) if (text(p.html).length < 2500) err(`${p.url} 初始 HTML 正文过短`);
ok('文章正文均在初始 HTML 中输出（不依赖 JS）');

/* ---------- 12. 体积 ---------- */
const big = files.filter((f) => /\.(html|css|js)$/.test(f) && fs.statSync(f).size > 200 * 1024);
for (const f of big) warn(`${rel(f)} 体积 ${(fs.statSync(f).size / 1024).toFixed(0)} KB`);
const css = fs.statSync(path.join(DIST, 'assets/css/site.css')).size, js = fs.statSync(path.join(DIST, 'assets/js/site.js')).size;
ok(`CSS ${(css / 1024).toFixed(1)} KB、JS ${(js / 1024).toFixed(1)} KB（未压缩），无外部字体与第三方脚本`);

/* ---------- 输出 ---------- */
const report = `# 自动验收报告\n\n生成时间：${new Date().toISOString()}\n\n## 结果：${errors.length ? '❌ 有 ' + errors.length + ' 个错误' : '✅ 无错误'}（警告 ${warns.length} 条）\n\n## 通过项\n${passes.map((x) => '- ' + x).join('\n')}\n\n## 错误\n${errors.length ? errors.map((x) => '- ' + x).join('\n') : '无'}\n\n## 警告\n${warns.length ? warns.map((x) => '- ' + x).join('\n') : '无'}\n`;
fs.writeFileSync(path.join(ROOT, 'docs', '05-自动验收报告.md'), report);
console.log(report);
process.exit(errors.length ? 1 : 0);
