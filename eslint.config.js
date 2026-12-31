import js from '@eslint/js';
import prettier from '@vue/eslint-config-prettier';
import vue from 'eslint-plugin-vue';
import globals from 'globals';

export default [
    {
        ignores: ['dist/**', 'release/**'],
    },
    js.configs.recommended,
    ...vue.configs['flat/essential'],
    prettier,
    {
        // The Electron main process and the build scripts run in Node
        files: ['src/main/**', 'scripts/**', 'test/**', '*.js'],
        languageOptions: {
            globals: globals.node,
        },
    },
    {
        files: ['src/preload/**'],
        languageOptions: {
            sourceType: 'commonjs',
            globals: { ...globals.node, ...globals.browser },
        },
    },
    {
        // The UI and the scripts that run inside the khinsider page
        files: ['src/renderer/**', 'src/main/khinsider/page-scripts.js'],
        languageOptions: {
            globals: globals.browser,
        },
    },
    {
        rules: {
            'vue/multi-word-component-names': 'off',
            'prettier/prettier': 'error',
        },
    },
];
