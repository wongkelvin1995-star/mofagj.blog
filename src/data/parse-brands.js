'use strict';
/**
 * 从 source-data 中的「机场资料库_34家」MD 读取品牌资料。
 * 只做结构化解析，不补写任何内容：页面上出现的品牌资料全部来自这里。
 */
const fs = require('fs');
const path = require('path');

const MD_FILE = path.join(__dirname, '..', '..', 'source-data', '机场资料库_34家_全部已核实_2026-12-19.md');
const SECTION_NUMS = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];

function readMd() {
  return fs.readFileSync(MD_FILE, 'utf8').replace(/\r\n/g, '\n');
}

/** 顶部排名表：排名 → { name, url } */
function parseRankTable(md) {
  const rows = {};
  const re = /^\| (\d{2}) \| ([^|]+?) \| (https?:\/\/\S+) \| ([^|]+?) \|$/gm;
  let m;
  while ((m = re.exec(md))) rows[Number(m[1])] = { rank: Number(m[1]), name: m[2].trim(), url: m[3].trim(), status: m[4].trim() };
  return rows;
}

/** 按 "标题\n=====" 切出每个品牌段落 */
function splitBrandSections(md) {
  const lines = md.split('\n');
  const starts = [];
  for (let i = 1; i < lines.length; i++) {
    if (/^={10,}$/.test(lines[i]) && i > 2) starts.push(i - 1);
  }
  const sections = [];
  for (let k = 0; k < starts.length; k++) {
    const s = starts[k];
    let e = k + 1 < starts.length ? starts[k + 1] : lines.length;
    // MD 末尾附带的其他文档（以 "# " 一级标题开头）不属于最后一个品牌
    for (let j = s + 2; j < e; j++) if (/^# /.test(lines[j])) { e = j; break; }
    sections.push({ title: lines[s].trim(), lines: lines.slice(s + 2, e) });
  }
  return sections;
}

/** 把一节正文转换为块：kv（键值，可带子项）、para（段落）、table（MD 表格） */
function parseBlocks(lines) {
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim() || /^-{10,}$/.test(line.trim())) { i++; continue; }
    if (line.startsWith('|')) {
      const rows = [];
      while (i < lines.length && lines[i].startsWith('|')) {
        const cells = lines[i].split('|').slice(1, -1).map((c) => c.trim());
        if (!cells.every((c) => /^:?-+:?$/.test(c))) rows.push(cells);
        i++;
      }
      blocks.push({ type: 'table', head: rows[0], rows: rows.slice(1) });
      continue;
    }
    const top = line.match(/^- (.+)$/);
    if (top) {
      const text = top[1].trim();
      const kv = text.match(/^([^：:]{1,24})[：:]\s*(.*)$/);
      const item = kv ? { type: 'kv', key: kv[1].trim(), value: kv[2].trim(), children: [] } : { type: 'kv', key: '', value: text, children: [] };
      i++;
      while (i < lines.length && /^\s{2,}- /.test(lines[i])) {
        item.children.push(lines[i].replace(/^\s+- /, '').trim());
        i++;
      }
      // 子项之间可能夹空行（如「周期套餐」与「长周期」之间），空行后若仍是子项则继续收集
      blocks.push(item);
      continue;
    }
    const ol = line.match(/^(\d+)\. (.+)$/);
    if (ol) {
      const items = [];
      while (i < lines.length && /^\d+\. /.test(lines[i])) { items.push(lines[i].replace(/^\d+\. /, '').trim()); i++; }
      blocks.push({ type: 'ol', items });
      continue;
    }
    if (/^\s{2,}- /.test(line)) {
      // 孤立子项（前面隔了空行）：并入上一个 kv
      const last = blocks[blocks.length - 1];
      if (last && last.type === 'kv') last.children.push(line.replace(/^\s+- /, '').trim());
      else blocks.push({ type: 'para', text: line.replace(/^\s+- /, '').trim() });
      i++;
      continue;
    }
    blocks.push({ type: 'para', text: line.trim() });
    i++;
  }
  return blocks;
}

