# eslint-config-cmyr

<p>
    <a href="https://github.com/CaoMeiYouRen/eslint-config-cmyr" target="_blank">
        <img alt="Version" src="https://img.shields.io/github/package-json/v/CaoMeiYouRen/eslint-config-cmyr" /></a>
    <a href="https://www.npmjs.com/package/eslint-config-cmyr" target="_blank">
        <img alt="npm publish" src="https://img.shields.io/npm/dt/eslint-config-cmyr?label=npm%20downloads&color=yellow">
    </a>
    <a href="https://github.com/CaoMeiYouRen/eslint-config-cmyr/actions?query=workflow%3ARelease" target="_blank">
        <img alt="GitHub Workflow Status" src="https://img.shields.io/github/actions/workflow/status/CaoMeiYouRen/eslint-config-cmyr/release.yml?branch=master" /></a>
    <img alt="node-current"  src="https://img.shields.io/node/v/eslint-config-cmyr" />
    <a href="https://github.com/CaoMeiYouRen/eslint-config-cmyr#readme" target="_blank">
        <img alt="Documentation" src="https://img.shields.io/badge/documentation-yes-brightgreen.svg" /></a>
    <a href="https://github.com/CaoMeiYouRen/eslint-config-cmyr/graphs/commit-activity" target="_blank">
        <img alt="Maintenance" src="https://img.shields.io/badge/Maintained%3F-yes-green.svg" /></a>
    <a href="https://github.com/CaoMeiYouRen/eslint-config-cmyr/blob/master/LICENSE" target="_blank">
        <img alt="License: MIT" src="https://img.shields.io/github/license/CaoMeiYouRen/eslint-config-cmyr" /></a>
</p>

## 草梅友仁个人使用的 eslint 检测规范

支持 ESLint v10 的扁平化配置（Flat Config，ESM-only），要求 Node.js `^22.13.0 || >=24`。

```sh
"lint": "cross-env NODE_ENV=production eslint src --fix"
```

## 风格理念

1. 若无必要，勿增实体。
2. 如果某元素可有可无，则无
3. 若移除某元素会导致 bug ，则留，否则无

## 安装

```bash
# 前置依赖
npm install typescript eslint --save-dev
# 安装 eslint-config-cmyr
npm install eslint-config-cmyr --save-dev
```

### 从 2.x 升级到 3.x

3.0.0 是破坏性大版本，核心变更如下：

1. 要求 Node.js `^22.13.0 || >=24` 与 ESLint 10，并改为 ESM-only（不再提供 `require` 导出）。
2. React 入口从 `eslint-plugin-react` 迁移到 `@eslint-react/eslint-plugin`，`react/strict` 同时启用严格类型检查规则。
3. 依赖升级到 `@eslint/js` 10、`eslint-plugin-vue` 10.13+、`@stylistic/eslint-plugin` 6.1；为降低迁移成本，`no-useless-assignment`、`preserve-caught-error`、`@stylistic/list-style` 与 `import-x/named` 默认关闭。

完整迁移步骤见 [v2 升级到 v3 指南](./docs/v2-to-v3.md)，具体差异见 [CHANGELOG.md](./CHANGELOG.md)。

## 配置

### ESLint v10（ESM，推荐）

使用新的扁平化配置格式：

```js
// eslint.config.js
import { defineConfig } from "eslint/config";
import cmyr from "eslint-config-cmyr";

export default defineConfig([cmyr]);
```

### 不同环境的配置

#### TypeScript 项目（默认）

```js
// eslint.config.js
import { defineConfig } from "eslint/config";
import cmyr from "eslint-config-cmyr";

export default defineConfig([cmyr]);
```

#### TypeScript 项目（严格模式）

严格模式入口适用于对类型安全和代码质量要求更高的项目。该入口会启用基于类型信息的 TypeScript 检查，并对 `any`、不安全调用、不安全赋值等问题给出提示。

```js
// eslint.config.js
import { defineConfig } from "eslint/config";
import cmyrStrict from "eslint-config-cmyr/strict";

export default defineConfig([cmyrStrict]);
```

默认入口与严格模式的区别：

1. 默认入口保留通用且必要的规则，兼容性优先。
2. 严格模式会启用 `typescript-eslint` 的类型感知严格规则。
3. 严格模式下新增规则以 `warning` 为主，便于存量项目渐进治理。
4. 只有少量开发期噪音较高的规则会按 `NODE_ENV` 在 production 中启用，例如 `no-console`、`no-debugger` 与行数限制。

#### Vue 项目

```bash
npm install typescript eslint eslint-plugin-vue eslint-config-cmyr --save-dev
```

```js
// eslint.config.js
import { defineConfig } from "eslint/config";
import cmyr from "eslint-config-cmyr/vue";

export default defineConfig([cmyr]);
```

#### Vue 项目（严格模式）

```js
// eslint.config.js
import { defineConfig } from "eslint/config";
import cmyrVueStrict from "eslint-config-cmyr/vue/strict";

export default defineConfig([cmyrVueStrict]);
```

#### React 项目

```bash
npm install typescript eslint @eslint-react/eslint-plugin eslint-config-cmyr --save-dev
```

```js
// eslint.config.js
import { defineConfig } from "eslint/config";
import cmyr from "eslint-config-cmyr/react";

export default defineConfig([cmyr]);
```

同时使用 `eslint-plugin-react-hooks@7+` 时，请使用其 flat 配置并避免与内置 `@eslint-react` 规则重复报告：

```js
import { defineConfig } from "eslint/config";
import cmyr from "eslint-config-cmyr/react";
import eslintReact from "@eslint-react/eslint-plugin";
import reactHooks from "eslint-plugin-react-hooks";

export default defineConfig([
    cmyr,
    reactHooks.configs.flat["recommended-latest"],
    eslintReact.configs["disable-conflict-eslint-plugin-react-hooks"],
]);
```

#### React 项目（严格模式）

```js
// eslint.config.js
import { defineConfig } from "eslint/config";
import cmyrReactStrict from "eslint-config-cmyr/react/strict";

export default defineConfig([cmyrReactStrict]);
```

#### Browser 项目

```js
// eslint.config.js
import { defineConfig } from "eslint/config";
import cmyr from "eslint-config-cmyr/browser";

export default defineConfig([cmyr]);
```

#### Nuxt 项目

```bash
npm install typescript eslint eslint-plugin-vue eslint-config-cmyr @nuxt/eslint --save-dev
```

```ts
// nuxt.config.ts;
export default defineNuxtConfig({
    modules: ["@nuxt/eslint"],
    eslint: {
        config: {
            standalone: false,
        },
    },
});
```

```js
// eslint.config.js
import cmyrConfig from "eslint-config-cmyr/nuxt";
import withNuxt from "./.nuxt/eslint.config.mjs";

export default withNuxt(cmyrConfig, {
    rules: {},
});
```

#### Nuxt 项目（严格模式）

```js
// eslint.config.js
import cmyrNuxtStrict from "eslint-config-cmyr/nuxt/strict";
import withNuxt from "./.nuxt/eslint.config.mjs";

export default withNuxt(cmyrNuxtStrict, {
    rules: {},
});
```

## 严格模式入口一览

1. `eslint-config-cmyr/strict`
2. `eslint-config-cmyr/react/strict`
3. `eslint-config-cmyr/vue/strict`
4. `eslint-config-cmyr/nuxt/strict`

这些入口都会在对应环境规则之上，额外启用类型感知的 TypeScript 严格检查；新增规则以 `warning` 为主，适合渐进式治理。React 严格模式还会启用 `@eslint-react` 的严格类型检查规则。
