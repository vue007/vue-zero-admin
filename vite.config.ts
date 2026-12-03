import fs from 'node:fs'
import { fileURLToPath, URL } from 'node:url'

import type { OxlintConfig } from 'vite-plus/lint'
import type { Oxfmtrc } from 'vite-plus/fmt'
import { defineConfig, loadEnv, type UserConfig } from 'vite-plus'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import mkcert from 'vite-plugin-mkcert'
import oxlintPlugin from 'vite-plugin-oxlint'
import oxlintConfig from './.oxlintrc.json' with { type: 'json' }
import oxlintTypescript from './.oxlint-typescript.json' with { type: 'json' }
import prettierConfig from './.prettierrc.json' with { type: 'json' }

import tailwindcss from '@tailwindcss/vite'

import { vitePluginAutoPages } from './vite/plugins/auto-pages.ts'
import { vitePluginAutoImport } from './vite/plugins/auto-import.ts'
import { vitePluginComponents } from './vite/plugins/components.ts'
import { inferZeFormItemProp } from './vite/plugins/infer-form-item-prop.ts'
import { vitePluginSvgIcons } from './vite/plugins/svg-icon.ts'
import { vitePluginUnocss } from './vite/plugins/unocss.ts'
import { vitePluginVueI18nBlocks } from './vite/plugins/vue-i18n-blocks.ts'
import { ViteConfigOptimizeDeps } from './vite/config/optimize-deps.ts'

const pathSrc = fileURLToPath(new URL('./src', import.meta.url))

export default defineConfig(({ command, mode }) => {
  const isDev = command === 'serve'
  const env = loadEnv(mode, process.cwd(), '')

  const config: UserConfig = {
    lint: {
      ...oxlintConfig,
      // JavaScript 配置要求 extends 使用配置对象；JSON 配置保留路径供本地 Oxlint 使用。
      extends: [oxlintTypescript as OxlintConfig],
    } as OxlintConfig,
    fmt: {
      ...(prettierConfig as Oxfmtrc),
      sortPackageJson: false,
      sortImports: false,
    },
    staged: {
      '**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx,vue,astro,svelte}': 'vp lint',
    },
    plugins: [
      vue({
        template: {
          compilerOptions: {
            nodeTransforms: [inferZeFormItemProp],
          },
        },
        script: {
          // TypeScript 7 no longer exposes ts.sys; compiler-sfc still needs fs for imported defineProps types.
          fs: {
            fileExists: (file) => fs.existsSync(file),
            readFile: (file) => fs.readFileSync(file, 'utf-8'),
            realpath: (file) => fs.realpathSync(file),
          },
        },
      }),
      vueJsx({}),
      vitePluginVueI18nBlocks(),
      oxlintPlugin({
        configFile: '.oxlintrc.json',
        // 使用项目安装的 Oxlint，避免启动和热更新时再通过包管理器执行。
        oxlintPath: fileURLToPath(new URL('./node_modules/.bin/oxlint', import.meta.url)),
      }),

      // just remove special plugin when unneed
      vitePluginUnocss(),
      vitePluginAutoPages(),
      vitePluginAutoImport(),
      vitePluginComponents(),
      vitePluginSvgIcons(pathSrc),

      tailwindcss(),
    ],
    resolve: { alias: { '@': pathSrc, '~/': pathSrc + '/' } },
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: `@use "@/styles/vars.scss" as *;`,
          quietDeps: true,
        },
      },
    },
    build: {
      chunkSizeWarningLimit: 1200,
      rollupOptions: {
        output: {
          chunkFileNames: 'js/[name]-[hash].js',
          entryFileNames: 'js/[name]-[hash].js',
          assetFileNames: '[ext]/[name]-[hash].[ext]',
          // Vite 8 + Rolldown：用 oxc minify 替代已移除的 terserOptions / esbuild.drop
          ...(mode === 'production'
            ? {
                minify: {
                  compress: {
                    dropConsole: true,
                    dropDebugger: true,
                  },
                },
              }
            : {}),

          manualChunks(id) {
            const path = id.replace(/\\/g, '/')

            // 依赖分组（兼容 .pnpm 结构，锚定 node_modules 段）
            if (path.includes('node_modules')) {
              // Core framework
              if (
                /node_modules\/(?:\.pnpm\/[^/]+\/node_modules\/)?(vue|vue-router|pinia)(\/|$)/.test(path) ||
                /node_modules\/(?:\.pnpm\/[^/]+\/node_modules\/)?@vueuse\//.test(path)
              ) {
                return 'vendor-core'
              }
              // UI libraries
              if (
                /node_modules\/(?:\.pnpm\/[^/]+\/node_modules\/)?(reka-ui|vue-sonner|lucide-vue-next)(\/|$)/.test(path)
              ) {
                return 'vendor-ui'
              }
              // All other dependencies
              return 'vendor-others'
            }
          },
        },
        external: [], // PLACEHOLDER DONT REMOVE THIS LINE
        plugins: [], // PLACEHOLDER DONT REMOVE THIS LINE
      },
      outDir: `dist/${{ production: 'prod', development: 'dev' }[mode] || mode}`,
    },
  }

  if (isDev) {
    // ---------- only dev ----------
    const server = {
      port: 3030,
      host: '0.0.0.0',
      https: {},
      proxy: {} as any,
    }
    const createProxy = (
      target: string,
      path: string = '/api',
      rew?: RegExp,
      rewriteRedirect = false,
      changeOrigin = true,
    ) => {
      server.proxy[path] = {
        target,
        changeOrigin,
        ws: true,
        ...(target.startsWith('https://') ? { secure: false } : {}),
        ...(rewriteRedirect ? { autoRewrite: true } : {}),
        ...(rew ? { rewrite: (p: string) => p.replace(rew, '') } : {}),
      }
    }

    createProxy(env.API_PROXY_TARGET || 'http://localhost:8080/', '/api', /^\/api/)
    createProxy('http://localhost:9090/', '/admin', undefined, true, false)
    createProxy('http://localhost:8800/', '/snail-job', undefined, true, false)
    // createProxy('https://apifoxmock.com/m1/5534148-5210746-default', '/api', /^\/api/)
    config.server = server
    config.plugins = config.plugins?.concat([(mkcert as any)()])

    config.optimizeDeps = ViteConfigOptimizeDeps
    return config
  } else {
    // ----------  only production and test  ----------
    config.plugins = config.plugins?.concat([])

    if (mode === 'test') {
      // ---------- only test ----------
    }
    if (mode === 'production') {
      // ---------- only production ----------
    }
  }

  config.plugins = config.plugins?.concat([])
  return config
})
