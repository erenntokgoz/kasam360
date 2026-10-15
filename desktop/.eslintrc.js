module.exports = {
  root: true,
  env: {
    browser: true,
    es2020: true,
    node: true,
  },
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:react-hooks/recommended',
    'prettier',
  ],
  ignorePatterns: ['dist', '.eslintrc.js', 'node_modules', 'legacy'],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    ecmaFeatures: { jsx: true },
  },
  plugins: ['@typescript-eslint', 'react-refresh'],
  rules: {
    '@typescript-eslint/no-explicit-any': 'error',
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' }],
    'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
  },
  overrides: [
    {
      // Ekranlar Tauri IPC'ye doğrudan erişemez — tek giriş services/ipc (§6.4)
      files: ['src/screens/**/*', 'src/stores/**/*'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: ['@tauri-apps/*', '@tauri-apps/**/*'],
                message: 'Katman izolasyonu: Tauri API yalnız services katmanından çağrılır.',
              },
            ],
          },
        ],
      },
    },
    {
      // Ham Tailwind yasağı (§6.4): ekranda arbitrary renk/gradient yok, design-system kullan
      files: ['src/screens/**/*.tsx'],
      rules: {
        'no-restricted-syntax': [
          'error',
          {
            selector: "JSXAttribute[name.name='className'] Literal[value=/(bg|text|border|from|to|via|shadow|ring)-\\[|bg-gradient/]",
            message: 'Ham Tailwind yasağı: renk/gradient utility yerine design-system bileşenlerini kullan (§3.2, §6.4).',
          },
          {
            selector: "JSXAttribute[name.name='className'] Literal[value=/\\b(bg|text|border)-(white|black|gray|slate|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\\d/]",
            message: 'Ham Tailwind renk sınıfı yasağı: design-system token renklerini kullan (§3.2, §6.4).',
          },
        ],
      },
    },
    {
      files: ['**/*.test.ts', '**/*.test.tsx', '**/*.spec.ts'],
      rules: {
        '@typescript-eslint/no-explicit-any': 'off',
      },
    },
  ],
};
