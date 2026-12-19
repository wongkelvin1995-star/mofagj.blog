'use strict';
/**
 * IndexNow 提交（Bing 等支持 IndexNow 的搜索引擎）
 * 前提：网站已部署到 https://mofagj.blog，且 https://mofagj.blog/<key>.txt 可以公开访问。
 * 用法：node scripts/indexnow.js --yes            提交 sitemap 中的全部地址
 *       node scripts/indexnow.js --yes /brands/   只提交指定路径
 * 不带 --yes 时只打印将要提交的内容，不发送请求。
 */
const fs = require('fs');
const path = require('path');
const https = require('https');
const ROOT = path.join(__dirname, '..');
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.config.json'), 'utf8'));
const HOST = 'mofagj.blog';
if (!cfg.indexNowKey) { console.error('site.config.json 中没有 indexNowKey'); process.exit(1); }

const args = process.argv.slice(2);
const send = args.includes('--yes');
const paths = args.filter((a) => a.startsWith('/'));
let urls;
if (paths.length) urls = paths.map((p) => `https://${HOST}${p}`);
else {
  const sm = fs.readFileSync(path.join(ROOT, 'dist', 'sitemap.xml'), 'utf8');
  urls = [...sm.matchAll(/<loc>(https:\/\/mofagj\.blog\/[^<]*)<\/loc>/g)].map((m) => m[1]).filter((u) => !u.includes('/assets/'));
}
const body = JSON.stringify({ host: HOST, key: cfg.indexNowKey, keyLocation: `https://${HOST}/${cfg.indexNowKey}.txt`, urlList: urls });
console.log(`准备提交 ${urls.length} 个地址到 api.indexnow.org`);
if (!send) { console.log(urls.join('\n')); console.log('\n（预览模式，未发送。确认部署完成后加 --yes 提交）'); process.exit(0); }

const req = https.request({ hostname: 'api.indexnow.org', path: '/indexnow', method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(body) } }, (res) => {
  console.log('IndexNow 响应状态：', res.statusCode, '（200/202 表示已接收；403 表示密钥文件无法访问；422 表示地址与域名不匹配）');
  res.resume();
});
req.on('error', (e) => console.error('请求失败：', e.message));
req.end(body);
