import unocss from '@unocss/eslint-config/flat';
import { defineConfig } from '@soybeanjs/eslint-config-vue';
import prettier from 'eslint-config-prettier/flat';

export default defineConfig(
  {
    ignores: [
      'src/plugins/leaflet/**',
      'src/assets/js/langs/**',
      'typings/auto-imports.d.ts',
      'typings/components.d.ts'
    ],
    overrides: {
      'vue/component-name-in-template-casing': [
        'warn',
        'PascalCase',
        { registeredComponentsOnly: false, ignores: ['/^icon-/', 'primitive'] }
      ]
    }
  },
  {
    ignores: [
      'src/plugins/leaflet/**',
      'src/assets/js/langs/**',
      'typings/auto-imports.d.ts',
      'typings/components.d.ts'
    ]
  },
  unocss,
  // Keep Oxfmt authoritative for layout, including Vue recommended rules.
  prettier
);
