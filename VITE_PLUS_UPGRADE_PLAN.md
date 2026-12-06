# Vite+ 渐进升级清单

创建日期：2026-12-04

当前项目：`E:\project\vite-vue3-admin-template`
参考项目：`E:\project\soybean-admin`

## 执行约定

- 由用户选择每次开始的升级项，本文档不代表已授权执行全部升级。
- 每次围绕选定项完成实现、验证和结果记录；完成后等待用户选择下一项。
- 实施前重新阅读 Soybean 对应的配置与实现，优先学习其经过实践的组织方式，结合当前项目调整，不直接照搬。
- 保留当前项目的业务功能、环境变量含义和已有编码习惯；跨项改动若属于必要前置条件，先说明依赖关系。
- 每项完成后更新状态、实际改动、验证结果和遗留问题。存在未验证行为时如实记录，不直接标记全部完成。
- 不使用 `codex-auto-review` 模型。

## 当前基线

以下为创建文档时的静态检查结果，尚未执行构建或兼容性测试：

- 已使用 `vp dev`、`vp build`、`vp preview`，`vite.config.ts` 从 `vite-plus` 导入配置 API。
- 本地安装的 Vite+ 为 `1.9.0`，其绑定的 Vite core 为 `8.4.0`；实际实施时重新核对。
- pnpm catalog 使用 `latest`，并通过 override 统一 Vite core。
- lint 使用 `eslint . --fix`，格式化使用 `soy prettier-write`，未配置 Vite+ 的 `lint`、`fmt`、`staged`。
- 有 `jsconfig.json`，没有独立的 Vue 类型检查命令。
- 提交检查仍声明在 `simple-git-hooks` 中，未发现安装 hooks 的生命周期脚本；实际是否生效待核查。
- `.gitignore` 忽略 `pnpm-lock.yaml`；未发现 `.github` CI 工作流。

## 升级目录

建议先处理 01—04，再按需求选择后续项。优先级只是建议，执行顺序由用户决定。

| 编号 | 升级项                         | 建议优先级 | 状态   | 前置说明                 |
| ---- | ------------------------------ | ---------- | ------ | ------------------------ |
| 01   | 接入 Vite+ lint / fmt          | 高         | 已完成 | 构建遗留问题见执行记录   |
| 02   | 建立 Vue / TypeScript 类型检查 | 高         | 已完成 | 验证结果见执行记录       |
| 03   | 接入 Vite+ staged / Git hooks  | 高         | 已完成 | 验证结果见执行记录       |
| 04   | 统一依赖版本与可复现安装       | 高         | 待选择 | 可独立开始               |
| 05   | 统一路径别名与配置组织         | 中         | 已完成 | 验证结果见执行记录       |
| 06   | 审核旧插件及开发 / 构建兼容性  | 中         | 待选择 | 可独立开始               |
| 07   | 完善环境模式和构建诊断开关     | 中         | 待选择 | 可独立开始               |
| 08   | 建立 CI 质量检查               | 中         | 待选择 | 建议在 01、02、04 后落实 |
| 09   | 接入 vp test 核心逻辑测试      | 中         | 待选择 | 可独立开始               |
| 10   | 分析产物并优化加载性能         | 后续       | 待选择 | 建议先完成 06、07        |
| 11   | 按需引入 vp run 任务缓存       | 后续       | 待选择 | 先确认任务与缓存收益     |

## 01 · 接入 Vite+ lint / fmt

**目标**：利用 Oxlint 和 Oxfmt，加快通用检查与格式化，同时保留必要的 Vue、UnoCSS 规则。

**Soybean 参考**：`vite.config.ts` 中的 `lint` / `fmt`、`eslint.config.mjs`、`package.json` 中的 `fmt` / `lint`；重点研究 `@soybeanjs/oxc-config` 与 `@soybeanjs/eslint-config-vue` 的分工。

**实施范围**：