function splitNumberedSections(lines) {
  const out = { intro: [], sections: {} };
  let current = null;
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^(一|二|三|四|五|六|七|八|九|十)、(.+)$/);
    if (m && lines[i + 1] && /^-{10,}$/.test(lines[i + 1].trim())) {
      current = { num: m[1], heading: m[2].trim(), lines: [] };
      out.sections[m[1]] = current;
      i++;
      continue;
    }
    if (current) current.lines.push(lines[i]);
    else out.intro.push(lines[i]);
  }
  return out;
}

function kvMap(blocks) {
  const map = {};
  for (const b of blocks) if (b.type === 'kv' && b.key) map[b.key] = b;
  return map;
}

const PRICE_FIELDS = ['月付', '季付', '半年付', '年付', '两年付', '三年付'];

/** 解析「周期套餐」行：拂风：100 GB/月，月付 ¥20｜季付 ¥57 ... */
function parsePlanLine(text) {
  const m = text.match(/^(.+?)：(.+)$/);
  if (!m) return null;
  const name = m[1].trim();
  const rest = m[2];
  const quota = (rest.match(/([\d.]+)\s*(GB|TB)\/月/) || []);
  let gb = null;
  if (quota[1]) gb = quota[2] === 'TB' ? Number(quota[1]) * 1000 : Number(quota[1]);
  const prices = {};
  for (const f of PRICE_FIELDS) {
    const pm = rest.match(new RegExp('(?:^|[｜，\\s])' + f + '\\s*¥([\\d.]+)'));
    if (pm) prices[f] = Number(pm[1]);
  }
  const perMonth = rest.match(/¥([\d.]+)\/月/);
  if (!prices['月付'] && perMonth) prices['月付'] = Number(perMonth[1]);
  const note = (rest.match(/（(.+)）\s*$/) || [])[1] || '';
  return { name, quotaText: quota[0] ? quota[1] + ' ' + quota[2] + '/月' : '', gb, prices, note, raw: text };
}

function parsePackages(blocks) {
  const groups = [];
  let plans = [];
  for (const b of blocks) {
    if (b.type !== 'kv') continue;
    const key = b.key || '';
    if (key === '周期套餐') {
      plans = b.children.map(parsePlanLine).filter(Boolean);
      groups.push({ key, items: b.children, isPlans: true });
    } else if (key === '长周期') {
      // 合并「长周期」中按套餐列出的价格（如飞V）
      for (const c of b.children) {
        const p = parsePlanLine(c);
        const target = p && plans.find((x) => x.name === p.name);
        if (target) Object.assign(target.prices, p.prices);
      }
      groups.push({ key, items: b.children });
    } else {
      groups.push({ key, items: b.children.length ? b.children : [b.value] });
    }
  }
  return { plans, groups };
}

