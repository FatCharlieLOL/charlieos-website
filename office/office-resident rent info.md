# Handoff: 成都选址 / 商住租赁地图看板（office-resident rent info）

> 写于 2026-12-23（Asia/Shanghai）· 上一会话跨度 2026-12-16 → 12-18 · 数据截至 **2026-12-18**
>
> **2026-12-29 更新：** 新增「成都三环内·全天年卡停车」8 条，见下方《2026-12-29 停车更新》；原 12-18 挂牌数据仍未逐条刷新。

## Session Summary

- **3 轮成都场地调研**（商铺/仓库/车位竞价挂牌）+ **2 轮办公室专项**（机关闲置、园区、共享办公、使用权拍卖）→ 主看板 75 条。
- **5 路住办租赁调研**：成都商住楼、三亚、珠海、佛山、博鳌（商住两用/LOFT/独租一居/保租房，按用户要求每城独立页面）→ 101 条。
- **功能开发**：高德地图接入（Key 已内置）、地图↔表格双向联动、**筛选同步地图**（隐藏不匹配标记+自动缩放+提示语）、月租列页面、页面互链导航、`make-city-page.js` 生成器。
- **部署**：全部上线 charlieos.cc.cd/office/（Cloudflare Pages，git push 自动部署）。

## Current State（全部已验证）

| 页面 | 记录 | 线上地址 |
|---|---:|---|
| 成都主看板（办公室/仓库/商铺/车位；含三环内年卡停车 8） | 83 | https://charlieos.cc.cd/office/ |
| 成都商住/住办 | 25 | …/office/chengdu-shangzhu.html |
| 三亚 / 珠海 / 佛山 / 博鳌 | 20/18/20/18 | …/office/sanya.html · zhuhai.html · foshan.html · boao.html |
| 外贸政策清单 | — | …/office/trade-policy-zh.md |
| 本文件 | — | …/office/office-resident rent info.md |

- 最后部署 commit：2026-12-29 停车更新 **0ddb50f**（main；随后 handoff 文档提交以 `git log -1` 为准）。旧交接时最后部署为 **0e552af**。Windows 的 `E:\ai2026\BSGES-Beverage-EU\deliverables\chengdu-studio-finder\` 只是旧来源、git 无远程，这次没有同步该目录；本次改动都在权威仓库 `office/`。
- 验证状态：6 页本地+线上均 JS 语法通过、**坐标 100% 硬编码**、标记全定位（75/75、25/25、20/20、18/18、20/20、18/18）、筛选同步地图已实测（37 标记隐藏+缩放+恢复）。
- ⚠ **数据时效**：所有价格/截止日期为 2026-12-18 挂牌口径。12-18、12-21、12-22、12-23 截止的标的**已过期**，使用前必须重新核对状态。

## 2026-12-29 停车更新（当前最新）

- 用户已明确要「成都市内、三环内、能停车、最好包年」。主看板新增 8 条 **全天年卡**，只收泊月公开页明确有「年卡·全天·1年」的停车场（平台页均标 2026-12-29 更新；`status:"平台在售"`，未电话、未实地）。
- 新记录（均为 `type:"车库/车位"`、`insideThirdRing:true`、`official:false`）：金像寺社区 ¥3,120（锦江）、苏宁易购双桥子停车楼 ¥3,120（锦江）、君临逸雅 ¥3,200（武侯）、西村大院负一层 ¥3,600（青羊）、田园锦绣 ¥3,600（武侯）、汇富大厦 ¥4,200（成华）、紫金乐章 ¥4,788（金牛）、香车美美 ¥5,400（锦江）。详情、来源链接和备注见 `README.md` 的 2026-12-29 节。
- **口径**：全部标「平台挂牌价，需实地核验」；车场不能做公司注册地址。只按全天年卡录入，夜间/工作日白天卡不当全天卡。另查到天府宝座年卡 ¥3,960，但坐标判断在第三环外约 0.9 km，**未收**。
- **坐标/边界**：先按线上临时 `_geotest.html` 用高德 Geocoder 核准坐标（页面内 Key 运行时从 index.html 读取，未复制到其它文件）；再用 OpenStreetMap 三环路主线几何判断内外。8 条均在三环内；最近边界的是君临逸雅，距三环主路中线约 161m、位于内侧。临时 geotest 已删除并确认线上 404。
- **交互**：主看板右上角加「🅿️ 三环内停车」→ `index.html?view=parking`，自动设类型=车库/车位并勾选新增的「三环内停车」；也可手动勾选。新增字段 `insideThirdRing:true`。
- **验证**：seed 75→83；预算内 38→46、≤1.5万 58→66、官方来源 72 不变、在挂 46 不变（平台在售 8 单列）。线上 `?view=parking` 实测 `8 / 83 条`、类型=车库/车位、三环内=勾选、83/83 已定位、地图已 ready。取消三环内后「车库/车位」为 9 条（含旧龙泉驿已截止那条）。
- **下一步**：等用户按区域选 2-3 处后，逐家问业主/租户资格、限不限车牌、年卡能否转让/退款、发票、全天时段和可否实地看位；平台年卡价会变，下单前回看原链接。

## Key Decisions

- **数据合规**：官方（公共资源交易/农交所/政府住建/园区）优先；贝壳58安居客等仅作"平台挂牌价，需实地核验"并标注；**禁用小红书/闲鱼/抖音/中介引流帖**（用户明确反感低价引流）。
- **坐标硬编码**：高德 Key 配了域名白名单（仅 charlieos.cc.cd），`file://` 打开时地理编码报 `INVALID_USER_DOMAIN`（底图不受影响）→ 所有 seed 坐标经线上 `_geotest.html` 临时页批量地理编码后写死，用完即删。**本地新增房源只填地址无法自动定位**（线上版可以）。
- **预算口径**：主看板 年租 ≤1万/≤1.5万两档；租赁页 月租 ≤1200/≤2000 两档。
- **每页独立 localStorage**（`cityfinder.<id>.*`），避免互相串数据；城市页由 `make-city-page.js` + `cfg-*.json` 从主模板生成，不手改。
- AMap Key 已内置在各页 `APP_CONFIG`，**本文不复述**；若公开分发页面需先移除 Key，并提醒用户可在高德控制台核对白名单。

