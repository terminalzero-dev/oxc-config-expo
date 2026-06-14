import type { OxlintConfig } from "oxlint";

/** Shared base oxlint config (Expo / React Native + TypeScript). */
export declare const base: OxlintConfig;

/**
 * Build a complete oxlint config from the shared base plus optional overrides.
 *
 * Collection fields (`plugins`, `jsPlugins`, `ignorePatterns`, `overrides`) are
 * merged with the base; `rules`/`categories`/`settings`/`env`/`globals` are
 * shallow-merged with override entries winning; scalar fields are overridden.
 */
export declare function defineConfig(overrides?: OxlintConfig): OxlintConfig;
