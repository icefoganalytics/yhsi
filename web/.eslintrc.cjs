// https://github.com/typescript-eslint/typescript-eslint/issues/251
module.exports = {
  root: true,
  env: {
    browser: true,
    es2022: true,
    node: true,
  },
  // plugin:vue/recommended targets Vue 3 in eslint-plugin-vue 10.
  extends: [
    "eslint:recommended",
    "plugin:vue/recommended",
    "plugin:vuetify/recommended",
    "plugin:vuetify/recommended-v4",
    "plugin:@typescript-eslint/recommended",
    "prettier",
  ],
  parser: "vue-eslint-parser",
  parserOptions: {
    ecmaVersion: "latest",
    extraFileExtensions: [".vue"],
    parser: "@typescript-eslint/parser",
    tsconfigRootDir: __dirname,
    project: ["./tsconfig.node.json", "./tsconfig.json", "./tests/tsconfig.json"],
    sourceType: "module",
  },
  plugins: ["vue", "@typescript-eslint"],
  rules: {
    // Override/add rules' settings here
    "vue/valid-v-slot": [
      "error",
      {
        allowModifiers: true,
      },
    ],
    "@typescript-eslint/no-unused-vars": [
      "error",
      {
        args: "all",
        argsIgnorePattern: "^_",
        caughtErrors: "all",
        caughtErrorsIgnorePattern: "^_",
        destructuredArrayIgnorePattern: "^_",
        varsIgnorePattern: "^_",
        ignoreRestSiblings: true,
      },
    ],
  },
}
