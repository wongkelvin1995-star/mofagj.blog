# 文章写作规范（魔法工具 Magic Tools · mofagj.blog）

## 文件格式

每篇文章一个文件：`src/content/articles/<slug>.html`，UTF-8。文件第一段是 JSON 元数据注释，后面是正文 HTML 片段。

```html
<!--meta
{
  "slug": "what-is-magic-internet",
  "title": "SEO 标题（20–34 个汉字，含主关键词，全站唯一）",
  "description": "Meta Description（70–110 个汉字，全站唯一，不堆砌关键词）",
  "h1": "页面 H1（可比 title 长，全站唯一，与 title 不完全相同）",
  "category": "magic-internet | magic-ladder | magic-airport | magic-vpn | tutorials | speedtest",
  "keywords": ["主关键词", "长尾1", "长尾2"],
  "published": "2026-12-19",
  "updated": "2026-12-19",
  "summary": "列表卡片摘要，40–70 字",
  "readingMinutes": 9,
  "brands": ["本文推荐卡片用到的品牌 slug，按出现顺序"],
  "related": ["3–4 个其他文章 slug"],
  "faq": [ { "q": "问题", "a": "回答（纯文本，60–160 字）" } ]
}
-->
<p class="lead">独立开头段……</p>
<h2>小节标题</h2>
<p>……</p>
```

### 正文可用的 HTML

- `<h2>`、`<h3>`（**不要写 `<h1>`**，H1 由模板输出；不要手写 id，模板自动生成目录锚点）
- `<p>`、`<ul>/<ol>/<li>`、`<strong>`、`<em>`、`<code>`、`<blockquote>`
- `<table>`（必须有 `<thead>` 和 `<tbody>`）
- 提示框：`<div class="callout tip">`、`<div class="callout note">`、`<div class="callout warn">`，里面放 `<p>`
- 步骤：`<ol class="steps"><li><strong>步骤名</strong>：说明</li></ol>`
- **品牌推荐卡**：
  ```html
  <aside data-brand="lingdongyun">
    <p>按本文主题写的推荐理由（2–4 句，必须是本文独有的角度，不要复制品牌简介）</p>
    <ul><li>与本文主题相关的 2–4 条资料要点（数值必须来自资料）</li></ul>
  </aside>
  ```
  模板会自动在卡片上加品牌名、起步价、线路、优惠码，以及「查看品牌详细资料」和推广链接按钮。**正文中不要手写任何推广链接（affUrl）**，推广链接只能通过 `data-brand` 卡片由模板注入，保证品牌与链接一一对应。
- 站内链接（相对路径，结尾带 `/`）：
  - 栏目：`/magic-internet/` `/magic-ladder/` `/magic-airport/` `/magic-vpn/` `/knowledge/` `/tutorials/` `/brands/` `/speedtest/` `/articles/` `/disclosure/` `/sources/`
  - 品牌：`/brands/<slug>/`（slug：lingdongyun、muguang、breezenet、feimao、dalaoyun、flyv、langwang、yinxingren、tiziyun、wuyou、firefly、quanqiuyun、weituyun、lingmao）
  - 实测：`/speedtest/<slug>/`，只有 muguang、yinxingren、feimao、tiziyun、flyv、lingdongyun 六个
  - 文章：`/articles/<slug>/`
- FAQ 写在元数据 `faq` 中，模板会渲染在文末，**正文里不要再写 FAQ 小节**。

## 内容硬性规则

1. **不得虚构任何品牌资料**：价格、流量、节点数、线路、协议、优惠码、设备规则、客服、退款、测速数字，只能来自 `docs/brand-facts.json`、`src/data/speedtests.js`，或 `source-data/机场资料库_34家_全部已核实_2026-12-19.md`。资料没写的就不写，或明说"资料未说明，请向客服确认"。
2. 品牌名称与资料一致：灵动云、暮光加速、微风网络、飞猫云、大佬云、飞V（FLYV）、浪网、隐形人、梯子云、无忧连接、Firefly、全球云、唯兔云、灵猫网络。
3. 禁用表述：本站独立实测、实验室认证、全网第一、最快、绝对稳定、100% 不掉线、永久可用、必然达到某速度、保证解锁。测速一律写"站长提供的测试图 / 品牌方提供的测速"，并带测试时间。
4. 不得编造用户评价、购买人数、满意度、评分、测试次数。
5. 测速：不同品牌测试时段、样本、环境都不同，**不能做成跨品牌性能排名**，也不能说"某品牌比某品牌快"。延迟 ≠ 下载速度；响应率 ≠ 长期在线率；平均延迟不含超时节点。
6. 浪网没有原始测速图：可以介绍套餐资料，但涉及实测时只能说"待补充原始测速图"，不得引用或推断它的延迟表现。
7. 客户端教程只写软件真实存在的通用功能，不写版本号相关的具体按钮位置细节时要用"通常""一般在"等措辞；不确定的功能不要写。例如：Clash for Windows 已停止维护；Mihomo 即原 Clash Meta 内核；Clash Verge Rev 基于 Mihomo；Shadowrocket 是 App Store 付费应用，中国大陆区 App Store 无法下载；v2rayN 是 Windows 开源客户端（GitHub 2dust/v2rayN）。品牌是否提供某客户端可用的订阅格式，资料只写了"可导入 Clash、小火箭等兼容客户端，订阅需联系客服获取"，不要超出这个范围。
8. VPN：资料库里的 14 家全部是机场（代理订阅服务），**没有任何 VPN 品牌资料**。VPN 文章只讲概念、区别与核对清单，不得把机场说成 VPN，也不得推荐具体 VPN 品牌。
9. 合规提示：适当位置提醒读者遵守所在地法律法规、只把工具用于合法用途，一两句即可，不说教。
10. 推广披露：文章若含品牌推荐卡，在文末前加一句"文中品牌链接含推广链接，详见 /disclosure/"（用 `<a href="/disclosure/">推广披露</a>`）。
11. 每篇文章：独立开头（不要以"在当今互联网时代"之类套话开头）、独立结构、独立的用户需求分析、独立 FAQ（4–6 个）。正文 2200–4000 个汉字。语气专业、平实、具体，像资深编辑写给普通读者，不要营销腔。
12. 关键词自然出现：主关键词在开头段、至少一个 H2、结尾各出现一次即可，禁止堆砌。
13. 日期统一用 2026-12-19。
