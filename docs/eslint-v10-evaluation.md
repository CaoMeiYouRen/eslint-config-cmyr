# ESLint v10 升级评估

更新时间：2026-12-20（历史评估：2026-11-22、2026-12-05、2026-12-06、2026-12-18）

> 2026-12-17 已决定按 v3.0.0 实施本方案；2026-12-18 补充 `@stylistic/eslint-plugin` v6 升级决策。以下历史评估保留用于记录背景。

## 结论

当前仓库不建议直接把 `eslint` 和 `@eslint/js` 升级到 v10 并发布到主线。配置格式本身已经兼容，但仍有三类边界需要按 major 版本处理：

1. `eslint-plugin-react` 与 `eslint-plugin-import` 的稳定版仍未声明支持 ESLint v10。
2. ESLint v10 提高了 Node.js 最低版本，当前 `engines.node >=18` 需要同步调整。
3. `eslint:recommended` 在 v10 中新增规则，升级会直接影响使用方项目。

其中 React 入口存在确定的运行时崩溃；非 React 入口在实测中可以运行，但依赖声明仍不被插件官方支持。

## 实测结果（2026-11-22）

在临时副本中安装以下版本进行验证：

1. `eslint@10.15.0`
2. `@eslint/js@10.0.1`
3. `@stylistic/eslint-plugin@5.10.0`
4. `typescript-eslint@8.73.0`
5. `eslint-plugin-vue@10.12.1`
6. `vue-eslint-parser@10.4.2`

结果：

1. 通过：`test:js`、`test:ts`、`test:strict`、`test:browser`、`test:vue`、`test:vue:strict`、`test:nuxt`、`test:nuxt:strict`、`lint`、`build`。
2. 失败：`test:tsx`、`test:react:strict`，报错 `TypeError: Error while loading rule 'react/display-name': contextOrFilename.getFilename is not a function`。
3. 将 React 版本探测从 `settings.react.version: 'detect'` 改为固定版本后，React 两个入口也能通过。这说明崩溃点是 `eslint-plugin-react@7.37.5` 的版本探测逻辑，但该插件仍未声明支持 v10，不能视为正式兼容。
4. `eslint-plugin-import@2.32.0` 在当前配置使用的规则下可以运行；但其 `import/order` 的注释与换行处理路径仍调用 v10 已移除的 `sourceCode.getTokenOrCommentBefore/After`，启用相关选项时存在崩溃风险。

## 依赖支持状态

已核对当前仓库使用到的主要依赖：

1. `typescript-eslint`：`>=8.70.0` 声明支持 ESLint v10。
2. `eslint-plugin-vue`：`>=10.11.1` 声明支持 ESLint v10。
3. `vue-eslint-parser`：`>=10.3.0` 声明支持 ESLint v10。
4. `@stylistic/eslint-plugin`：`>=5.10.0` 声明支持 ESLint v10；继续使用 v5 即可，不需要升级到 v6。v6 会与 `eslint-plugin-vue` 的 peer 范围冲突，并产生规则弃用提示。
5. `eslint-plugin-import@2.32.0`：peerDependencies 仍只声明支持到 ESLint v9。
6. `eslint-plugin-react@7.37.5`：peerDependencies 仍只声明支持到 ESLint v9.7。

由于当前配置明确使用了 `eslint-plugin-import` 和 `eslint-plugin-react`，这两个包是正式升级 ESLint v10 的主要阻塞项。

## Node.js 支持范围

ESLint v10 仅支持以下 Node.js 范围：

1. `^20.19.0`
2. `^22.13.0`
3. `>=24`

当前仓库的 `package.json` 仍声明 `node >=18`。如果升级到 ESLint v10，需要同步上调包的 Node.js 支持范围，否则文档、元数据与真实运行要求会不一致。

## `eslint:recommended` 的变更

当前默认配置继承了 `@eslint/js` 的 `recommended` 配置。ESLint v10 迁移文档指出，`eslint:recommended` 新增了以下规则：

1. `no-unassigned-vars`
2. `no-useless-assignment`
3. `preserve-caught-error`

当前仓库没有对这三条规则做统一覆盖，因此一旦升级，使用方项目与仓库测试样例都可能出现新的 lint 报告。这属于配置行为变化，不应按普通 patch/minor 处理。仓库自身的 `lint` 在实测中未因这三条规则报错，但使用方项目无法保证。

