export default [
  {
    ignores: ["dist/**", "node_modules/**"]
  },
  {
    files: ["src/**/*.ts"],
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [
          {
            group: ["**/presentation/**", "**/infrastructure/**"],
            message: "Domain and application layers must not depend on outer layers."
          }
        ]
      }]
    }
  }
];
