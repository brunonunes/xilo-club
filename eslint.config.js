import js from '@eslint/js';
import globals from 'globals';

export default [
  {
    ignores: [
      'dist/**',
      'node_modules/**',
      'playwright-report/**',
      'test-results/**',
    ],
  },
  js.configs.recommended,
  {
    files: ['src/domain/**/*.js', 'src/features/player/player.js'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            '**/components/**',
            '**/infrastructure/**',
            '**/shared/**',
          ],
        },
      ],
    },
  },
  { files: ['src/**/*.js'], languageOptions: { globals: globals.browser } },
  {
    files: ['*.js', 'tests/**/*.mjs', 'tests/**/*.js'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
];