- 对照当前 `@antfu/eslint-config` 规则，评估哪些交给 Oxlint，哪些继续由 ESLint 检查。
- 评估是否采用 Soybean 的共享配置包，核实与当前 Vue、UnoCSS 及编码风格的兼容性。
- 配置 `lint`、`fmt` 及生成文件、第三方代码的忽略范围。
- 统一命令、编辑器保存行为，区分只检查与自动修复。
- 协调 Oxfmt 和 ESLint 格式规则，避免相互覆盖；格式迁移与业务变更分开。

**验收**：只读检查和修复命令均可运行；Vue / TS 文件规则有效；重复运行格式化结果稳定；生成文件不被误改；原有必要规则没有无说明地丢失。

## 02 · 建立 Vue / TypeScript 类型检查

**目标**：在构建之外检查脚本和 Vue 模板中的类型问题。

**Soybean 参考**：`tsconfig.json`、`package.json` 的 `typecheck` 命令、`src/typings`。

**实施范围**：

- 将当前 `jsconfig.json` 的配置整理到合适的 `tsconfig.json`，避免两套配置冲突。
- 补齐 `vue-tsc` 及必要类型依赖，保留当前代码需要的 `.ts` 扩展名导入支持。
- 核对自动导入、组件声明、环境变量和 Node 类型的覆盖范围。
- 核实 TypeScript 与 vue-tsc 的版本兼容性；不因 Soybean 使用 native bridge 就直接替换。
- 增加独立 `typecheck` 命令，处理实际诊断；若范围过大，先记录并协商分批处理范围。

**验收**：类型检查覆盖 Vue 模板和 TS；自动生成声明在干净环境下有明确生成方式；生产构建通过。`vp check` 不直接视作 Vue 模板类型检查的替代品。

## 03 · 接入 Vite+ staged / Git hooks

**目标**：参考 Soybean，在提交时检查暂存文件，并保留提交信息校验。

**Soybean 参考**：`vite.config.ts` 的 `staged`、`.vite-hooks/pre-commit`、`.vite-hooks/commit-msg`、`package.json` 的 `prepare`。

**实施范围**：

- 先检查当前实际启用的 hooks，确认已有行为。
- 增加 `staged` 和项目维护的 hook 文件，评估 `prepare: vp config --no-agent`。
- 保留当前 `soy git-commit-verify` 的提交信息校验能力。
- 验证迁移后再移除多余的 `simple-git-hooks` 配置和依赖。
- 验证 Windows 下的命令、路径及退出码；不为测试创建正式业务提交。

**验收**：暂存检查范围正确；失败能阻止提交；提交信息校验保留；重新安装依赖后 hooks 可按预期恢复；不会同时运行两套 hooks。

## 04 · 统一依赖版本与可复现安装

**目标**：开发环境与 CI 使用一致的依赖解析结果。

**Soybean 参考**：`pnpm-workspace.yaml`、`pnpm-lock.yaml`、`package.json`、`.npmrc`。学习 catalog / override 的组织方式，不直接复制 monorepo 的 hoist 配置或镜像源。

**实施范围**：

- 取消忽略并纳入 `pnpm-lock.yaml`。
- 核对 Vite+ 与其绑定 core 的对应关系，选择明确的版本更新策略。
- 对齐 Node、pnpm 的文档、版本要求和自动化安装方式。
- 审核 `allowBuilds` 与 `minimumReleaseAgeExclude`，保留有依据的例外。

**验收**：冻结锁文件安装成功；插件与 CLI 解析到预期的 Vite core；安装不会意外改写锁文件；构建通过。

## 05 · 统一路径别名与配置组织

**目标**：减少编辑器、类型检查与构建之间的重复配置。

**Soybean 参考**：`vite.config.ts` 的 `resolve.tsconfigPaths`、`tsconfig.json` 的 `paths`、`build/config` 和 `build/plugins`。

**实施范围**：评估用 TS paths 统一 `@` / `~`；验证 SCSS、插件与运行时导入的解析；只清理确已冗余的路径辅助函数，保留有价值的配置拆分。

