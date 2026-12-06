# 项目架构渐进升级清单

创建日期：2026-12-06。

当前项目：`E:\project\vite-vue3-admin-template`。
参考项目：`E:\project\soybean-admin`。

## 执行约定

- 本文是候选清单，不代表已授权实施。每次由用户选择一项，完成改动、验证和记录后再选择下一项。
- 尽量严格参考 Soybean 的架构、配置写法和文件组织；只做本项目必需的适配，不额外增加抽象层或配置。
- 参考路径基于本次本地源码检查，实施前重新核对。区分 Soybean 已有实现与本项目需要补充的行为，不将建议描述为已有能力。
- 保留本项目已有 JS / TS 混用、业务接口字段、RBAC / MAC 权限语义、主题及可视化功能，不为了统一写法批量重构。
- 不直接复制 Soybean 的整个 monorepo，也不将其 `@sa/*` workspace 包当成可直接安装的公共依赖。
- 已完成的工具链升级及待做的 `vp test` 见 `VITE_PLUS_UPGRADE_PLAN.md`。已放弃的 CI、依赖治理、分包分析、任务缓存等不在本清单重新提出。
- 每项记录实际修改、验证结果和限制；记录统一放在文末“执行记录”，按 A 编号归档，其余仍为候选方案。

## 优先建议

优先考虑 A01；A02、A03 适合后台正式接入业务时处理。A04—A06 根据实际问题选择，不要求全部实施。

| 编号 | 升级项                            | 建议优先级 | 状态   | 实施边界                                  |
| ---- | --------------------------------- | ---------- | ------ | ----------------------------------------- |
| A01  | 构建时间与新版本更新提示          | 高         | 已完成 | 复用 PROJECT_BUILD_TIME，补齐版本检测流程 |
| A02  | 请求层与登录态处理                | 高         | 待选择 | 保留接口协议，先确定 Axios / Alova 分工   |
| A03  | 路由初始化与用户页签隔离          | 高         | 待选择 | 保留现有路由及权限模式                    |
| A04  | 缓存命名空间与主题配置迁移        | 中         | 待选择 | 不清空用户全部缓存                        |
| A05  | 应用启动与错误处理                | 中         | 待选择 | 沿用 main / plugins 组织方式              |
| A06  | 表格、图表 hooks 的职责与生命周期 | 按需       | 待选择 | 分表格和图表两批，不统一封装所有渲染库    |

## A01 · 构建时间与新版本更新提示

**当前情况**：`build/config/define.ts` 已生成 `PROJECT_BUILD_TIME`，但本次静态搜索未发现业务使用，也未发现 HTML 版本标记及更新通知流程。只定义构建时间不能实现应用更新检测。

**Soybean 参考**：

- `build/config/time.ts`：`getBuildTime()`，统一时区后生成构建时间。
- `vite.config.ts`：同一个 `buildTime` 传入插件并注入 `BUILD_TIME`。
- `build/plugins/html.ts`：生产构建时注入 `<meta name="buildTime">`。
- `src/plugins/app.ts`：`setupAppVersionNotification()`、`getHtmlBuildTime()`。
- `src/main.ts`、`src/typings/global.d.ts`：初始化入口及全局常量声明。

**建议范围**：

- 采用相同组织方式，构建时间只生成一次，保证 JS 常量与 HTML 标记一致；按用户要求直接复用现有 `PROJECT_BUILD_TIME`，不改名或额外生成时间。
- 参考 Soybean 使用生产环境开关 `VITE_AUTOMATICALLY_DETECT_UPDATE`，定时获取部署入口 HTML，对比版本，在回到可见页面时检查。
- 使用现有 Naive UI 通知提供“稍后”和“立即刷新”，避免强制刷新中断表单、选座或编辑操作。
- 请求入口以 `VITE_BASE_URL` 为准，兼容子路径部署；检测请求规避旧 HTML 缓存，网络失败或没有版本标记时不误报。
- 初始化时避免重复注册定时器和事件；确认通知服务已可用，后台标签页和重复通知的行为明确。

**需要明确的边界**：这是“发现新版本并由用户刷新”，不是后台自动安装补丁。服务器仍需正确发布 HTML 和静态资源、处理缓存；如存在灰度或多节点版本不一致，仅靠时间比较可能反复提示。先验证现有部署方式，不默认加入 Service Worker、版本服务或复杂发布平台。

**验收**：使用两次生产构建模拟旧页面访问新部署；同版本不提示，新版本提示一次，取消后可按约定再次提醒，确认后刷新；子路径和网络失败正常；JS 与 HTML 标记一致。自动化验证可结合原清单第 09 项。

## A02 · 请求层与登录态处理

**当前情况**：`src/service/request` 封装 Axios，同时有 `mockInstance`、`mockAlova` 两种入口；`src/api/userList.ts` 已混用两种调用方式。token 和错误处理分布在实例、helpers、auth store 中；保存了 refreshToken，但本次查看的请求流程中未见 Soybean 那样的并发刷新管理。

