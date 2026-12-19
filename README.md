# 魔法工具 Magic Tools · mofagj.blog

零依赖静态站点生成器（Node.js ≥ 18）。所有页面正文都直接输出在 HTML 中，不依赖客户端渲染。

## 命令

```
npm run build      # 生成 dist/
npm run check      # 全站自动验收（结果写入 docs/05-自动验收报告.md）
npm run serve      # 本地预览 http://localhost:4321/
node scripts/report.js            # 生成 URL 清单 / 推广链接核对 / 文章关键词映射
node scripts/indexnow.js [--yes]  # IndexNow 提交（部署后再加 --yes）
```

## 目录

```
source-data/                 原始资料复制件（MD、测速原图备份），不要手改
src/data/parse-brands.js     从 MD 解析品牌资料（唯一品牌数据来源）
src/data/brands.js           34 家品牌的展示顺序与 URL slug（1–21 站长首推，22–34 其他收录）
src/data/speedtests.js       六组节点延迟实测 + 灵动云 Cloudflare 带宽测速
src/content/articles/*.html  16 篇文章（JSON 元数据 + 正文，格式见 docs/article-spec.md）
src/lib/                     页面模板与组件
src/assets/                  CSS、JS、图片（测速原图在 img/speedtest/original/）
src/public/                  原样复制到站点根目录的文件（favicon 等）
site.config.json             Bing 验证码、IndexNow 密钥
docs/                        各阶段报告
```

## 维护

- **更新品牌资料**：用新版资料库替换 `source-data/` 下的 MD（文件名在 `src/data/parse-brands.js` 顶部），重新构建。构建会校验 34 家排名顺序和推广链接是否一致，不一致直接报错。
- **补充浪网测速图**：把原图放到 `src/assets/img/speedtest/original/langwang-latency.png`，生成 1200px 宽 JPG，在 `src/data/speedtests.js` 的 `latency` 中新增一组（数据须与资料库一致），从 `pending` 中删除浪网，并在 `src/data/brands.js` 的 `SPEEDTEST_SLUGS` 里加上 `langwang`。检查脚本里"浪网不得进入测速"的规则同步删除。
- **新增文章**：按 `docs/article-spec.md` 写一个 HTML 文件，品牌推荐只用 `<aside data-brand="slug">`，不要手写推广链接。
- **新增测速图**：只收录站长提供的原图；不要修改图中数字；日期未知时如实写"图片未标注"。

## 品牌分组与筛选专题（2026-12-19 扩展）

- 首推品牌数量由 `src/data/brands.js` 的 `FEATURED_COUNT`（21）控制；调整首推顺序时同时改 `ORDER` 与该常量。
- 筛选专题（/brands/cheap/、/brands/large-traffic/、/brands/unlimited-traffic/、/brands/yearly/、/brands/iepl/、/brands/iplc/）与 /coupons/ 全部由品牌资料自动生成，定义在 `src/lib/pages.js` 的 `COLLECTIONS`；资料更新后重新构建即可同步。
- 品牌页 FAQ 由资料字段自动拼成（价格、优惠码、线路、Clash、设备、试用与退款），不补写资料以外的内容。
- 文章中可用 `<div data-brand-table="others"></div>`（或 featured / all）插入由资料库生成的品牌速查表。
- 资料库 MD 末尾若附带其他文档（以 "# " 一级标题开头），解析器会在该处截断，不会混入最后一个品牌。

## 作者 / 编辑

- 作者资料：`source-data/mengzinan-author.md`（孟子南），解析脚本 `src/data/author.js`。
- 作者页 `/author/mengzinan/`；全部文章署名、文末作者卡与 Article Schema 的 author/editor 均指向该作者。改资料只改 MD，再运行 `node build.js`。
