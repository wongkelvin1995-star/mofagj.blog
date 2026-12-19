'use strict';
/** 文章读取与正文处理：标题锚点、目录、品牌推荐卡注入 */
const fs = require('fs');
const path = require('path');
const { esc, yuan, gbText, monogram, affButton, textOnly } = require('./core');

const DIR = path.join(__dirname, '..', 'content', 'articles');

function loadArticles(brandMap) {
  if (!fs.existsSync(DIR)) return [];
  const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.html'));
  return files.map((f) => {
    const raw = fs.readFileSync(path.join(DIR, f), 'utf8').replace(/^﻿/, '');
    const m = raw.match(/^\s*<!--meta\s*([\s\S]*?)-->/);
    if (!m) throw new Error(f + '：缺少 <!--meta --> 元数据');
    let meta;
    try { meta = JSON.parse(m[1]); } catch (e) { throw new Error(f + '：元数据 JSON 无法解析：' + e.message); }
    if (meta.slug + '.html' !== f) throw new Error(f + '：slug 与文件名不一致');
    const body = raw.slice(m[0].length).trim();
    return processArticle(meta, body, brandMap, f);
  }).sort((a, b) => (b.meta.updated || '').localeCompare(a.meta.updated || '') || a.order - b.order);
}

function brandFacts(b) {
  const facts = [];
  if (b.minMonthly != null) facts.push(`<span class="chip">月付 ${yuan(b.minMonthly)} 起</span>`);
  if (b.maxGb != null) facts.push(`<span class="chip">最高 ${gbText(b.maxGb)}/月</span>`);
  if (b.protocol) facts.push(`<span class="chip">${esc(b.protocol)}</span>`);
  if (b.couponCode) facts.push(`<span class="chip chip-v">优惠码 ${esc(b.couponCode)}</span>`);
  if (b.hasSpeedtest) facts.push(`<a class="chip chip-ok" href="/speedtest/${b.slug}/">有站长实测图</a>`);
  if (b.speedtestPending) facts.push('<span class="chip chip-warn">测速图待补充</span>');
  return facts.join('');
}

function brandPick(b, inner) {
  return `<aside class="brand-pick" aria-label="${esc(b.display)} 推荐">
<div class="brand-pick-head">${monogram(b)}<div><b><a href="/brands/${b.slug}/">${esc(b.display)}</a></b><small>${esc(b.nameEn)}${b.lineType ? ' · ' + esc(b.lineType.length > 40 ? b.lineType.slice(0, 40) + '…' : b.lineType) : ''}</small></div></div>
${inner.trim()}
<div class="facts">${brandFacts(b)}</div>
<div class="actions"><a class="btn btn-ghost" href="/brands/${b.slug}/">查看品牌详细资料</a>${affButton(b, '了解套餐与优惠')}</div>
</aside>`;
}

function processArticle(meta, body, brandMap, file) {
  const problems = [];
  if (/<h1[\s>]/i.test(body)) problems.push('正文中出现 <h1>');
  // 品牌卡
  const usedBrands = [];
  body = body.replace(/<aside data-brand="([a-z0-9-]+)">([\s\S]*?)<\/aside>/g, (all, slug, inner) => {
    const b = brandMap[slug];
    if (!b) { problems.push('未知品牌 slug：' + slug); return all; }
    usedBrands.push(slug);
    return brandPick(b, inner);
  });
  // 由资料库自动生成的品牌速查表：<div data-brand-table="others|featured|all"></div>
  body = body.replace(/<div data-brand-table="(others|featured|all)"><\/div>/g, (all, which) => {
    const list = Object.values(brandMap).filter((b) => (which === 'all' ? true : which === 'featured' ? b.featured : !b.featured)).sort((x, y) => x.rank - y.rank);
    return `<table><thead><tr><th>品牌</th><th>起步月付</th><th>最高月流量</th><th>线路（资料标注）</th><th>优惠码</th></tr></thead><tbody>${list.map((b) => `<tr><td><a href="/brands/${b.slug}/">${esc(b.display)}</a></td><td>${yuan(b.minMonthly)}</td><td>${gbText(b.maxGb)}</td><td>${esc(b.lineType)}</td><td>${esc(b.couponCode)}（${esc(b.couponDiscount)}）</td></tr>`).join('')}</tbody></table>`;
  });
  // 标题锚点 + 目录
  const toc = [];
  let h2n = 0, h3n = 0;
  body = body.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (all, lvl, inner) => {
    if (lvl === '2') { h2n++; h3n = 0; const id = 's' + h2n; toc.push({ id, text: textOnly(inner) }); return `<h2 id="${id}">${inner}</h2>`; }
    h3n++;
    return `<h3 id="s${h2n}-${h3n}">${inner}</h3>`;
  });
  const words = textOnly(body).replace(/\s/g, '').length;
  return { meta, body, toc, usedBrands, words, file, problems, url: `/articles/${meta.slug}/`, order: 0 };
}

module.exports = { loadArticles, brandPick, brandFacts };