## 当前建议

### 维持现状

短期内继续保持：

1. `eslint` 维持 v9。
2. `@eslint/js` 维持 v9。
3. 文档继续宣称支持 ESLint v9+ 的 Flat Config。

### 正式升级时的工作项

决定支持 ESLint v10 时，建议按 major 版本发布，并完成：

1. 将 `eslint`、`@eslint/js` 升级到 v10，`engines.node` 调整为 `^20.19.0 || ^22.13.0 || >=24`。
2. 将 `peerDependencies.eslint` 调整为 `^9.0.0 || ^10.0.0`（双支持）或 `^10.0.0`（只支持 v10）。
3. 将 `typescript-eslint` 提升到 `^8.73.0`，`vue-eslint-parser` 提升到 `^10.4.2`，`eslint-plugin-vue` 提升到 `^10.12.1`。
4. `@stylistic/eslint-plugin` 保持 `^5.10.0`，不要升级到 v6。
5. 明确处理 `eslint:recommended` 新增规则，避免使用方项目被动产生大量新报告。
6. React 入口等待 `eslint-plugin-react` 发布支持 v10 的版本；在此之前不要把 React 入口标记为支持 v10。若必须提前支持，需要固定 `settings.react.version`，并明确标注为临时方案。
7. `eslint-plugin-import` 等待支持 v10 的稳定版发布；或评估迁移到 `eslint-plugin-import-x`，但这是一次独立的破坏性变更。

## 插件替代方案调研（2026-12-05 补充）

### 现状复核

| 依赖 | 当前锁定 | 最新版 | 最近发布 | ESLint v10 支持 |
| --- | --- | --- | --- | --- |
| `eslint-plugin-import` | 2.32.0 | 2.32.0 | 2025-06-20 | 否，master 已声明 `^10` 但尚未发版 |
| `eslint-plugin-react` | 7.37.5 | 7.37.5 | 2025-04-03 | 否，v10 兼容 PR 仍未合并 |
| `eslint-plugin-import-x` | - | 4.19.0 | 2026-12-04 | 是，peer 声明支持 ESLint 8.57/9/10 |
| `@eslint-react/eslint-plugin` | - | 5.30.8 | 2026-12-02 | 是，peer 声明 `eslint: "*"` |
| `eslint-plugin-import-lite` | - | 0.6.0 | 2026-03-19 | 是，但规则集很小 |

补充事实：

1. `eslint-plugin-import` 仓库 master 的 `peerDependencies.eslint` 已包含 `^10`，v10 兼容修复已合并，但最近一次正式发布仍是 2025-06-20 的 2.32.0；仓库仍有 `Cut new release` 的未关闭 issue。
2. `eslint-plugin-react` 仓库仍有多个 v10 兼容 PR 未合并，其中 `fix: complete ESLint 10 compatibility` 在 2026-12-04 仍有更新，但没有正式发布。
3. 两个旧插件在 ESLint 10 上不是“只差 peer 声明”，而是存在确定性运行时崩溃，见下节实测。
4. `@stylistic/eslint-plugin@5.10.0` 已声明支持 ESLint v10，继续使用 v5 即可；v6 需要 `eslint-plugin-vue >= 10.13` 才不冲突，当前锁定 10.12.1 时维持 v5 的建议仍然成立。

### 实测结果（2026-12-05）

在独立临时工程中使用 `eslint@10.16.0` 验证：

1. `eslint-plugin-import@2.32.0`：启用 `import/no-default-export` 时崩溃，报错 `Cannot use 'in' operator to search for 'sourceType' in undefined`。默认推荐规则下可能不触发，但不能视为兼容。
2. `eslint-plugin-react@7.37.5`：启用 `react/forward-ref-uses-ref` 时崩溃，报错 `context.getSourceCode is not a function`；基础 `recommended` 规则可以运行，但 `settings.react.version: 'detect'` 仍可能触发 `getFilename` 崩溃。
3. `eslint-plugin-import-x@4.19.0`：在 ESLint 10 下正常运行；使用 `flatConfigs.typescript` 时需要额外安装 `eslint-import-resolver-typescript`。
4. `@eslint-react/eslint-plugin@5.30.8`：在 ESLint 10 下可正常运行 JSX/TSX，规则能够实际触发。

