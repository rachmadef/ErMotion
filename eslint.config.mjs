const nodeGlobals = Object.fromEntries([
  "AbortController", "AbortSignal", "Buffer", "clearTimeout", "console", "fetch", "module", "process",
  "require", "Response", "setTimeout", "URL", "URLSearchParams"
].map(name => [name, "readonly"]));

export default [
  { ignores: ["dist/**", "hasil-tes-*/**"] },
  {
    files: ["**/*.{js,cjs,mjs}"],
    rules: {
      "no-constant-binary-expression": "error",
      "no-debugger": "error",
      "no-dupe-args": "error",
      "no-dupe-keys": "error",
      "no-duplicate-case": "error",
      "no-func-assign": "error",
      "no-obj-calls": "error",
      "no-unreachable": "error",
      "use-isnan": "error",
      "valid-typeof": "error"
    }
  },
  {
    files: ["src/**/*.mjs", "src/main/project-preload.cjs", "test/**/*.mjs"],
    languageOptions: { globals: nodeGlobals },
    rules: { "no-undef": "error", "no-unused-vars": ["error", { args: "none" }] }
  }
];
