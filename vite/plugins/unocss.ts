import UnoCSS from 'unocss/vite'
import presetRemToPx from '@unocss/preset-rem-to-px'
import transformerDirectives from '@unocss/transformer-directives'

import presetWind from '@unocss/preset-wind4'

import transformerVariantGroup from '@unocss/transformer-variant-group'
import presetAttributify from '@unocss/preset-attributify'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { breakpoints, breakpointsScssAdditionalData } from '../config/breakpoints.ts'

function syncBreakpointsScss() {
  const file = join(dirname(fileURLToPath(import.meta.url)), '../config/_breakpoints.scss')
  const content = `// Generated from vite/config/breakpoints.ts — do not edit\n${breakpointsScssAdditionalData()}\n`
  if (existsSync(file) && readFileSync(file, 'utf8') === content) return
  writeFileSync(file, content)
}

const vitePluginBreakpointsScss = () => ({
  name: 'breakpoints-scss',
  buildStart: syncBreakpointsScss,
})

const presets = [
  presetAttributify(),
  presetWind({
    preflights: { reset: false, theme: false },
    dark: { light: '[data-scheme=light]', dark: '[data-scheme=dark]' },
  }),
  presetRemToPx({ baseFontSize: 4 }), // for px by default, like w-100 -> width:100px
]

export const vitePluginUnocss = () => {
  syncBreakpointsScss()

  return [
    vitePluginBreakpointsScss(),
    UnoCSS({
      outputToCssLayers: { cssLayerName: () => 'uno' },
      shortcuts: {
        'flex-center': 'flex items-center justify-center',
      },
      // 限制扫描范围，只处理业务源码，大幅减少扫描时间
      // 排除 node_modules、dist 等目录，只扫描 src 下的业务代码

      content: {
        pipeline: { exclude: ['node_modules/**', 'dist/**', /src\/components\/(ui|controls)\//] },
        filesystem: ['src/**/*.{vue,ts,tsx,js,jsx}', '!src/components/ui/**', '!src/components/controls/**'],
      },

      presets,
      // Legacy business utilities use pixels; shadcn's Tailwind spacing remains 4px.
      postprocess: (utility) => {
        utility.entries.forEach((entry) => {
          if (typeof entry[1] === 'string') entry[1] = entry[1].replaceAll('var(--spacing)', '1px')
        })
      },
      theme: {
        breakpoints,
        spacing: {
          DEFAULT: '0.06250rem',
        },
      },

      transformers: [transformerDirectives(), transformerVariantGroup()] as any,
    }),
  ]
}
