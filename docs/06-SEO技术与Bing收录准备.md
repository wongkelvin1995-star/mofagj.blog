# 第八阶段：Bing 技术 SEO 报告与收录准备清单

## 已完成的技术项

| # | 项目 | 实现 |
|---|---|---|
| 1–4 | 独立 Title / Description / 唯一 H1 / H2-H3 | 全部页面由检查脚本验证唯一，每页恰好一个 H1 |
| 5 | Canonical | 每页绝对地址 `https://mofagj.blog/...`，结尾斜杠 |
| 6 | XML Sitemap | `/sitemap.xml`，50 个可索引地址，含 lastmod；测速页附 image:image |
| 7 | Robots.txt | 全站允许；`/search/?` 结果页不抓取；声明 Sitemap |
| 8 | Bingbot 可抓取 | 静态 HTML，无 JS 依赖，无登录墙 |
| 9 | IndexNow | `site.config.json` 中的密钥由本地随机生成，构建时输出 `/<key>.txt`；`npm run indexnow` 预览、`node scripts/indexnow.js --yes` 提交。**尚未提交**（网站未部署） |
| 10 | Open Graph | og:title/description/url/image/type/locale；文章含 article 时间 |
| 11–15 | Schema | BreadcrumbList（全部内页）、Article + FAQPage（文章）、Organization + WebSite + SearchAction（首页）、ItemList（品牌库、专题、实测中心）、DefinedTermSet（知识百科）。**未使用** AggregateRating / Review / 虚构评分 |
| 16 | 图片 ALT | 全部图片有描述性 alt 与宽高 |
| 17 | 内部链接 | 2,276 个站内链接全部有效，锚点全部存在 |
| 18 | 404 页面 | `/404.html`（noindex），本地预览服务器已接入 |
| 19 | 移动端 | 51 页在 360px 宽无溢出 |
| 20 | 性能 | 无外部字体/脚本；CSS 37 KB、JS 5 KB；首屏测速图 `fetchpriority=high`，其余 `loading=lazy`；资源带内容哈希版本号 |

另有：RSS `/feed.xml`、站内搜索（`/search-index.json`，本地检索，noindex）。

## Bing 收录准备清单（需要站长操作）

- [ ] 将 `dist/` 部署到 `https://mofagj.blog`（任意静态托管：Cloudflare Pages、Netlify、Nginx 等），并配置 404 页面指向 `/404.html`。
- [ ] 确认 HTTPS 生效、`http://` 与 `www.` 301 跳转到 `https://mofagj.blog/`。
- [ ] 登录 Bing Webmaster Tools 添加站点。验证方式二选一：
  - 把验证码填入 `site.config.json` 的 `bingVerification` 后重新构建（会输出 `msvalidate.01` meta）；或
  - 把 Bing 提供的 `BingSiteAuth.xml` 放入 `src/public/` 后重新构建。
  - **目前没有验证码，站点尚未验证。**
- [ ] 在 Bing Webmaster 提交 `https://mofagj.blog/sitemap.xml`。
- [ ] 确认 `https://mofagj.blog/<indexNowKey>.txt` 可访问后，运行 `node scripts/indexnow.js --yes`。
- [ ] 用 Bing Webmaster 的 URL 检查工具抽查首页、一篇文章、一个品牌页。
- [ ] 后续每次更新内容：`npm run build` → 部署 → `node scripts/indexnow.js --yes /变更的路径/`。

本站不对搜索排名作任何承诺；收录状态以 Bing Webmaster 后台为准。

## 2026-12-19 SEO 优化（34 家扩展）

- 品牌页标题改为「{品牌}机场怎么样？套餐价格、优惠码 {code} 与节点线路」，描述写入线路简称、月付起步、最高月流量与优惠码。
- 34 个品牌页各自新增 6 条由资料字段生成的 FAQ，并输出 FAQPage Schema（检查脚本确认每条问题都在页面可见）。
- 新增 6 个筛选专题与 1 个优惠码汇总页，覆盖便宜机场、大流量机场、不限时流量包、年付机场、IEPL / IPLC 机场、机场优惠码等长尾词；每页有独立的说明、筛选口径、数据表与 FAQ。
- 内链：首页推荐榜后接「其他收录品牌」与「按需求找机场」；品牌页新增「同类品牌」（按共同标签匹配）与所属筛选专题链接；页脚新增「按需求找机场」一栏。
- 首页与品牌库输出 ItemList Schema；仍不使用任何评分、评论或 AggregateRating。
- 页面总数 79，sitemap 77 个地址（/search/ 与 404 不收录）。

## 作者与编辑（E-E-A-T）· 2026-12-19

- 作者资料来源：`source-data/mengzinan-author.md`（复制自站长提供的 mengzinan-author.md，原件未改动）。由 `src/data/author.js` 解析，页面文字全部取自该 MD，不补写履历、头像或联系方式。
- 作者页：`/author/mengzinan/`，ProfilePage + Person Schema（name、jobTitle、description、knowsAbout 取自 MD；worksFor 指向本站 Organization）。
- 16 篇文章：顶部署名「作者 / 编辑：孟子南」（rel="author"）、文末作者卡、`<meta name="author">`、`article:author`；Article Schema 的 author / editor 指向同一 Person。
- 关于页新增「作者与编辑」段落；页脚新增「关于作者」；RSS 每篇加 `dc:creator`。
- 作者页与关于页明确说明：品牌资料与测速图由品牌站长提供，作者负责整理、撰写与编辑，测速数据不是作者或本站的独立实测。
- 修改作者资料：直接编辑 `source-data/mengzinan-author.md` 后 `node build.js`；`scripts/check.js` 会核对作者页原文、署名与 Schema。