### 替代方案评估

#### eslint-plugin-import-x

结论：是 `eslint-plugin-import` 最合适的替代品。

1. 规则数量 52 条，对比 `eslint-plugin-import` 的 46 条，仅缺少 `enforce-node-protocol-usage`；本仓库当前未使用该规则。
2. 提供 `flatConfigs.recommended` 与 `flatConfigs.typescript`，与本仓库现有接法基本对应。
3. 规则前缀为 `import-x/`，使用方如果覆盖过 `import/order` 等规则，需要同步改为 `import-x/order`，属于破坏性变更。
4. 使用 `flatConfigs.typescript` 时需要增加 `eslint-import-resolver-typescript` 依赖；也可以改写 resolver 设置，但建议直接补齐依赖。
5. 维护活跃，2026-12-04 刚发布 4.19.0，明确声明支持 ESLint v10。

#### @eslint-react/eslint-plugin

结论：是当前唯一成熟且明确支持 ESLint v10 的 React 规则集替代，但不是 `eslint-plugin-react` 的无损替代。

1. 规则数量 141 条，规则名称与 `eslint-plugin-react` 完全不同，不能直接替换规则名。
2. 提供 `recommended`、`recommended-typescript`、`strict` 等 flat config，支持 JSX/TSX。
3. 要求 Node.js `>= 20.19.0`，且 `typescript` 是必需 peer；如果本包继续声明 `engines.node >=18`，不能直接引入。
4. 没有 `react/prop-types` 对应规则；TypeScript 项目通常也不需要该规则，但会改变纯 JS React 项目的检查行为。
5. 与 ESLint 10 的 Node.js 最低版本一致，因此适合放在 v10 大版本线，而不是继续兼容 Node 18 的 v2 线。
6. 维护活跃，2026-12-02 发布 5.30.8。

#### eslint-plugin-import-lite

结论：不适合本仓库。

1. 只有 9 条规则，且没有 `import/order`。
2. 本仓库启用了 `import/order`，迁移后会直接丢失该能力。
3. 适合只想要少量 import 校验的轻量配置，不适合作为当前配置的等价替代。

### 复核后的建议

> 2026-12-06 已决定先在 2.x 线完成 `import-x` 替换，React 与 ESLint 9 保持不变；见文末《实施决策》。

1. 将 ESLint v10 支持放到下一个 major（v3）处理，不直接升级主线；v2 继续服务 ESLint 9。
2. v3 中把 `eslint-plugin-import` 替换为 `eslint-plugin-import-x`，并补充 `eslint-import-resolver-typescript`。
3. React 入口有两种选择：
   - 优先保证 v10 可用：切换到 `@eslint-react/eslint-plugin`，接受规则名与规则集变化，移除 `react/prop-types`，按 major 发布。
   - 优先保证现有 React 规则语义：等待 `eslint-plugin-react` 发布 v10 兼容版本；在此期间 React 入口不宣称支持 v10。
4. 正式迁移前先开 PoC 分支，用全部现有测试入口在 ESLint 10 下跑通，并对比 React 规则输出差异。
5. 不通过 `peerDependencyRules` 或 git 依赖绕过兼容性检查；这会把不确定性留给使用方。

## 下游项目抽查（2026-12-06）

抽查 13 个使用 `eslint-config-cmyr` 的下游仓库，均未直接依赖 `eslint-plugin-import`，因此从依赖中移除它不会破坏下游的 `package.json`。其中 3 个仓库存在 `import/*` 规则名引用，需要在升级时处理：

| 仓库 | 位置 | 现状 | 升级后影响 | 处理 |
| --- | --- | --- | --- | --- |
| `rss-impact-server` | `src/main.ts:1` | `eslint-disable-next-line import/order` | 报错 `Definition for rule 'import/order' was not found`，`--fix` 不会删除注释 | 改为 `import-x/order` 或删除注释 |
| `momei` | `server/utils/ai/index.test.ts:88` | `eslint-disable-next-line import/order` | 同上 | 改为 `import-x/order` 或删除注释 |
| `rss-to-memos-sync` | `eslint.config.js` | `'import/order': 0` | 旧规则被忽略，`import-x/order` 仍启用（warn），`--fix` 会重排导入 | 如需继续禁用，改为 `'import-x/order': 0` |