**验收**：编辑器、类型检查、开发和构建解析一致；SCSS 全局注入正常；已有 `@` / `~` 导入不需批量改写。

## 06 · 审核旧插件及开发 / 构建兼容性

**目标**：确认旧插件在当前 Vite+ 工具链下行为可靠，再决定升级或替换。

**Soybean 参考**：`build/plugins/index.ts`、`build/plugins/unplugin.ts`、`build/plugins/devtools.ts`。Soybean 没有同等业务能力的地方，以本项目实际需求为准。

**重点对象**：`vite-plugin-mock@2.9.8`、`vite-plugin-compression`、`vite-plugin-svg-icons`、进度插件、Vue DevTools。

**实施范围**：验证开发 mock / 热更新 / 生产注入；核查旧 mock 插件内部 esbuild 依赖；检查压缩文件和图标注入；评估 DevTools 的启用边界。按验证结果选择保留、升级或替换，避免仅因版本旧就删除功能。

**验收**：开发、生产构建和预览通过；mock、SVG 图标、自动导入正常；启用生产 mock 时行为明确；压缩产物符合配置。

## 07 · 完善环境模式和构建诊断开关

**目标**：让环境配置和排障行为明确、可控。

**Soybean 参考**：`package.json` 的模式命令、`vite.config.ts` 的 sourcemap / proxy 配置、`build/config/proxy.ts` 和 `time.ts`。

**实施范围**：

- 保留现有 `.env.development` / `.env.production` 语义，评估是否需要额外测试环境；不机械改名为 Soybean 的模式。
- 增加按环境启用的 sourcemap，明确默认值。
- 落实当前仅有类型声明的 `VITE_VISUALIZER`，或明确移除无效开关。
- 核查代理在开发与预览阶段的启用范围，规范构建时间信息。

**验收**：环境变量按模式正确加载；sourcemap 与分析开关实际生效；生产请求地址和资源 base 正确。

## 08 · 建立 CI 质量检查

**目标**：自动执行本地已验证的检查和构建流程。

**Soybean 参考**：`.github/workflows` 的组织方式。其现有 linter 工作流不是本项目必须照搬的 Vite+ CI 方案。

**实施范围**：统一 Node / pnpm 版本；冻结锁文件安装；执行格式检查、lint、Vue 类型检查、生产构建；已有测试接入后加入测试命令。CI 使用只读检查，不自动修改或提交业务代码。

**验收**：工作流配置有效；相关命令本地可复现；任何必要检查失败都会使任务失败。没有远端运行条件时，单独记录远端验证未完成。

## 09 · 接入 vp test 核心逻辑测试

**目标**：使用 Vite+ 自带的 Vitest，为容易回归的逻辑提供保护。

**参考方式**：先核查 Soybean 是否新增可借鉴的测试实践；当前静态对比未发现根级测试命令。工具配置参考本地 Vite+ 文档。

**实施范围**：配置测试入口，优先覆盖权限判断、路由转换、请求处理和纯工具函数；确有组件测试需求时再增加 Vue 测试依赖；避免为简单配置变化编写只重复实现的测试。

**验收**：测试可独立运行，覆盖明确业务边界；必要时添加的 Vitest 依赖与 Vite+ 内置版本一致；不依赖真实后端或不稳定外部服务。

## 10 · 分析产物并优化加载性能

**目标**：针对 Three.js、ECharts、Fabric、Leafer 等实际产物，优化首屏和按需加载。

**Soybean 参考**：路由懒加载、组件按需导入和构建配置；性能结论必须来自本项目测量。

**实施范围**：记录产物与加载基线；检查重型页面的懒加载、库的按需引用和共享依赖；有数据依据后再调整分包。不预设手动分包一定更快。

**验收**：提供同环境下的优化前后数据；首屏资源与重型页面加载符合预期；核心图表、地图和编辑器功能无回归。

