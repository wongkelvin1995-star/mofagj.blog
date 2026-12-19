'use strict';
/**
 * 作者资料：只读取 source-data/mengzinan-author.md（站长提供），不补写任何内容。
 */
const fs = require('fs');
const path = require('path');

const FILE = path.join(__dirname, '..', '..', 'source-data', 'mengzinan-author.md');
const SLUG = 'mengzinan';

const escH = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inline = (s) => escH(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const plain = (s) => String(s).replace(/\*\*/g, '').trim();

/** 极简 Markdown → HTML（只覆盖本文件用到的语法：## 标题、列表、引用、粗体、段落、分隔线） */
function mdToHtml(lines) {
  const out = [];
  let list = null, quote = null, para = [];
  const flush = () => {
    if (para.length) { out.push(`<p>${inline(para.join(''))}</p>`); para = []; }
    if (list) { out.push(`<ul>${list.map((x) => `<li>${inline(x)}</li>`).join('')}</ul>`); list = null; }
    if (quote) { out.push(`<blockquote>${quote.map((x) => `<p>${inline(x)}</p>`).join('')}</blockquote>`); quote = null; }
  };
  for (const raw of lines) {
    const l = raw.trim();
    if (!l || l === '---') { flush(); continue; }
    let m;
    if ((m = l.match(/^##\s+(.+)/))) { flush(); out.push(`<h2>${inline(m[1])}</h2>`); continue; }
    if ((m = l.match(/^-\s+(.+)/))) { if (para.length || quote) flush(); (list = list || []).push(m[1]); continue; }
    if ((m = l.match(/^>\s?(.*)/))) { if (para.length || list) flush(); (quote = quote || []).push(m[1]); continue; }
    if (list || quote) flush();
    para.push(l);
  }
  flush();
  return out.join('\n');
}

function loadAuthor() {
  if (!fs.existsSync(FILE)) throw new Error('缺少作者资料：source-data/mengzinan-author.md');
  const lines = fs.readFileSync(FILE, 'utf8').replace(/\r/g, '').split('\n');
  const title = lines.find((l) => /^# /.test(l)) || '';
  const name = (title.match(/—\s*(.+)$/) || [])[1];
  if (!name) throw new Error('作者 MD 标题中找不到姓名（格式应为 "# 关于作者 — 姓名"）');
  const tagline = plain((lines.find((l) => /^\*\*.+\*\*$/.test(l.trim())) || '').trim());
  const roles = tagline.split('·').map((s) => s.trim()).filter(Boolean);
  const motto = plain((lines.find((l) => /^>\s/.test(l)) || '').replace(/^>\s*/, ''));

  // 按 "## " 切分章节
  const sections = [];
  let cur = null;
  for (const l of lines) {
    const m = l.match(/^##\s+(.+)/);
    if (m) { cur = { title: m[1].trim(), lines: [] }; sections.push(cur); continue; }
    if (cur) cur.lines.push(l);
  }
  const sec = (re) => sections.find((s) => re.test(s.title));
  const shortSec = sec(/短版简介/);
  if (!shortSec) throw new Error('作者 MD 缺少"短版简介"章节');
  const shortLines = shortSec.lines.filter((l) => /^>/.test(l.trim())).map((l) => l.trim().replace(/^>\s?/, ''));
  const shortBio = plain(shortLines.slice(1).join(''));
  const shortRole = plain((shortLines[0] || '').split('·').slice(1).join('·'));
  const focus = (sec(/关注领域/) || { lines: [] }).lines.map((l) => l.trim().match(/^-\s+\*\*(.+?)\*\*/)).filter(Boolean).map((m) => m[1]);

  // 作者页正文：除"短版简介"外的全部章节，原文顺序；结尾署名句一并保留
  const bodyLines = [];
  for (const s of sections) {
    if (s === shortSec) continue;
    bodyLines.push('## ' + s.title, ...s.lines);
  }
  const intro = (sec(/^简介$/) || { lines: [] }).lines.map((l) => l.trim()).filter((l) => l && l !== '---').map(plain);

  return {
    slug: SLUG,
    url: `/author/${SLUG}/`,
    name,
    tagline,
    roles,
    jobTitle: roles[0] || shortRole,
    motto,
    shortRole,
    shortBio,
    focus,
    intro,
    bodyHtml: mdToHtml(bodyLines),
    source: 'source-data/mengzinan-author.md',
  };
}

module.exports = { loadAuthor };