其他抽查结论：

1. `caomei-ui` 与 `hono-template` 已使用 ESLint 10；`caomei-ui` 记录过 `import/order` 在 ESLint 10 下崩溃（`sourceCode.getTokenOrCommentBefore is not a function`），替换为 `import-x` 后可消除该风险。
2. `cmyr-template-cli` 生成的模板只引用 `eslint-config-cmyr`，不写 `import/*` 覆盖，新增项目无影响。
3. `uni-vite2-template` 仍锁定 `eslint-config-cmyr@2.0.1`，升级到新版本前不受影响。
4. 规则名前缀变更的主要影响面是 `eslint-disable` 注释和自定义 `import/*` 覆盖；README 的升级说明需要明确这两类迁移。

## 实施决策（2026-12-06）

1. 在 2.x 线先将 `eslint-plugin-import` 替换为 `eslint-plugin-import-x`，ESLint 保持 v9，React 入口保持 `eslint-plugin-react`。
2. 本次变更按 `feat` 发布 minor。
3. ESLint v10 大版本后续只处理 `eslint`、`@eslint/js`、Node engines 与 React 方案。
4. 下游迁移点见上一节；使用方需要同步检查 `import/*` 规则覆盖与 `eslint-disable` 注释。

## 实施决策（2026-12-17）

决定在下一个 major（v3.0.0）完成以下三方面变更，并先在 `beta` 分支发布预发布版本验证，正式发布前需经用户确认：

### 1. 基线与 ESM-only

1. `engines.node` 调整为 `^22.13.0 || >=24`，不再支持已 EOL 的 Node 20（ESLint 10 官方支持范围为 `^20.19.0 || ^22.13.0 || >=24`）。
2. `peerDependencies.eslint` 调整为 `^10.0.0`；升级 `eslint@^10.17.0`、`@eslint/js@^10.0.1`、`typescript-eslint@^8.76.0`、`eslint-plugin-vue@^10.13.0`、`vue-eslint-parser@^10.5.1`、`eslint-plugin-import-x@^4.20.3`；`@stylistic/eslint-plugin` 升级到 `^6.1.0`（2026-12-18 补充决策，详见文末）。
3. 全部入口改为 ESM-only：移除 `exports` 中所有 `require` 条件，删除 `dist` CJS 产物链路（`tsdown.config.ts`、`tsdown` 依赖、`build` 脚本、工作流构建步骤）。
4. 影响评估：本地抽查 39 个带 ESLint 配置的下游仓库，全部使用 ESM `import`，无 `require('eslint-config-cmyr...')` 使用方；外部 `eslint.config.cjs` 使用方需迁移到 ESM 配置。
5. ESM-only 同时消除了 `@eslint-react/eslint-plugin` 作为 ESM-only 包无法被 CJS 产物 `require` 的问题（临时 PoC 中 `dist/react.cjs` 报 `ERR_PACKAGE_PATH_NOT_EXPORTED`）。

### 2. React 插件迁移

1. React 默认入口改用 `@eslint-react/eslint-plugin@^5.30.9` 的 `recommended-typescript` 预设，移除 `eslint-plugin-react`、`settings.react.version`、`jsx-runtime` 与 `react/prop-types`。
2. 在 `react.js` 显式启用 `@eslint-react/dom-no-unsafe-target-blank`（error 级别），补回旧 `react/jsx-no-target-blank` 的安全检查。
3. `react-strict.js` 额外启用 `@eslint-react/eslint-plugin` 的 `strict-type-checked` 预设，提供类型感知的严格 React 规则。
4. 下游 `react-vite-template` 升级 `eslint-plugin-react-hooks` 到 `^7.1.1`，改用 `reactHooks.configs.flat['recommended-latest']`，并通过 `eslintReact.configs['disable-conflict-eslint-plugin-react-hooks']` 关闭与 `@eslint-react` 重叠的 `react-hooks/*` 规则。
5. `@eslint-react` 的 `recommended-typescript` 预设启用 65 条规则，`react/strict` 的 `strict-type-checked` 预设启用 75 条规则；不保留已不适用的 `jsx-uses-vars`、`jsx-uses-react`、`react-in-jsx-scope` 与 `react/prop-types`。