## 11 · 按需引入 vp run 任务缓存

**目标**：在任务具备明确输入输出时，减少重复执行成本。

**参考方式**：以当前 Vite+ 的 `run` / cache 文档为准；当前 Soybean 根配置未提供可直接复用的任务缓存方案。

**实施范围**：先评估构建、类型检查或生成任务的耗时与缓存收益；明确源码、环境变量、配置和产物的缓存边界；收益不明显则保留简单脚本，不引入额外配置。

**验收**：重复执行可命中缓存；修改源码、相关环境变量或配置后正确失效；产物完整；不能复用过期结果。

## 执行记录

### 01 / 接入 Vite+ lint / fmt

- 状态：已接入；构建兼容性遗留问题未处理。
- 用户要求：尽量参考 `E:\project\soybean-admin`，减少项目自定义。
- 更新日期：2026-12-04。
- 参考：Soybean 的 `vite.config.ts`、`eslint.config.mjs`、`package.json`。

最终配置：

- 按用户要求移除独立的忽略配置文件，忽略列表直接写入 `vite.config.ts` 和 `eslint.config.js`。

- 使用相同的 `@soybeanjs/oxc-config@0.2.7` 和 `@soybeanjs/eslint-config-vue@0.1.1`，移除 Antfu。
- 直接沿用共享 lint 规则与 fmt 导入排序，已删除自定义排序函数、console 规则、额外多词组件名规则。之前记录中的排序算法和 console 覆盖已撤销。
- lint 直接沿用 Soybean 共享配置；fmt 沿用共享配置及项目忽略范围，将有初始化顺序要求的 `useLeaflet.ts` 加入格式忽略，保留原始导入顺序。
- ESLint 额外保留 UnoCSS 检查、primitive 组件名称例外，以及经验证避免 Vue 排版往复改写所需的格式兼容配置。
- `lint` 和 `fmt` 命令与 Soybean 一致；保留 `lint:check`、`fmt:check` 等便利命令。
- TypeScript 维持兼容 Vue ESLint parser 的 6.0.3。本项未接入类型检查或 Git hooks。
- 先前格式迁移与少量等价 lint 修复保留；业务 API 不在本项升级。

验证与限制：

- `pnpm run lint:check` 通过，0 errors，5 条 Vue 警告（4 条 prop 默认值、1 条未使用属性）。
- `pnpm run fmt` / `pnpm run fmt:check` 通过。最终 SHA-256 对比验证：重复格式化与完整修复均无变化，只读检查不写文件，第三方及生成文件未被改动。
- 先前对 TS、Vue、UnoCSS 的规则探针已通过并移除。
- 先前生产构建报告 Fabric / TresJS 缺失导出；本次未迁移这些业务 API，不声称构建通过。
- VS Code 实际保存尚未手动验证。
- 类型检查、hooks、依赖可复现安装和 CI 仍属于后续升级项。

### 02 / 建立 Vue / TypeScript 类型检查

- 状态：已完成类型检查接入、诊断修复和生产构建验证；页面交互仍需人工回归。
- 更新日期：2026-12-06。
- 参考：`E:\project\soybean-admin` 的 `tsconfig.json`、`package.json` 和声明文件。
- 用户要求：尽量与 Soybean 一致；`include` 在其原有写法上追加 JS 支持，保留现有声明目录，不增加多套配置。

最终配置：

