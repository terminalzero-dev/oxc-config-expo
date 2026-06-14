import type { OxfmtConfig } from "oxfmt";

/** Shared base oxfmt config. */
export declare const base: OxfmtConfig;

/**
 * Build a complete oxfmt config from the shared base plus optional overrides.
 *
 * `ignorePatterns` is concatenated + de-duplicated, `sortTailwindcss` is
 * deep-merged when both are objects (`functions` concatenated), `overrides` is
 * concatenated, and scalar fields are overridden.
 */
export declare function defineConfig(overrides?: OxfmtConfig): OxfmtConfig;
