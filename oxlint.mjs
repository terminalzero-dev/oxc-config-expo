// Shared oxlint config as a `defineConfig` factory (mainstream pattern, like
// `oxc-config-fans` / `ultracite`). Consumers create an `oxlint.config.ts`:
//
//   import { defineConfig } from "@terminalzero/oxc-config-expo/oxlint";
//   export default defineConfig();
//
// and pass overrides to `defineConfig({ ... })` to merge on top of the base.
// Types live in `oxlint.d.ts`; this file is the runtime (plain ESM, no build).
//
// We don't import oxlint's own `defineConfig` (it's just an identity function,
// `(config) => config`) so this package stays resolvable from any location
// (e.g. a `file:`/linked sibling dir where `oxlint` isn't installed locally).

/**
 * Shared base oxlint config (Expo / React Native + TypeScript), aligned with
 * the previous `eslint-config-expo` ruleset. The `expo` JS plugin re-implements
 * the three `eslint-plugin-expo` rules.
 *
 * @type {import("oxlint").OxlintConfig}
 */
export const base = {
  plugins: ["import", "react", "typescript", "unicorn", "oxc"],
  jsPlugins: [{ name: "expo", specifier: "@terminalzero/oxc-config-expo/expo-plugin" }],
  categories: { correctness: "error" },
  ignorePatterns: ["dist", ".expo", "android", "ios", "build"],
  rules: {
    "expo/use-dom-exports": "error",
    "expo/no-env-var-destructuring": "error",
    "expo/no-dynamic-env-var": "error",

    eqeqeq: ["warn", "smart"],
    "no-extend-native": "warn",
    "no-extra-bind": "warn",
    "no-unused-expressions": ["warn", { allowShortCircuit: true, enforceForJSX: true }],
    "no-unused-labels": "warn",
    "no-with": "warn",
    "unicode-bom": ["warn", "never"],
    "no-var": "error",

    "import/first": "warn",
    "import/default": "off",

    "typescript/array-type": ["warn", { default: "array" }],
    "typescript/no-empty-object-type": "warn",
    "typescript/no-wrapper-object-types": "warn",
    "typescript/consistent-type-assertions": [
      "warn",
      { assertionStyle: "as", objectLiteralTypeAssertions: "allow" },
    ],
    "typescript/no-extra-non-null-assertion": "warn",
    "no-dupe-class-members": "error",
    "no-redeclare": "warn",
    "no-unused-vars": [
      "warn",
      { vars: "all", args: "none", ignoreRestSiblings: true, caughtErrors: "all" },
    ],
    "no-useless-constructor": "warn",
    "typescript/no-require-imports": "warn",

    "react/no-unknown-property": "warn",
    "react/react-in-jsx-scope": "off",
    "react/jsx-no-target-blank": "off",
    "react/no-this-in-sfc": "warn",
    "react/rules-of-hooks": "error",
    "react/exhaustive-deps": "warn",
  },
  overrides: [
    {
      files: ["*.js", "*.cjs", "*.mjs"],
      rules: { "typescript/no-require-imports": "off" },
    },
  ],
};

const uniq = (arr) => [...new Set(arr)];

/**
 * Build a complete oxlint config from the shared base plus optional overrides.
 *
 * Merge semantics (we merge in JS rather than rely on oxlint's partial
 * `extends` merge, which only covers rules/plugins/overrides):
 * - `rules` / `categories` / `settings` / `env` / `globals`: shallow-merged,
 *   override entries win.
 * - `plugins` / `ignorePatterns`: concatenated then de-duplicated.
 * - `jsPlugins` / `overrides`: concatenated (base first, so later wins).
 * - any other (scalar) field: override wins.
 *
 * @param {import("oxlint").OxlintConfig} [overrides]
 * @returns {import("oxlint").OxlintConfig}
 */
export function defineConfig(overrides = {}) {
  const {
    plugins,
    jsPlugins,
    categories,
    ignorePatterns,
    rules,
    overrides: fileOverrides,
    settings,
    env,
    globals,
    extends: ext,
    ...rest
  } = overrides;

  return {
    ...base,
    ...rest,
    plugins: uniq([...(base.plugins ?? []), ...(plugins ?? [])]),
    jsPlugins: [...(base.jsPlugins ?? []), ...(jsPlugins ?? [])],
    categories: { ...base.categories, ...categories },
    ignorePatterns: uniq([...(base.ignorePatterns ?? []), ...(ignorePatterns ?? [])]),
    rules: { ...base.rules, ...rules },
    overrides: [...(base.overrides ?? []), ...(fileOverrides ?? [])],
    ...(settings ? { settings: { ...base.settings, ...settings } } : {}),
    ...(env ? { env: { ...base.env, ...env } } : {}),
    ...(globals ? { globals: { ...base.globals, ...globals } } : {}),
    ...(ext ? { extends: ext } : {}),
  };
}