- 将 `jsconfig.json` 迁移为唯一的 `tsconfig.json`；保留 `@` / `~` 路径配置。
- `include` 为 `["./**/*.ts", "./**/*.tsx", "./**/*.vue", "./**/*.js", "./**/*.jsx"]`，覆盖根目录 `typings`、构建配置和 mock。
- 沿用 Soybean 的 `types`、`strict`、`noUnusedLocals: false` 和 `skipLibCheck`；额外开启 `allowJs`、关闭 `checkJs`，保留 `allowImportingTsExtensions`，显式设置 `noEmit`。
- 增加与 Soybean 一致的 `typecheck: vue-tsc --noEmit --skipLibCheck`，采用相同的 `vue-tsc@3.3.14`。保留标准 `typescript@6.0.3`，未替换为 native bridge。
- 补齐 Node、Three.js、D3、Lodash、qs、crypto-js 类型依赖；Three.js 类型与当前 `0.187` 版本对齐。
- 为缺少发布声明的 `unocss-preset-unit-to-vw` 增加精确参数声明；SVG 插件的 `client.d.ts` 未通过包的 exports 暴露，直接声明实际使用的 `virtual:svg-icons-register` 副作用模块。
- 按用户要求保留 `typings/components.d.ts` 和 `typings/auto-imports.d.ts` 的 Git 忽略。两份文件仍由原插件生成，并被 lint / fmt 忽略，不引入新的生成脚本。首次检出时先运行 `pnpm dev` 并访问应用，或运行 `pnpm build`，生成声明后再执行类型检查。
- 修正菜单子节点递归类型、路由组件类型收窄、缓存读取返回类型和 Leafer 参数类型。
- 处理阻断验收的现有 TresJS / Fabric API 差异：使用 `useLoop` 和当前指针事件类型、显式异步加载纹理、将帧率统计绑定到 Canvas 事件；更新 Fabric 导入、图片加载及缩放点写法。未调整相关依赖版本。
- 按用户最终确认，lint 沿用 Soybean 共享配置，仅增加 `src/plugins/leaflet/**` 和 `src/assets/js/langs/**` 两项第三方代码忽略；不重复添加生成声明文件，`useLeaflet.ts` 继续参与 lint。
- fmt 沿用 Soybean 共享配置加直接忽略列表，不合并额外数组、不使用 fmt overrides；将 `useLeaflet.ts` 加入格式忽略以保留插件初始化顺序，该文件仍参与 lint 和类型检查。
- README 增加类型检查命令、JS 混用说明和生成声明的维护方式。

验证与限制：

- `pnpm run typecheck` 通过，覆盖 Vue 模板及 TS；TS 错误、Vue 模板错误、TS 错误使用 JS 导出的临时探针均产生预期诊断，普通 JS 隐式参数未开启严格检查。探针已删除。
- `pnpm run lint:check` 通过，0 errors，保留原有 5 条 Vue 警告；第三方 Leaflet 源码和语言包由 Oxlint 的两项忽略排除。
- `pnpm run fmt:check` 通过。
- `pnpm run build` 通过，先前 Fabric / TresJS 缺失导出的构建阻断已修复。
- 保留依赖安装报告的 `mkdist@1.6.0` 对旧版 `vue-tsc` 的 peer 范围警告；该依赖来自现有工具链，当前 typecheck / lint / build 未受影响，不通过 override 隐藏警告。
- 未进行删除 node_modules 后的全新安装；首次检出时需先通过上述开发或构建流程生成声明。冻结安装和锁文件入库仍属于第 04 项。
- 未进行浏览器交互回归，尤其是 TresJS 地图动画、悬停效果和 Fabric / Leafer 选座页面，不把构建成功视作视觉验证。

### 05 / 统一路径别名与配置组织

- 状态：已完成。
- 更新日期：2026-12-06。
- 参考：`E:\project\soybean-admin` 的 `vite.config.ts`、`tsconfig.json`。
- 按用户要求做小范围调整，沿用现有目录组织，不增加依赖或额外配置文件。

实际改动：

- 将 Vite 中手写的 `resolve.alias` 替换为与 Soybean 一致的 `resolve.tsconfigPaths: true`，统一读取 `tsconfig.json` 的 `@/*`、`~/*`。
- 删除 `vite.config.ts` 中不再使用的 `getRootPath`、`getSrcPath` 导入和变量。
- 保留 `build/utils` 的路径工具：两个图标插件仍使用 `getSrcPath`，其内部仍依赖 `getRootPath`。不调整 `build/config`、`build/plugins` 的现有拆分。
- 不修改业务导入写法、SCSS 全局注入、环境变量或第 01 / 02 项配置。

