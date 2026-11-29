import pluginJs from '@eslint/js';
import eslintConfigPrettier from 'eslint-config-prettier';
import perfectionist from 'eslint-plugin-perfectionist';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const customRules = {
  '@typescript-eslint/no-explicit-any': 'off',
  '@typescript-eslint/no-unused-vars': 'off',
  'no-unused-vars': 'off',
  'perfectionist/sort-classes': 'off',
  'perfectionist/sort-decorators': 'off',
  'perfectionist/sort-objects': 'off',
  'perfectionist/sort-modules': 'off',
};

export default [
  { files: ['**/*.{js,mjs,cjs,ts}'] },
  {
    languageOptions: { globals: globals.node },
  },
  pluginJs.configs.recommended,
  ...tseslint.configs.recommended,
  eslintConfigPrettier,
  perfectionist.configs['recommended-natural'],
  { rules: customRules },
];
