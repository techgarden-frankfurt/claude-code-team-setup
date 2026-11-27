import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import globals from 'globals';

export default tseslint.config(
  { ignores: ['node_modules/', 'coverage/'] },
  js.configs.recommended,
  ...tseslint.configs.strict,
  {
    languageOptions: { globals: globals.node },
  },
  {
    // Layering rule from CLAUDE.md: the domain layer must not know about HTTP.
    files: ['src/tasks/service.ts', 'src/tasks/validation.ts', 'src/tasks/types.ts'],
    rules: {
      'no-restricted-imports': ['error', { paths: ['node:http'], patterns: ['**/http/**'] }],
    },
  },
);