## Open Questions

- 用户尚未回报电话核实/看房结果，**未选定最终房源**。
- 5 个租赁页多数为平台挂牌，未实地核验；"可注册"均以挂牌描述为准，签约前须核产权用途+一址一照政策下能否出场地证明。
- 新增 8 条停车年卡也未电话/实地核验，价格只是 2026-12-29 平台挂牌口径；尚未知用户偏好哪个区/每天停多久。
- 是否要：继续加城市、定期盯某渠道下一批挂牌、把主看板数据同步回工作区 git。

## Next Steps

1. **刷新过期数据**：重查 12-18 后截止的在挂标的（彭州 12-22、郫筒 12-23、青白江综保区 12-25、城投 12-25、邛崃种业园 12-28、蒲江 12-29、生物城 12-29 等）。
2. 优先电话核实（截至 12-18 的候选）：龙泉公路口岸 028-64840670、青白江综保区 028-89339093、武侯创业中心 028-85003333、九洲艺尚直租 13908115996、郫筒叶先生 13880838355、简投代老师 18281114716。
3. **政策窗口**：崖州湾科技城 7 折人才公寓申报至 2026-12-31；郫都"首次跨境电商 10 万"（无业绩门槛）；市级信保成商务发〔2026〕98 号 2026-12-18 生效。
4. 新增数据流程：改 `cfg-*.json`（或主看板 SEED）→ 新地址先走线上 geotest 拿坐标（流程见下）→ 重跑 `node make-city-page.js cfg-xxx.json` → 复制到 charlieos-website/office → commit+push。

## Files Modified（2026-12-16 ~ 12-18）

- `E:\ai2026\BSGES-Beverage-EU\deliverables\chengdu-studio-finder\index.html` — 主看板（75 条 SEED、Key、联动、筛选同步）
- `…\chengdu-shangzhu.html / sanya.html / zhuhai.html / foshan.html / boao.html` — 5 城市页（生成器产物）
- `…\make-city-page.js` + `cfg-chengdu-shangzhu/sanya/zhuhai/foshan/boao.json` — 生成器与数据源（含全部来源 URL）
- `…\trade-policy-zh.md` — 成都市级+16 区外贸政策清单（TOP5 对新设小公司友好条款、过期避坑）
- `…\README.md` — v0.8 使用说明+逐日行动清单
- `…\preview.png / preview-sanya.png` — 线上截图
- `E:\ai2026\DeepSeekHarness\charlieos-website\office\` — 上述文件的部署副本（git 管理，push 即上线）

## Context for Next Session

- **部署流程**：复制文件到 `charlieos-website\office\` → `git add office/ && git commit && git push origin main` → Cloudflare Pages 自动部署（1-2 分钟）。**GitHub 直连经常超时/重置，push 需重试 3-8 次**（每次间隔 15-20s），成功后轮询线上确认。
- **线上截图技巧**：headless Chrome 从 `https://charlieos.cc.cd/...` 截图（白名单域名瓦片才加载）；`file://` 截图底图瓦片会被白名单拦成灰底。命令模板：`chrome --headless=new --screenshot=out.png --virtual-time-budget=30000 --user-data-dir=<新目录> <url>`（每次用新 profile，避免锁）。
- **新地址地理编码**：在 `charlieos-website/office/_geotest.html` 放临时页（内嵌 Geocoder，`out` pre 输出 JSON）→ push → 等部署 → headless dump-dom 抓 `<pre id="out">` → 注入坐标 → **删除该文件再 push**。失败地址用简化变体（去掉门牌号/改镇级）再跑一轮；偶发失败多跑几轮互补。
- PowerShell 读中文网页用 `WebClient.DownloadData` + UTF8 解码，`Invoke-WebRequest` 的 `.Content` 有编码坑（曾误判"内容没更新"）。
- 主看板是生成器**模板**：改主看板结构时注意城市页锚点（生成器里 `rep()` 全部替换点，缺锚点会 exit 2 并报 FAILED 列表）。
