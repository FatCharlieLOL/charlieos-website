/* 从主模板 index.html 生成各城市/主题独立页面
 * 用法: node make-city-page.js <config.json>
 */
const fs = require('fs');
const path = require('path');

const cfgPath = process.argv[2];
if (!cfgPath) { console.error('usage: node make-city-page.js <config.json>'); process.exit(1); }
const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
const dir = __dirname;
let html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const fails = [];
function rep(from, to, label) {
  if (!html.includes(from)) { fails.push(label || String(from).slice(0, 60)); return; }
  html = html.split(from).join(to);
}
function repRe(re, to, label) {
  if (!re.test(html)) { fails.push(label || String(re)); return; }
  html = html.replace(re, to);
}

// 1. 标题 / 品牌
rep('<title>成都 · 工作室 / 仓库 / 车库选址看板</title>', `<title>${cfg.title}</title>`, 'title');
rep('<h1>成都 · 工作室 / 仓库 / 车库选址看板</h1>', `<h1>${cfg.h1}</h1>`, 'h1');
rep('预算 ≤1.5万/年可接受（1万内最佳）· 有限公司注册 · 办公室专项 · 可停车优先', cfg.subtitle, 'subtitle');

// 2. 导航（城市互链）：替换模板自带的成都商住入口按钮，避免重复
rep('<a class="btn" href="chengdu-shangzhu.html">🏠 商住/住办页</a>', '', 'strip-template-link');
rep('<div class="actions">', `<div class="actions">${cfg.navHtml}`, 'nav');

// 3. 预算常量与标签
rep('const BUDGET = 10000;', `const BUDGET = ${cfg.budget};`, 'BUDGET');
rep('const SOFT_BUDGET = 15000;', `const SOFT_BUDGET = ${cfg.softBudget};`, 'SOFT_BUDGET');
rep('仅 ≤1万/年', cfg.budgetTag, 'budgetTag');
rep('≤1.5万（放宽）', cfg.softBudgetTag, 'softBudgetTag');
rep('≤1万/年</span>', `${cfg.budgetTagShort}</span>`, 'rowTag');
rep('<small id="statBudgetSub">年租 ≤ 1 万元 · 含待确认</small>', `<small id="statBudgetSub">${cfg.budgetSub}</small>`, 'budgetSub');
rep('≤1万 最佳 · 放宽 ≤1.5万 共 ${softCount} 条', cfg.budgetSubDynamic, 'budgetSubDynamic');

// 4. 统计卡小字
rep('<small>公开挂牌 / 摘录</small>', `<small>${cfg.totalSub}</small>`, 'totalSub');
rep('<small>公共资源 / 农交所 / 园区</small>', `<small>${cfg.officialSub}</small>`, 'officialSub');
rep('<small>仍在公告期内</small>', `<small>${cfg.activeSub}</small>`, 'activeSub');

// 5. 表格：年租列 → 月租列
rep('<th>年租</th>', '<th>月租</th>', 'th-rent');
rep('fmtNum(annual, 0) + "<small>/年</small>"', 'fmtNum(getMonthly(r), 0) + "<small>/月</small>"', 'cell-rent');
rep('按年租从低到高排序；行与地图标记双向联动', cfg.sortLabel, 'sortLabel');

// 6. 表底提示
rep('提示：车库/车位通常不能作为公司住所；仓库、厂房、商办需核对产权用途与不动产核验。所有“可注册”结论都应在签约前向属地市场监管部门确认。', cfg.note, 'note');

// 7. 地图提示（两处同一句）
const defaultHint = '筛选（搜索/类型/区域/状态/预算）会同步隐藏地图上不匹配的标记，并自动缩放到剩余结果；地图标记为地址近似定位，价格以原始公告/电话为准。';
rep(defaultHint, cfg.hint, 'hint');

// 8. 地图初始中心 + 地理编码城市 + 区域 datalist
rep('center: [104.45, 30.45],', `center: [${cfg.center[0]}, ${cfg.center[1]}],`, 'center');
rep('new AMap.Geocoder({ city: "成都" })', `new AMap.Geocoder({ city: "${cfg.city}" })`, 'geocoder-city');
repRe(/<datalist id="districtList">[\s\S]*?<\/datalist>/,
  `<datalist id="districtList">\n${cfg.districts.map(d => `          <option value="${d}"></option>`).join('\n')}\n        </datalist>`, 'districtList');

// 9. localStorage 键
rep('chengduStudioFinder.userListings.v1', `cityfinder.${cfg.id}.user.v1`, 'ls-user');
rep('chengduStudioFinder.settings.v1', `cityfinder.${cfg.id}.settings.v1`, 'ls-settings');

// 10. 数据来源区块
const srcMatch = html.match(/<details class="sources">[\s\S]*?<\/details>/);
if (srcMatch) html = html.replace(srcMatch[0], cfg.sourcesHtml); else fails.push('sources-block');

// 11. 页脚
repRe(/<p class="foot-note">v0\.\d 原型[^<]*<\/p>/, `<p class="foot-note">${cfg.foot}</p>`, 'foot');

// 12. SEED 数据
const seedMatch = html.match(/const SEED = \[[\s\S]*?\n\];/);
if (!seedMatch) fails.push('SEED-array');
else html = html.replace(seedMatch[0], `const SEED = ${JSON.stringify(cfg.seed, null, 2)};`);

if (fails.length) { console.error('FAILED:', fails.join(' | ')); process.exit(2); }
fs.writeFileSync(path.join(dir, cfg.file), html, 'utf8');
console.log(JSON.stringify({ ok: true, file: cfg.file, seed: cfg.seed.length }));