function parseBrand(section) {
  const split = splitNumberedSections(section.lines);
  const sec = {};
  for (const num of SECTION_NUMS) {
    if (split.sections[num]) sec[num] = { heading: split.sections[num].heading, blocks: parseBlocks(split.sections[num].lines), lines: split.sections[num].lines };
  }
  const introLines = split.intro.map((l) => l.trim()).filter(Boolean);
  const verifyLine = introLines.find((l) => l.startsWith('资料核实')) || '';
  const intro = introLines.filter((l) => !l.startsWith('资料核实'));
  const basic = kvMap(sec['一'].blocks);
  const line = kvMap(sec['二'].blocks);
  const coupon = kvMap(sec['七'].blocks);
  const device = kvMap(sec['五'].blocks);
  const media = kvMap(sec['六'].blocks);
  const service = kvMap(sec['八'].blocks);
  const pk = parsePackages(sec['三'].blocks);

  // 测速段：按【...】切块
  const testBlocks = [];
  let cur = null;
  for (const l of (sec['十'] ? sec['十'].lines : [])) {
    if (/^【/.test(l.trim())) { cur = { title: l.trim(), lines: [] }; testBlocks.push(cur); continue; }
    if (cur) cur.lines.push(l);
    else if (l.trim()) testBlocks.push({ title: '', lines: [l] });
  }

  const val = (map, k) => (map[k] ? map[k].value : '');
  // 「限时开放」的节假日套餐不作为常规起步价
  const monthly = pk.plans.filter((p) => !/限时/.test(p.raw)).map((p) => p.prices['月付']).filter((n) => typeof n === 'number');
  const gbs = pk.plans.map((p) => p.gb).filter((n) => typeof n === 'number');
  const verifyDate = (verifyLine.match(/(\d{4}-\d{2}-\d{2}) 核对/) || [])[1] || '';
  const updateDate = (verifyLine.match(/更新日期：(\d{4}-\d{2}-\d{2})/) || [])[1] || '';

  return {
    sourceTitle: section.title,
    intro,
    verifyLine,
    verifyDate,
    updateDate,
    sections: sec,
    nameZh: val(basic, '中文名'),
    nameEn: val(basic, '英文名') || val(basic, '英文品牌'),
    alias: val(basic, '别名'),
    founded: val(basic, '成立时间'),
    affUrl: val(basic, '推广链接'),
    officialSite: val(basic, '官网'),
    positioning: val(basic, '品牌定位'),
    advantage: val(basic, '最大优势'),
    audience: val(basic, '适合人群'),
    regions: val(line, '节点地区'),
    regionCounts: val(line, '各地区节点数'),
    lineType: val(line, '线路类型') || (line['各地区线路类型'] ? line['各地区线路类型'].children.join('；') : '') || (line['线路类型（按套餐档位）'] ? line['线路类型（按套餐档位）'].children.join('；') : ''),
    protocol: val(line, '协议'),
    multiplier: val(line, '倍率'),
    plans: pk.plans,
    packageGroups: pk.groups,
    minMonthly: monthly.length ? Math.min(...monthly) : null,
    maxGb: gbs.length ? Math.max(...gbs) : null,
    hasUnlimitedPack: pk.groups.some((g) => g.key.includes('不限时')),
    hasCustomLine: pk.groups.some((g) => /独享|定制/.test(g.key)),
    hasYearlySmall: pk.groups.some((g) => /年付(小包|轻量)/.test(g.key)),
    couponCode: val(coupon, '优惠码'),
    couponDiscount: val(coupon, '折扣'),
    couponScope: val(coupon, '适用套餐'),
    couponExcluded: val(coupon, '不适用'),
    couponLimit: val(coupon, '使用限制'),
    devices: val(device, '设备数'),
    systems: val(device, '支持系统'),
    clientUsage: val(device, '使用方式'),
    clashImport: val(device, '可导入 Clash'),
    subscription: val(device, '订阅链接获取'),
    streaming: val(media, '流媒体'),
    aiTools: val(media, 'AI 工具'),
    payment: val(service, '付款方式'),
    refund: val(service, '退款'),
    trial: val(service, '试用'),
    support: val(service, '客服渠道'),
    testBlocks,
  };
}

function loadBrandsFromMd() {
  const md = readMd();
  const table = parseRankTable(md);
  const sections = splitBrandSections(md).filter((s) => /机场测评/.test(s.title));
  return { table, sections: sections.map(parseBrand) };
}

module.exports = { loadBrandsFromMd, parseBlocks, PRICE_FIELDS };

if (require.main === module) {
  const { table, sections } = loadBrandsFromMd();
  for (const b of sections.slice(0, 14)) {
    console.log(b.nameZh, '|', b.nameEn, '|', b.minMonthly, '|', b.maxGb, '|', b.couponCode, '|', b.plans.map((p) => p.name + JSON.stringify(p.prices)).join(' / '));
  }
  console.log(Object.keys(table).length, 'rank rows');
}