### 3. 规则取舍

1. `@eslint/js@10` 推荐规则新增的 `no-unassigned-vars` 保持启用；`no-useless-assignment`、`preserve-caught-error` 因下游存量项目命中较多，默认关闭以减少迁移成本，可在项目配置中显式开启（2026-12-18 兼容性抽查后调整）。
2. React 规则采用 `@eslint-react` 预设作为基线；除显式启用 `dom-no-unsafe-target-blank` 与 strict 预设外，暂不逐条禁用兼容预设中的规则；后续按实际告警噪音调整。
3. 下游项目的 hooks 冲突规则由使用方通过 `disable-conflict-eslint-plugin-react-hooks` 处理，不写入本包默认配置，避免在未安装 `eslint-plugin-react-hooks` 的项目中引用不存在的规则。

### 4. 验证与发布

1. 在 `beta` 分支实现，运行 `pnpm run lint`、`pnpm run test` 与目标包入口导入冒烟；补充真实 JSX/TSX 样例覆盖 React 默认与 strict 入口。
2. 发布前验证 `pnpm pack` 产物不依赖 `dist`，ESM 各入口可加载且 `require` 入口按预期不可用。
3. 先发布 `beta` 预发布版本，用户确认后再进入正式发布与 `react-vite-template` 下游升级。

### 5. `@stylistic/eslint-plugin` v6 升级决策（2026-12-18）

在 3.0.0-beta.1 基础上验证 `@stylistic/eslint-plugin@6.1.0`，决定在 v3 beta 线升级到 `^6.1.0`：

1. 依赖兼容性：v6 要求 Node.js `^20.19.0 || ^22.13.0 || >=24`，peer 为 `eslint ^9 || ^10`，与当前 v3 的 Node.js/ESLint 基线一致；`eslint-plugin-vue@10.13.0` 的 peer 范围已包含 `^6.0.0`，不再存在旧评估中 v5 与 vue 10.12.1 的冲突。`oxlint` 是可选 peer，无需安装。
2. 规则变化：v6 移除 `jsx-indent`、`jsx-props-no-multi-spaces`、`jsx-sort-props`，本仓库未引用这些规则；`array-bracket-spacing` 与 `object-curly-spacing` 自 6.0.0 起弃用并由 `list-style` 取代。`customize()` 默认启用 `@stylistic/list-style`（warn），同时覆盖括号内空格与换行一致性；`index.js` 中原有 `no-else-return` 数组排版会新增一条 `list-style` warning，已同步调整格式。`jsx-shorthand-boolean`、`jsx-shorthand-fragment` 为新规则但不在 `customize` 默认预设中，暂不启用。
3. 实测结果：临时副本中 `pnpm run test` 全部入口通过、`eslint .` 0 error、`tsc --noEmit` 通过；`electron-vite-template`、`nuxt-latest-template`、`react-vite-template` 三个试点使用相同配置对比 v5/v6，错误/warning 数量一致；针对试点 24 个文件（含 5 个 `.vue`）单独扫描 `list-style` 无新增 warning。
4. Vue/Nuxt 说明：`eslint-plugin-vue@10.13.0` 仍通过 `@stylistic` 的 `array-bracket-spacing` 与 `object-curly-spacing` 包装 `vue/*` 规则，因此每次 lint Vue/Nuxt 文件时 stderr 会输出两条 `@stylistic/eslint-plugin` 弃用提示；不影响规则结果与退出码，待 `eslint-plugin-vue` 迁移到 `list-style` 后自然消失。
5. 文档与迁移：README 已补充 v6 的 `list-style` warning 行为、旧间距规则弃用及 Vue/Nuxt 提示说明；下游如有 `--max-warnings 0`，升级后应运行 `eslint --fix` 并复核格式。

### 6. 下游兼容性扩展抽查与默认规则调整（2026-12-18）

扩展抽查 13 个主力项目和 6 个模板候选（临时副本升级至 `3.0.0-beta.2`，未修改主力项目）：