**Soybean 参考**：`src/service/request/index.ts`、`shared.ts`、`type.ts`、`src/service/api`、`src/store/modules/auth`；底层实现可查 `packages/axios`。

**建议范围**：

- 先明确主请求入口和 Alova 保留用途；沿用 Soybean 的请求配置、共享处理、状态类型分工，不直接增加第三套封装。
- 统一鉴权头、后端成功码、错误提示和登录失效处理，保留当前接口真实的 token 格式与返回字段。
- 仅在后端提供刷新接口时，参考 `refreshTokenPromise` 合并并发刷新，并限制重试，避免刷新接口自身触发死循环。
- 统一同一失败请求的提示归属，避免 Axios 和 Alova 重复弹窗；登录请求异常时保证 loading 复位。
- API 和响应类型先从一个已有列表接口开始；是否将 `src/api` 收拢到 `src/service/api`，在选定本项后确定，不先做全目录搬迁。

**验收**：正常响应、业务错误、断网和超时表现一致；多个请求同时失效不重复刷新或提示；刷新失败正确退出；已有分页、上传和登录流程无回归。没有刷新接口时明确记录该能力未接入。

## A03 · 路由初始化与用户页签隔离

**当前情况**：已有动态路由、权限过滤和页签缓存；`createDynamicRouteGuard` 使用 `next` 管理初始化及跳转，auth store 退出时重置路由。本次查看的 auth 流程未见 Soybean 的切换用户页签隔离逻辑，需要核对已有页签恢复是否可能跨用户带入。

**Soybean 参考**：`src/router/guard/route.ts`、`progress.ts`、`title.ts`，`src/store/modules/route`、`auth`、`tab`。

**建议范围**：

- 参考 Soybean 将路由初始化、权限判断、导航进度和标题处理的职责划清；必要时改为返回导航结果，减少 `next` 分支遗漏。
- 检查多个导航并发初始化的情况，以及初始化失败后的重试和 loading 收尾；不先引入新的状态管理框架。
- 参考 auth 中 `recordUserId` / `checkTabClear` 和 tab 中恢复过滤的思路，清理不同用户间不应共享的页签，并过滤失效路由。
- 保留现有 RBAC / MAC、静态 / 动态路由、权限字段和后端菜单结构。文件路由生成器不属于本项默认范围。

**验收**：登录前后跳转、刷新深层地址、无权限、无效地址、退出重登和切换用户均正常；初始化失败可恢复；页签不恢复到当前用户不可访问的页面。前端权限判断不替代后端鉴权。

## A04 · 缓存命名空间与主题配置迁移

**当前情况**：`src/utils/storage/local.ts` 和 `session.ts` 已有封装，但直接使用通用 key；session 中的 `themeSettings` 为 `any`。生产环境主题初始化优先返回旧 session 配置，新版本增加的字段可能无法合入。

**Soybean 参考**：`src/utils/storage.ts` 的 `VITE_STORAGE_PREFIX`、`src/typings/storage.d.ts`，`src/store/modules/theme/shared.ts` 的 `initThemeSettings()` 及 `src/theme/settings.ts`。

**建议范围**：

- 参考命名空间和统一类型的做法，避免同源多个项目共享 token、页签和主题 key。
- 为旧 key 明确一次性迁移或登录重建方案；禁止直接清空整个 localStorage / sessionStorage。
- 主题按“默认值补齐、用户设置保留、明确指定的字段覆盖”合并；参考 Soybean 的 `overrideThemeSettings`，按需结合 A01 的构建标记。
- 保留当前 localStorage / sessionStorage 的使用语义，不直接改成 Soybean 的所有存储选择，也不为此重写主题 token 系统。

**验收**：老版本缓存可安全读取或迁移；新字段有默认值；用户设置不被每次构建重置；同源其他应用缓存不受影响；损坏缓存有回退。

## A05 · 应用启动与错误处理

**当前情况**：`main.ts` 已有 plugins / store / router 的安装流程，还单独挂载 `GlobalLoading`；全局缓存事件在 `App.vue` 中初始化。已有 `ResizeObserver` 全局替换，但未发现统一注册的 Vue 错误处理入口。

**Soybean 参考**：`src/main.ts`、`src/plugins/index.ts`、`src/plugins/app.ts`、`src/plugins/loading.ts`。Soybean 提供 `setupAppErrorHandle`，实际实施时需核对调用处，不能假定导出即已启用。

**建议范围**：

- 沿用 `setupXxx` 函数组织，明确 store、router、通知服务和版本检测的顺序；保留已有 loading 行为，不为入口再包一套插件框架。
- 接入 Vue 错误处理；浏览器异常和资源加载失败按实际问题补充，避免多层重复提示。
- 启动异步失败时给出可恢复状态，避免永久停留在 loading；确认定时器和全局监听只注册一次。
- 核查 `ResizeObserver` 补丁是否仍必要；先验证实际问题和回归风险，再决定保留或调整。