验证：

- `pnpm run typecheck` 通过。
- `pnpm run build` 通过，现有 Vue、JS 导入和 SCSS 全局样式正常构建。
- `pnpm run lint:check` 通过，保留原有 5 条 Vue 警告；`pnpm run fmt:check` 通过。
- Vite 开发模式中间件验证通过：`@/config/index.ts`、`~/package.json`、`@/plugins/leaflet/leaflet-marker.js` 均解析到预期文件。
- 开发模式下 `App.vue`、其 SCSS 样式、`useLeaflet.ts` 转换成功；SVG 注册模块和本地 `logo` 图标模块解析、加载成功。
- 临时验证脚本在检查后删除；未进行编辑器跳转或浏览器页面交互的人工验证。

### 03 / 接入 Vite+ staged / Git hooks

- 状态：已完成。
- 更新日期：2026-12-06。
- 参考：`E:\project\soybean-admin` 的 staged、`.vite-hooks/pre-commit`、`.vite-hooks/commit-msg` 和 prepare 脚本。

实际改动：

- 沿用 Soybean 的 `staged: { '*': 'vp check --fix' }`，提交时检查并修复暂存文件。
- 新增 `.vite-hooks/pre-commit`，内容为 `vp staged`；新增 `.vite-hooks/commit-msg`，保留本项目的 `pnpm soy git-commit-verify`。
- 新增与 Soybean 相同的 `prepare: vp config --no-agent`，安装生成的调度器位于 `.vite-hooks/_`，本地 `core.hooksPath` 指向该目录。生成目录由其自身的 `.gitignore` 忽略，不提交。
- `.gitattributes` 明确两份项目 hooks 使用 LF，避免 Windows 换行影响 shell 执行。
- 新 hooks 验证通过后，移除 `simple-git-hooks` 依赖、package 配置、对应 allowBuilds 项及 `.git/hooks` 中两份旧生成脚本，避免恢复旧逻辑。
- Vite+ staged 要求 Git >= 2.32 和 Node 22.22.1+ / 24.11+；调整 Node 22 的最低要求。用户授权后，将本机 Git 从 2.18.0 升级到 2.56.1，使用官方安装包并核对 Microsoft winget 清单中的 SHA-256。
- 与 Soybean 保持一致，暂存检查只运行 `vp check --fix`；Vue ESLint 与完整 Vue 类型检查仍通过独立命令执行，不将它们悄悄加入提交步骤。

验证与限制：

- `vp hooks status` 确认新调度器启用，两份项目 hooks 可见；旧 hooks 不再存在。
- 通过实际调度器验证暂存文件的格式修复、带空格文件名、未暂存文件保持不变、部分暂存修改保护。
- 错误代码使 pre-commit 返回失败，暂存内容得到保留；合法提交信息通过，非法信息使 commit-msg 返回失败。
- 暂存区为空时 `vp staged` 正常退出；测试清理后恢复原暂存区和工作区，没有创建测试提交。
- `pnpm run typecheck`、`pnpm run build`、`pnpm run fmt:check` 均通过；`pnpm run lint:check` 通过并保留原有 5 条 Vue 警告。
- 在临时 Git 仓库使用本地链接的 Vite+ 验证首次安装自动执行 prepare，并生成有效调度器；重复执行 `pnpm run prepare` 可恢复调度器，不修改代理指令。
- pnpm 的无依赖变化安装可能跳过 prepare，因此 README 明确用 `pnpm run prepare` 手动恢复。主项目强制离线重装曾遇到包目录并发替换错误，随后普通离线安装通过；该问题保留供第 04 项核查，不据此声称完整干净安装已验证。
- 保留原有 Vue 警告和依赖 peer 警告，不扩展本项范围修复。
