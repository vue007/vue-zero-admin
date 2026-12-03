import AutoImport from 'unplugin-auto-import/vite'

export const vitePluginAutoImport = () =>
  AutoImport({
    include: [/\.[tj]sx?$/, /\.vue$/, /\.vue\?vue/, /\.md$/],
    imports: ['vue', 'vue-router', 'pinia', 'vue-i18n'], // global imports to register
    dirs: ['./src/hooks/*.ts*', './src/components/**.vue'],
    eslintrc: {
      enabled: true,
      filepath: './eslintrc-auto-import.json',
      globalsPropValue: true,
    },
    dts: './src/auto-imports.d.ts',
    resolvers: [(name) => (['Message', 'MessageBox'].includes(name) ? { name, from: '@/lib/feedback' } : undefined)],
  })
