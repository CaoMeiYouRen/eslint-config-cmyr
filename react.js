import { defineConfig } from 'eslint/config'
import eslintReact from '@eslint-react/eslint-plugin'
import { __ERROR__, languageOptions } from './utils.js'
import browserConfig from './browser.js'

export default defineConfig([
    browserConfig,
    {
        files: ['**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}'],
        extends: [eslintReact.configs['recommended-typescript']],
        languageOptions,
        rules: {
            '@eslint-react/dom-no-unsafe-target-blank': [__ERROR__], // 禁止 target="_blank" 缺少 rel="noopener noreferrer"
        },
    },
])