**验收**：正常启动、路由初始化失败和组件错误均有明确结果；更新提示不早于通知服务可用；重复初始化不叠加监听；已有 loading 和图表尺寸更新不受影响。

## A06 · 表格、图表 hooks 的职责与生命周期

**当前情况**：已有自定义 `useTable`、`useList`、`useEcharts`、`useLeaflet`、`useRender`，不需要从零搭建。表格请求参数及部分适配器仍大量使用 `any`；图表、地图、Three.js 和编辑器需要分别管理异步初始化、尺寸、缓存激活和销毁。

**Soybean 参考**：`src/hooks/common/table.ts`、`echarts.ts`，以及 `packages/hooks` 对应实现。Soybean 的 ECharts hook 有参考价值，但没有覆盖本项目所有可视化库的统一方案。

**建议范围**：

- 表格先对照 Soybean 的 API 类型推导、分页与列状态分工，选一个页面试点；保留本项目的后端分页字段配置，不批量替换全部表格。
- 图表参考尺寸侦测、`shallowRef`、effect scope 和清理流程，核查异步初始化期间离开页面、缓存页切换和主题更新的行为。
- 复用现有 `useRender` 能解决的部分，保留 Leaflet、Three.js、Fabric、Leafer 各自资源释放方式，不为了统一接口强行合并。
- 表格与图表分批实施；此项关注正确性和可维护性，不包含已放弃的分包或首屏性能分析。

**验收**：试点表格筛选、分页、列设置和并发请求正确；可视化页面反复进入、退出和缓存切换不重复创建实例，异步完成后不操作已销毁实例；事件、计时器和渲染资源按需释放。

## 暂不建议单独立项的内容

- 为对齐目录而将全部 store 改写为 setup 风格：当前 options store 可继续使用，不宜只为写法不同改动。
- 直接引入整个 `@elegant-router` 体系：需迁移后端菜单及权限约定，当前没有证明收益值得这个范围。
- 国际化、多标签布局重做、拆 monorepo：已有业务需求再考虑，不作为本轮架构升级的默认目标。

## 执行记录

### A01 · 构建时间与新版本更新提示

**执行记录（2026-12-06）**：

- 新增 `build/plugins/html.ts`，直接读取 `viteDefine.PROJECT_BUILD_TIME` 注入生产 HTML 的 `buildTime` 标记；保留原有时间生成方式和常量名称，补齐全局类型声明。
- 新增 `src/plugins/app.ts`，在 `main.ts` 挂载完成、Naive UI 通知服务就绪后初始化。生产配置启用 `VITE_AUTOMATICALLY_DETECT_UPDATE=Y`，设为 `N` 可关闭。
- 每 3 分钟及页面恢复可见时检测；隐藏页面不发起检测，重复初始化及并发请求去重。通知持续显示并提供“稍后”和“立即刷新”；关闭或稍后至少冷却 3 分钟，随后在下一次检测时再次提醒。
- 请求基于 `VITE_BASE_URL`（以 `/` 结尾），使用时间戳查询参数、`cache: no-store` 和 10 秒超时。网络异常、非成功响应、缺失标记静默跳过。
- 验证：`vue-tsc --noEmit --skipLibCheck` 通过；两次 `/a01/` 子路径生产构建通过，确认每次 HTML 标记与对应 JS 时间一致且两次时间不同。临时隔离脚本验证环境开关、同版本、新版本去重、稍后冷却、关闭、刷新回调、后台暂停与恢复、失败重试、请求去重及卸载清理，全部通过。
- 静态检查：修改代码已格式化；全项目 `vp lint`、`eslint .` 通过，ESLint 仅报告其他文件原有的 5 条警告；`git diff --check` 通过。临时验证脚本及构建产物已清理。
- 限制：隔离脚本使用模拟 DOM 和通知服务，未执行真实浏览器或线上部署验收；服务器/CDN 的缓存与原子发布仍需部署环境保障，多节点版本不一致仍可能反复提醒。不引入 Service Worker 或独立版本服务。

**简化调整（2026-12-07）**：按用户要求保留 3 分钟冷却、初始化去重、请求锁与超时、后台跳过、通知就绪及失败静默处理。参照 Soybean 恢复入口 URL 直接拼接、固定 meta 正则解析、恢复可见时重启定时器；移除启动立即检测、根应用卸载与 HMR 清理及迟到结果状态。初始化去重改为模块级布尔标记；HTML 插件继续直接复用 `PROJECT_BUILD_TIME`。以上调整替代初版的卸载清理和无尾斜杠兼容行为。

本次验证：类型检查、生产构建、`vp lint` 和 `git diff --check` 通过；ESLint 无错误，仍为其他文件的 5 条原有警告。临时内存隔离脚本验证延迟首次检测、重复初始化、后台/恢复可见、相同版本与缺失标记、3 分钟冷却、失败恢复、并发请求去重以及 `/admin/` 子路径拼接，全部通过；未执行真实浏览器验收。
