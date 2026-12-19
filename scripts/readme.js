'use strict';
/**
 * 用品牌资料库重新生成 README.md 中的「魔法机场推荐排名」表格。
 * 数据全部来自 source-data 的 MD（经 src/data/brands.js），顺序为站长指定的首推顺序。
 * 用法：node scripts/readme.js
 */
const fs = require('fs');
const path = require('path');
const { loadBrands } = require('../src/data/brands');
const { SITE, ORDER_NOTE, DISCLOSURE } = require('../src/lib/core');

const FILE = path.join(__dirname, '..', 'README.md');
const START = '<!-- brands-table:start（由 scripts/readme.js 生成，请勿手改） -->';
const END = '<!-- brands-table:end -->';

const cell = (s) => String(s == null ? '' : s).replace(/\|/g, '／').replace(/\s+/g, ' ').trim();
const price = (n) => '¥' + (Number.isInteger(n) ? n : String(n));
const gb = (n) => (n >= 1000 && n % 1000 === 0 ? n / 1000 + ' TB' : n + ' GB');
/** 线路：取资料原文第一段，去掉括号补充，过长截断 */
function line(b) {
  let t = String(b.lineType || '').split(/[；;，,]/)[0].replace(/（[^）]*）/g, '').trim();
  if (t.length > 32) t = t.slice(0, 32) + '…';
  return t || '见资料页';
}
/** 最低月付套餐：与站内一致，排除限时套餐 */
function cheapest(b) {
  const ps = b.plans.filter((p) => !/限时/.test(p.raw) && p.prices['月付'] != null);
  return ps.reduce((m, p) => (!m || p.prices['月付'] < m.prices['月付'] ? p : m), null);
}

const brands = loadBrands().filter((b) => b.featured);
const rows = brands.map((b) => {
  const c = cheapest(b);
  if (!c) throw new Error(`${b.display} 没有可用的月付套餐`);
  const disc = String(b.couponDiscount || '').replace(/（[^）]*）/g, '').trim();
  return `| ${b.rank} | [${cell(b.display)}](${SITE.url}/brands/${b.slug}/) | **${price(c.prices['月付'])}** 起 | ${cell(c.name)} · ${gb(c.gb)} | ${cell(line(b))} | \`${cell(b.couponCode)}\`${disc ? ' ' + cell(disc) : ''} |`;
});

const table = `${START}
| 排名 | 魔法机场 | 最低月付 | 入门套餐 · 月流量 | 线路 | 优惠码 |
|:---:|---|---:|---|---|---|
${rows.join('\n')}

> 价格为各品牌最便宜的常规月付套餐（不含限时活动），资料核对于 ${brands[0].updateDate || SITE.today}，下单前以品牌官网结算页为准。
>
> ${ORDER_NOTE}
>
> ${DISCLOSURE}
${END}`;

const src = fs.readFileSync(FILE, 'utf8');
const i = src.indexOf(START), j = src.indexOf(END);
if (i < 0 || j < 0) throw new Error('README.md 中找不到表格标记');
fs.writeFileSync(FILE, src.slice(0, i) + table + src.slice(j + END.length));
console.log(`README.md 已更新：${rows.length} 家首推魔法机场`);
