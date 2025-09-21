/// <reference types="vitest" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
    plugins: [react()],
    test: {
        globals: true,
        environment: 'jsdom',
        setupFiles: './src/test/setup.ts',
        css: true,
        coverage: {
            provider: 'v8',
            reporter: ['text', 'json', 'html'],
            exclude: [
                'node_modules/',
                'src/test/',
                '**/*.d.ts',
                '**/*.config.*',
                'dist/',
                'docs/',
                'server.js',
                'routes/',
                'utils/oemParser.js'
            ],
            thresholds: {
                global: {
                    branches: 85,
                    functions: 85,
                    lines: 85,
                    statements: 85
                },
                // Stricter thresholds for critical paths
                'src/features/search-flow/hooks/': {
                    branches: 90,
                    functions: 90,
                    lines: 90,
                    statements: 90
                },
                'src/services/': {
                    branches: 88,
                    functions: 88,
                    lines: 88,
                    statements: 88
                },
                'src/utils/': {
                    branches: 90,
                    functions: 90,
                    lines: 90,
                    statements: 90
                }
            }
        }
    }
})
