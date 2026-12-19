# 从 2.x 升级到 3.x

3.0.0 是破坏性大版本。本文汇总升级时的迁移步骤与注意事项；完整提交差异见 [CHANGELOG.md](../CHANGELOG.md)。

## 运行环境与模块格式

1. 要求 Node.js `^22.13.0 || >=24` 与 ESLint 10（`peerDependencies.eslint` 为 `^10.0.0`）。
2. 本包改为 ESM-only：
   - `exports` 已移除全部 `require` 条件。
   - `eslint.config.cjs` 请改为 `eslint.config.mjs`，或在 `"type": "module"` 项目中使用 ESM 的 `eslint.config.js`。
   - 外部通过 CommonJS `require('eslint-config-cmyr')` 加载配置的脚本需改为动态 `import()` 或 ESM。

## import 插件迁移（自 2.4.0 起）

自 2.4.0 起，内置 import 插件由 `eslint-plugin-import` 替换为 `eslint-plugin-import-x`；从更早的 2.x 版本升级到 3.x 时同样需要处理：

1. 如果项目只是为本配置安装过 `eslint-plugin-import`，且没有其他配置使用 `import/*` 规则，可以从 `devDependencies` 中移除。
2. 自定义规则覆盖需要改用 `import-x/*`，例如 `import-x/order`。
3. `eslint-disable` 注释中的 `import/*` 也需要同步改为 `import-x/*`，否则会报 `Definition for rule ... was not found`。
4. 不需要手动安装 `eslint-plugin-import-x`，它是本包的运行时依赖。

## React 入口

React 入口使用的插件由 `eslint-plugin-react` 替换为 `@eslint-react/eslint-plugin`：

```bash
npm install typescript eslint @eslint-react/eslint-plugin eslint-config-cmyr --save-dev
```

1. 移除 `eslint-plugin-react`。
2. 规则前缀由 `react/*` 改为 `@eslint-react/*`，并移除无对应规则的 `react/prop-types`。
3. 不再使用 `settings.react.version` 与 `jsx-runtime` 配置。
4. 默认启用 `@eslint-react` 的推荐规则，并显式启用 `@eslint-react/dom-no-unsafe-target-blank`；`react/strict` 额外启用严格类型检查规则。
5. 同时使用 `eslint-plugin-react-hooks` 的项目需升级到 `^7.1.1`，flat 配置路径改为 `reactHooks.configs.flat[...]`；并建议通过 `@eslint-react/eslint-plugin` 的 `disable-conflict-eslint-plugin-react-hooks` 预设关闭重叠的 `react-hooks/*` 规则：

```js
import { defineConfig } from 'eslint/config'
import cmyr from 'eslint-config-cmyr/react'
import eslintReact from '@eslint-react/eslint-plugin'
import reactHooks from 'eslint-plugin-react-hooks'

export default defineConfig([
    cmyr,
    reactHooks.configs.flat['recommended-latest'],
    eslintReact.configs['disable-conflict-eslint-plugin-react-hooks'],
])
```

## 新增与弃用规则

### 默认关闭的规则

为降低存量项目迁移成本，3.0.0 默认关闭以下规则，需要时可在项目配置中显式开启：

- `no-useless-assignment`（`@eslint/js` v10 新增推荐规则）
- `preserve-caught-error`（`@eslint/js` v10 新增推荐规则）
- `@stylistic/list-style`（`@stylistic/eslint-plugin` v6 新增默认规则）
- `import-x/named`（TypeScript 类型导入会误报，关闭以对齐旧 typescript 预设行为）

`@eslint/js` v10 新增的 `no-unassigned-vars` 保持启用。需要重新启用示例：

```js
{
    rules: {
        'no-useless-assignment': 'error',
        'preserve-caught-error': 'error',
        '@stylistic/list-style': 'warn',
    },
}
```

### `@stylistic/eslint-plugin` v6

1. `customize()` 默认包含 `@stylistic/list-style` 规则，检查括号内空格及换行风格（如 `{ a: 1 }` 与数组/对象内部混排换行）；本配置默认将其关闭以减少迁移时的格式改动，可按需开启并运行 `eslint --fix`。
2. `@stylistic/array-bracket-spacing` 与 `@stylistic/object-curly-spacing` 已被弃用并由 `list-style` 取代；在 `list-style` 默认关闭的情况下，本包默认不再检查这两类括号间距。
3. Vue/Nuxt 项目使用 `eslint-plugin-vue@10.13.0` 时会额外输出两条 `@stylistic` 弃用提示（`array-bracket-spacing` / `object-curly-spacing`），这是插件内部兼容层产生的提示，不影响 lint 结果和退出码。

## 下游配置注意事项

1. **pnpm overrides**：`eslint-plugin-import-x` 间接依赖 `minimatch` 与 `brace-expansion`。不要在 `pnpm-workspace.yaml` 中无条件全局覆盖这两个包；应限定到对应大版本，例如 `minimatch@^3`、`brace-expansion@^1`、`brace-expansion@^2`，否则会在加载 ESLint 配置时报缺少 `minimatch` / `expand` 导出。此类 override 由下游项目自行调整。
2. **`typescript-eslint` 版本**：同时直接依赖并导入 `typescript-eslint` 的项目应将其对齐到 `^8.76.0`；版本过旧会与本包内置版本形成两份插件实例，触发 `Cannot redefine plugin "tseslint"`。
3. **`minimumReleaseAge`**：启用最小发布年龄策略的项目安装 beta 版本时，需要将对应版本加入 `minimumReleaseAgeExclude`（pnpm 也可能在安装时自动写入）。
4. **大仓 lint 内存**：类型感知 lint 在大型 TypeScript / Nuxt 单仓中（尤其同时存在根配置与平台独立配置时）可能超过 Node.js 默认 4GB 堆上限，触发 `FATAL ERROR: Ineffective mark-compacts near heap limit Allocation failed - JavaScript heap out of memory`。可在 lint 脚本中通过 `cross-env NODE_OPTIONS=--max-old-space-size=8192 ...` 提高堆上限；`dependfix` 试点按此处理后通过全量 lint 与 CI。

## 查看完整差异

完整变更记录与提交差异请查看 [CHANGELOG.md](../CHANGELOG.md)。
