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
    "prettier",
  ],
  parserOptions: {
    ecmaVersion: "latest",
    sourceType: "module",
  },
  rules: {
    "no-unused-vars": [
      "error",
      {
        args: "all",
        argsIgnorePattern: "^_",
        caughtErrors: "all",
        caughtErrorsIgnorePattern: "^_",
        varsIgnorePattern: "^_",
        ignoreRestSiblings: true,
      },
    ],
  },
}