1. 主力项目中仅 `push-all-in-one` 直接通过；`cmyr-skills-agents` 收紧全局 `brace-expansion` override 后通过。
2. `import-x/named` 在 TypeScript 纯类型导入上出现大量误报（影响 `rss-impact-server`、`rsshub-never-die`、`push-all-in-cloud`、`tinyfish-mcp`、`sharp-cloud-uploader`、`rss-impact-web` 等项目）；决定在 `index.js` 中默认关闭 `import-x/named`，对齐旧 `eslint-plugin-import` typescript 预设行为。
3. `@eslint/js@10` 的 `no-useless-assignment` 与 `preserve-caught-error` 在主力项目产生大量新增错误；决定默认关闭这两条规则，`no-unassigned-vars` 保持启用。`@stylistic/list-style` 在大型项目产生数百条 warning 与较大格式化 diff；决定默认关闭，需要时可显式开启（旧的 `array-bracket-spacing` / `object-curly-spacing` 在 v6 已弃用，默认不再检查这两类括号间距）。
4. 下游兼容问题：
   - 全局 `minimatch` / `brace-expansion` override 会破坏 `eslint-plugin-import-x` 加载，由下游改为按大版本限定 override；
   - 直接依赖 `typescript-eslint` 的项目需对齐 `^8.76.0`，否则会出现插件重复注册；
   - 相关说明已写入 `docs/v2-to-v3.md`。
5. Vue/Nuxt 项目仍会因 `eslint-plugin-vue@10.13.0` 输出两条 `@stylistic` 弃用提示，退出码不受影响；保持文档说明。
6. 抽查并实际升级 5 个模板：`electron-vite-template`、`nuxt-latest-template`、`react-vite-template`、`nest-template`、`tauri-template`（lint/build 通过，后续已提交推送）；`hono-template` 当时暂未升级（存在 `import-x/named` 误报，待规则默认关闭后的版本验证）。

### 7. 试点项目收口与 3.0.0 发布评估（2026-12-20）

在 `3.0.0-beta.4` 发布后，5 个模板与第二批 9 个主力试点项目均已完成实际升级和推送验证：

1. 模板项目：`electron-vite-template`、`nuxt-latest-template`、`react-vite-template`、`nest-template`、`tauri-template` 均升级到 `3.0.0-beta.4`，lint/build 与推送 CI 通过。
2. 主力项目：`rss-impact-server`、`rss-impact-web`、`push-all-in-one`、`push-all-in-cloud`、`rsshub-never-die`、`momei`、`caomei-ui`、`dependfix`、`caomei-todo` 均升级到 `3.0.0-beta.4` 并推送；全部 lint 通过（0 error，warning 保持在各自仓库门限内），推送触发的 CI 工作流通过。
3. 试点中完成的下游适配：
   - `rss-impact-server`：将 `src/main.ts` 中的 `import/order` 注释改为 `import-x/order`。
   - `rss-impact-web`、`push-all-in-cloud`：收紧全局 `minimatch` / `brace-expansion` override 的作用范围（限定大版本）。
   - `momei`、`dependfix`：将直接依赖的 `typescript-eslint` 对齐到 `^8.76.0`；`dependfix` 同步修复升级后新增的 lint 告警。
   - `caomei-ui`：调整 2 处类型别名的 `@stylistic/operator-linebreak` 换行，在 `--max-warnings 0` 下通过。
   - `dependfix`：大型 TypeScript / Nuxt 单仓的全量 lint 在 Node.js 默认 4GB 堆上限下 OOM；在根与 platform 的 lint 脚本中统一设置 `NODE_OPTIONS=--max-old-space-size=8192` 后通过，相关说明已补充到 `docs/v2-to-v3.md`。
4. Vue / Nuxt 试点仍会输出 `eslint-plugin-vue@10.13.0` 触发的两条 `@stylistic` 弃用提示，不影响退出码；保持文档说明。
5. 发布包核验：`npm pack --dry-run` 产物包含 14 个入口文件且不依赖 `dist`；`require('eslint-config-cmyr')` 按预期返回 `ERR_PACKAGE_PATH_NOT_EXPORTED`。
6. 评估结论：`3.0.0-beta.4` 在 9 个主力项目与 5 个模板项目上验证通过，未发现阻塞发布的配置缺陷，可进入 `3.0.0` 正式发布流程；`hono-template` 与其余 `2.x` 项目可作为正式版发布后的迁移对象，不阻塞本次发布。
