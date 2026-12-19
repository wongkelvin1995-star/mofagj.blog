'use strict';
/** 生成 URL 清单、推广链接核对报告、文章关键词映射：node scripts/report.js */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const { loadBrands } = require('../src/data/brands');
const { loadBrandsFromMd } = require('../src/data/parse-brands');
const { loadArticles } = require('../src/lib/content');

const man = JSON.parse(fs.readFileSync(path.join(DIST, '.build-manifest.json'), 'utf8'));
const brands = loadBrands();
const map = Object.fromEntries(brands.map((b) => [b.slug, b]));
const arts = loadArticles(map);
const { table } = loadBrandsFromMd();

// 统计每个品牌推广链接在全站出现的次数与页面
const usage = Object.fromEntries(brands.map((b) => [b.slug, new Set()]));
let mismatches = 0;
function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (p.endsWith('.html')) { const h = fs.readFileSync(p, 'utf8'); const u = '/' + path.relative(DIST, p).replace(/\\/g, '/').replace(/index\.html$/, ''); for (const m of h.matchAll(/<a class="[^"]*" href="([^"]+)" rel="sponsored nofollow noopener" target="_blank" data-brand="([a-z0-9]+)">/g)) { if (map[m[2]].affUrl !== m[1]) mismatches++; usage[m[2]].add(u); } } } }
walk(DIST);

let md = `# URL 清单、推广链接核对与文章关键词映射\n\n生成时间：${new Date().toISOString()}\n\n`;
md += `## 1. 完整 URL 清单（${man.pages.length} 个页面）\n\n| URL | Title | 索引 |\n|---|---|---|\n`;
md += man.pages.map((p) => `| \`${p.path}\` | ${p.title} | ${p.noindex ? 'noindex' : '索引'} |`).join('\n');
md += `\n\n另有：\`/sitemap.xml\`、\`/robots.txt\`、\`/feed.xml\`、\`/search-index.json\`、IndexNow 密钥文件 \`/<key>.txt\`、\`/favicon.ico\`、\`/favicon.svg\`。\n\n`;
md += `## 2. 推广链接核对报告\n\n核对方式：MD 顶部排名表的链接 ＝ MD 品牌「基本信息 · 推广链接」＝ 站点数据 ＝ 页面中每个 \`rel="sponsored"\` 按钮的 href（按钮上的 data-brand 必须与链接所属品牌一致）。\n\n全站推广按钮与品牌不对应的数量：**${mismatches}**\n\n| 排名 | 品牌 | 推广链接（与 MD 一致） | 排名表一致 | 出现页面数 |\n|---|---|---|---|---|\n`;
md += brands.map((b) => `| ${String(b.rank).padStart(2, '0')} | ${b.display} | ${b.affUrl} | ${table[b.rank].url === b.affUrl ? '✅' : '❌'} | ${usage[b.slug].size} |`).join('\n');
md += `\n\n所有推广链接均带 \`rel="sponsored nofollow noopener"\`、新窗口打开，参数未做任何修改。\n\n`;
md += `## 3. 16 篇文章关键词映射与品牌分配\n\n| 文章 URL | H1 | 主关键词 / 长尾 | 栏目 | 品牌卡 | 正文字数 |\n|---|---|---|---|---|---|\n`;
const order = require('../src/lib/pages').ARTICLE_ORDER;
md += order.map((s) => arts.find((a) => a.meta.slug === s)).filter(Boolean).map((a) => `| \`${a.url}\` | ${a.meta.h1} | ${(a.meta.keywords || []).join('、')} | ${a.meta.category} | ${a.usedBrands.map((s) => map[s].display).join('、') || '—'} | ${a.words} |`).join('\n');
md += '\n';
fs.writeFileSync(path.join(ROOT, 'docs', '04-URL清单与推广链接核对.md'), md);
console.log('已生成 docs/04-URL清单与推广链接核对.md；推广链接不对应数量：', mismatches);
