import { defineConfig } from 'eslint/config'
import eslintReact from '@eslint-react/eslint-plugin'
import reactConfig from './react.js'
import { createStrictTypeCheckedConfig } from './strict-type-checked.js'
import { __ERROR__ } from './utils.js'

export default defineConfig([
    reactConfig,
    {
        files: ['**/*.{ts,tsx,mts,cts}'],
        extends: [eslintReact.configs['strict-type-checked']],
        rules: {
            '@eslint-react/dom-no-unsafe-target-blank': [__ERROR__],
        },
    },
    createStrictTypeCheckedConfig(),
])
