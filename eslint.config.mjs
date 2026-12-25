import eslint from '@eslint/js';
import angular from 'angular-eslint';
import prettier from 'eslint-config-prettier';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

const selectorRules = (elementPrefix, attributePrefix) => ({
  '@angular-eslint/component-selector': [
    'error',
    {
      type: ['element', 'attribute'],
      prefix: elementPrefix,
      style: 'kebab-case',
    },
  ],
  '@angular-eslint/directive-selector': [
    'error',
    { type: 'attribute', prefix: attributePrefix, style: 'camelCase' },
  ],
});

export default defineConfig([
  globalIgnores(['dist', 'coverage', '.angular', '.nx']),
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      angular.configs.tsRecommended,
      prettier,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      '@angular-eslint/prefer-signals': 'error',
    },
  },
  {
    files: ['libs/ngx-sonner/**/*.ts'],
    rules: selectorRules('ngx-sonner', 'ngxSonner'),
  },
  {
    files: ['apps/docs/**/*.ts'],
    rules: selectorRules('docs', 'docs'),
  },
  {
    files: ['**/*.html'],
    extends: [
      angular.configs.templateRecommended,
      angular.configs.templateAccessibility,
    ],
  },
]);
