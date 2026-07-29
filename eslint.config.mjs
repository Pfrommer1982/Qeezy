// @ts-check
import vueParser from 'vue-eslint-parser'
import tsParser from 'typescript-eslint'
import eslintConfigPrettier from 'eslint-config-prettier'
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt(
  {
    files: ['**/*.vue'],
    languageOptions: {
      parser: vueParser,
      parserOptions: {
        parser: tsParser.parser,
        sourceType: 'module',
        extraFileExtensions: ['.vue'],
      },
    },
  },
  {
    files: ['app/**/*.ts'],
    languageOptions: {
      parser: tsParser.parser,
      parserOptions: {
        sourceType: 'module',
      },
    },
  },
  {
    files: ['app/components/ui/**/*.vue'],
    rules: {
      'vue/multi-word-component-names': 'off',
    },
  },
).append(eslintConfigPrettier)
