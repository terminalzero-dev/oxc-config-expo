# @terminalzero/oxc-config-expo

[![npm version](https://img.shields.io/npm/v/@terminalzero/oxc-config-expo.svg)](https://www.npmjs.com/package/@terminalzero/oxc-config-expo)
[![license](https://img.shields.io/npm/l/@terminalzero/oxc-config-expo.svg)](./LICENSE)

> Shared [oxlint](https://oxc.rs/docs/guide/usage/linter) + [oxfmt](https://oxc.rs/docs/guide/usage/formatter) configuration for **Expo / React Native + TypeScript** projects.

A single, drop-in lint + format preset built entirely on the [oxc](https://oxc.rs) toolchain — no ESLint or Prettier required. It ships as `defineConfig` factories so each project gets the shared baseline with one line, and can layer its own overrides on top.

## Features

- ⚡️ **Pure oxc** — oxlint + oxfmt only, no ESLint / Prettier / their plugins.
- 🧩 **Expo rules included** — a bundled JS plugin re-implements the three `eslint-plugin-expo` rules, so you don't need anything from the ESLint ecosystem.
- 🎨 **Formatter ready** — Prettier-compatible defaults plus built-in import sorting and Tailwind / [uniwind](https://github.com/uniwind/uniwind) class sorting.
- 🛠 **Factory API** — `defineConfig()` merges your overrides onto the base (deep-merging rules, plugins, ignore patterns, etc.).
- 🔒 **Typed** — full TypeScript types for both configs, inferred from `oxlint` / `oxfmt`.

## What's inside

| | Details |
| --- | --- |
| **oxlint ruleset** | Aligned with `eslint-config-expo` (core / typescript / react / react-hooks / import / unicorn / oxc). `correctness` category set to `error`. |
| **`expo` plugin** | `use-dom-exports`, `no-env-var-destructuring`, `no-dynamic-env-var` (see [Expo rules](#expo-rules)). Zero runtime dependencies. |
| **oxfmt config** | `printWidth: 100`, double quotes, semicolons, trailing commas, import sorting, Tailwind class sorting (`tv` / `cn` / `cx` / `clsx` / `cva` / `twMerge`). |

## Requirements

- **oxlint** `>= 1.69` and **oxfmt** `>= 0.54` (peer dependencies).
- A runtime that can load TypeScript config files: **Bun**, or **Node `>= 22.18` / `>= 24`** (built-in type stripping).

## Installation

```sh
bun add -d @terminalzero/oxc-config-expo oxlint oxfmt
# or: npm i -D @terminalzero/oxc-config-expo oxlint oxfmt
```

## Usage

Both tools are configured with a TypeScript config file so the shared package can be imported by name and stay fully typed. Each factory returns a **complete** config (base merged with your overrides) — there is no separate `extends` step.

### 1. oxlint — `oxlint.config.ts`

```ts
import { defineConfig } from "@terminalzero/oxc-config-expo/oxlint";

export default defineConfig();
```

With project overrides (merged on top of the base):

```ts
import { defineConfig } from "@terminalzero/oxc-config-expo/oxlint";

export default defineConfig({
  rules: { "no-console": "warn" },            // shallow-merged onto base.rules
  plugins: ["jsx-a11y"],                        // concatenated + de-duplicated
  ignorePatterns: ["coverage"],                // concatenated + de-duplicated
  overrides: [
    { files: ["*.test.ts"], rules: { "no-console": "off" } },
  ],
});
```

### 2. oxfmt — `oxfmt.config.ts`

```ts
import { defineConfig } from "@terminalzero/oxc-config-expo/oxfmt";

export default defineConfig();
```

With project overrides:

```ts
import { defineConfig } from "@terminalzero/oxc-config-expo/oxfmt";

export default defineConfig({
  printWidth: 120,                                  // scalar: override wins
  ignorePatterns: ["coverage"],                     // concatenated + de-duplicated
  sortTailwindcss: { functions: ["myCx"] },         // deep-merged; functions concatenated
});
```

> Tailwind sorting expects a Tailwind v4 entry at `./global.css`. If yours lives elsewhere, override `sortTailwindcss: { stylesheet: "..." }` — the path resolves relative to your `oxfmt.config.ts`.

### 3. Add scripts

```jsonc
{
  "scripts": {
    "lint": "oxlint",
    "lint:fix": "oxlint --fix",
    "format": "oxfmt",
    "format:check": "oxfmt --check"
  }
}
```

On projects whose `package.json` has no `"type"` field (the default for Expo apps), Node prints a one-time `MODULE_TYPELESS_PACKAGE_JSON` warning when it loads the TypeScript config. Silence it with the targeted flag:

```jsonc
{
  "scripts": {
    "lint": "NODE_OPTIONS=--disable-warning=MODULE_TYPELESS_PACKAGE_JSON oxlint",
    "format": "NODE_OPTIONS=--disable-warning=MODULE_TYPELESS_PACKAGE_JSON oxfmt"
  }
}
```

### Editor (VS Code)

Install the [Oxc](https://marketplace.visualstudio.com/items?itemName=oxc.oxc-vscode) extension and set it as the default formatter:

```jsonc
{
  "oxc.fmt.experimental": true,
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "oxc.oxc-vscode"
}
```

## Merge semantics

`defineConfig(overrides)` deep-merges your overrides onto the base (rather than relying on oxlint's partial `extends` merge), so every field behaves predictably:

| field | behavior |
| --- | --- |
| scalars (`printWidth`, `semi`, …) | override wins |
| `rules`, `categories`, `settings`, `env`, `globals` | shallow-merged, override entries win |
| `plugins`, `ignorePatterns` | concatenated + de-duplicated |
| `jsPlugins`, `overrides` | concatenated (base first, so later wins) |
| `sortTailwindcss` (oxfmt) | deep-merged when both are objects; `functions` concatenated; pass `false` to disable |

Need full manual control? Import the raw base object:

```ts
import { base } from "@terminalzero/oxc-config-expo/oxlint"; // or /oxfmt
```

## Expo rules

The bundled `expo` JS plugin provides the `expo/` rules (ports of [`eslint-plugin-expo`](https://github.com/expo/expo/tree/main/packages/eslint-plugin-expo)):

| rule | what it catches |
| --- | --- |
| `expo/use-dom-exports` | Files with the `"use dom"` directive must export a single React component as the default export. |
| `expo/no-env-var-destructuring` | Disallows destructuring from `process.env` (breaks Expo's static env inlining). |
| `expo/no-dynamic-env-var` | Disallows dynamic / computed access to `process.env`. |

oxlint JS plugins are currently in alpha. If loading the plugin ever breaks, run `oxlint --disable-js-plugins` to skip the three `expo/` rules without affecting the rest.

## FAQ

**Why a TypeScript config instead of `.oxlintrc.json`?**
Importing a shared config **by package name** is only supported in `oxlint.config.ts` (JSON `extends` only accepts file paths). The factory pattern also gives you typing and ergonomic deep-merging.

**Using Bun?** `file:` dependencies are **copied** into `node_modules`, not symlinked — re-run `bun install` after changing a linked copy of this package.

## License

[MIT](./LICENSE) © [Terminal Zero](https://terminalzero.dev)
