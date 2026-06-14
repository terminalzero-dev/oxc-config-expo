// Shared oxfmt config as a `defineConfig` factory (mainstream pattern). oxfmt
// has no JSON `extends`, so consumers create an `oxfmt.config.ts`:
//
//   import { defineConfig } from "@terminalzero/oxc-config-expo/oxfmt";
//   export default defineConfig();
//
// and pass overrides to `defineConfig({ ... })` to merge on top of the base.
// Types live in `oxfmt.d.ts`; this file is the runtime (plain ESM, no build).
//
// Note: `sortTailwindcss.stylesheet` is resolved relative to the consumer's
// loaded config file. Projects keeping a Tailwind v4 entry at `./global.css`
// work as-is; otherwise override `sortTailwindcss: { stylesheet: "..." }`.
//
// We don't import oxfmt's own `defineConfig` (it's just an identity function,
// `(config) => config`) so this package stays resolvable from any location
// (e.g. a `file:`/linked sibling dir where `oxfmt` isn't installed locally).

/**
 * Shared base oxfmt config, matching the previous Prettier setup plus import
 * sorting and Tailwind / uniwind class sorting.
 *
 * @type {import("oxfmt").OxfmtConfig}
 */
export const base = {
  printWidth: 100,
  semi: true,
  singleQuote: false,
  trailingComma: "all",
  quoteProps: "consistent",
  ignorePatterns: [
    "node_modules",
    ".expo",
    "dist",
    "build",
    "ios",
    "android",
    "bun.lock",
    "package-lock.json",
    "yarn.lock",
    "pnpm-lock.yaml",
  ],
  sortImports: true,
  sortPackageJson: false,
  sortTailwindcss: {
    stylesheet: "./global.css",
    functions: ["tv", "cn", "cx", "clsx", "cva", "twMerge"],
  },
};

const uniq = (arr) => [...new Set(arr)];

const mergeTailwind = (a, b) => {
  if (typeof a !== "object" || typeof b !== "object") return b;
  return {
    ...a,
    ...b,
    ...(a.functions || b.functions
      ? { functions: uniq([...(a.functions ?? []), ...(b.functions ?? [])]) }
      : {}),
  };
};

/**
 * Build a complete oxfmt config from the shared base plus optional overrides.
 *
 * Merge semantics:
 * - `ignorePatterns`: concatenated then de-duplicated.
 * - `sortTailwindcss`: deep-merged when both are objects (`functions` are
 *   concatenated + de-duplicated); pass `false` to disable.
 * - `overrides`: concatenated (base first, so later wins).
 * - any other field: override wins.
 *
 * @param {import("oxfmt").OxfmtConfig} [overrides]
 * @returns {import("oxfmt").OxfmtConfig}
 */
export function defineConfig(overrides = {}) {
  const { ignorePatterns, sortTailwindcss, overrides: fileOverrides, ...rest } = overrides;

  return {
    ...base,
    ...rest,
    ignorePatterns: uniq([...(base.ignorePatterns ?? []), ...(ignorePatterns ?? [])]),
    ...(sortTailwindcss === undefined
      ? {}
      : { sortTailwindcss: mergeTailwind(base.sortTailwindcss, sortTailwindcss) }),
    ...(fileOverrides ? { overrides: [...(base.overrides ?? []), ...fileOverrides] } : {}),
  };
}
