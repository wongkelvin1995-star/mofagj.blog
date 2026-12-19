'use strict';
/**
 * 34 家品牌：第 1–21 位为站长首推、按站长指定顺序（不是性能排名）；第 22–34 位为其他收录品牌，按资料库顺序。
 * 资料全部来自 MD；这里只补充 URL slug 与展示名。
 */
const { loadBrandsFromMd } = require('./parse-brands');

const ORDER = [
  { rank: 1, slug: 'lingdongyun', md: '灵动云', display: '灵动云' },
  { rank: 2, slug: 'muguang', md: '暮光加速', display: '暮光加速' },
  { rank: 3, slug: 'breezenet', md: '微风网络', display: '微风网络' },
  { rank: 4, slug: 'feimao', md: '飞猫云', display: '飞猫云' },
  { rank: 5, slug: 'dalaoyun', md: '大佬云', display: '大佬云' },
  { rank: 6, slug: 'flyv', md: '飞V', display: '飞V（FLYV）' },
  { rank: 7, slug: 'langwang', md: '浪网', display: '浪网' },
  { rank: 8, slug: 'yinxingren', md: '隐形人', display: '隐形人' },
  { rank: 9, slug: 'tiziyun', md: '梯子云', display: '梯子云' },
  { rank: 10, slug: 'wuyou', md: '无忧连接', display: '无忧连接' },
  { rank: 11, slug: 'firefly', md: 'Firefly', display: 'Firefly' },
  { rank: 12, slug: 'quanqiuyun', md: '全球云', display: '全球云' },
  { rank: 13, slug: 'weituyun', md: '唯兔云', display: '唯兔云' },
  { rank: 14, slug: 'lingmao', md: '灵猫网络', display: '灵猫网络' },
  { rank: 15, slug: 'kuajieyun', md: '跨界云', display: '跨界云' },
  { rank: 16, slug: 'shanyue', md: '闪跃', display: '闪跃' },
  { rank: 17, slug: 'sogoyun', md: 'Sogo云', display: 'Sogo云' },
  { rank: 18, slug: 'xingdaomeng', md: '星岛梦', display: '星岛梦' },
  { rank: 19, slug: 'guangsuyun', md: '光速云', display: '光速云' },
  { rank: 20, slug: 'u1s1', md: 'U1S1（有一说一）', display: 'U1S1（有一说一）' },
  { rank: 21, slug: 'shenxingyun', md: '神行云', display: '神行云' },
  // 以下为「其他收录品牌」，按资料库原顺序
  { rank: 22, slug: 'jilianyun', md: '极连云', display: '极连云' },
  { rank: 23, slug: 'guangnianti', md: '光年梯', display: '光年梯' },
  { rank: 24, slug: 'yuzhouyun', md: '宇宙云', display: '宇宙云' },
  { rank: 25, slug: 'ermaoyun', md: '二猫云', display: '二猫云' },
  { rank: 26, slug: 'yifanyun', md: '一翻云', display: '一翻云' },
  { rank: 27, slug: 'edgenova', md: '边缘节点', display: '边缘节点' },
  { rank: 28, slug: 'kexinyun', md: '可信云', display: '可信云' },
  { rank: 29, slug: 'sujie', md: '速界', display: '速界' },
  { rank: 30, slug: 'kuaili', md: '快狸', display: '快狸' },
  { rank: 31, slug: 'liulianyun', md: '榴莲云', display: '榴莲云' },
  { rank: 32, slug: 'shandianyun', md: '闪电云', display: '闪电云' },
  { rank: 33, slug: 'huanqiuyun', md: '环球云', display: '环球云' },
  { rank: 34, slug: 'yunjieyun', md: '云界云', display: '云界云' },
];

/** 站长首推品牌数量（第 1–21 位按站长指定顺序；之后为其他收录品牌） */
const FEATURED_COUNT = 21;

/** 已有站长原始节点延迟实测图的品牌（浪网不在其中） */
const SPEEDTEST_SLUGS = ['muguang', 'yinxingren', 'feimao', 'tiziyun', 'flyv', 'lingdongyun'];

function loadBrands() {
  const { table, sections } = loadBrandsFromMd();
  const problems = [];
  const brands = ORDER.map((o) => {
    const data = sections.find((s) => s.nameZh === o.md);
    if (!data) throw new Error('MD 中找不到品牌：' + o.md);
    const row = table[o.rank];
    if (!row || row.name !== o.md) problems.push(`排名表第 ${o.rank} 位是「${row && row.name}」，与指定的「${o.md}」不一致`);
    if (row && row.url !== data.affUrl) problems.push(`${o.md}：排名表链接与基本信息链接不一致`);
    const tags = [];
    if (data.minMonthly !== null && data.minMonthly <= 20) tags.push('入门低价');
    if (data.maxGb !== null && data.maxGb >= 1500) tags.push('大流量档');
    if (data.hasUnlimitedPack) tags.push('不限时流量包');
    if (data.hasYearlySmall) tags.push('年付小包');
    if (data.hasCustomLine) tags.push('独享 / 定制');
    if (/学生/.test(data.positioning + data.audience + JSON.stringify(data.packageGroups))) tags.push('学生友好');
    if (/IPLC/.test(data.lineType)) tags.push('IPLC');
    if (/IEPL/.test(data.lineType)) tags.push('IEPL');
    return {
      ...data,
      rank: o.rank,
      slug: o.slug,
      display: o.display,
      affUrl: row ? row.url : data.affUrl,
      hasSpeedtest: SPEEDTEST_SLUGS.includes(o.slug),
      speedtestPending: o.slug === 'langwang',
      featured: o.rank <= FEATURED_COUNT,
      brandTests: data.testBlocks.filter((t) => /品牌方提供/.test(t.title)).length,
      tags,
    };
  });
  if (Object.keys(table).length !== ORDER.length) problems.push(`MD 排名表有 ${Object.keys(table).length} 家，站点配置了 ${ORDER.length} 家`);
  if (problems.length) throw new Error('品牌资料校验失败：\n' + problems.join('\n'));
  return brands;
}

module.exports = { loadBrands, ORDER, SPEEDTEST_SLUGS, FEATURED_COUNT };
