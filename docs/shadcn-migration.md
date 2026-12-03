# shadcn-vue 迁移

`feat/elementplus` 固定在迁移前的 main（97699bc）。`feat/shadcn` 从同一提交开始重构；main 未改动。分支目前仅创建于本地。

## 组件与业务边界

`ui/` 是可编辑的 shadcn-vue 源码，保留 MIT 许可证。`primitives/` 是本项目的业务属性适配层，底层使用 shadcn-vue 和 Reka UI，支持现有状态枚举、远程选项、树选择、上传等业务用法。新增页面可以直接使用 `ui/`；通用 CRUD 继续使用 `Ze*`。

保留认证请求、RBAC 导航、路由裁剪、Tab 缓存、分页协议及 `useApi/useForm/useTable/useModal` 契约。前后端接口未变更，后端与 SQL 无需同步部署或初始化。

## 适配契约

- 表单使用 async-validator，继续支持 required、email、正则、回调/异步校验和字段推导；`validate()` 失败时拒绝 Promise，`setFields/resetFields/clearValidate` 可继续使用。
- 表格使用 shadcn Table，支持 Schema/模板列、插槽、树形展开、选择、排序和列显隐。只保留项目实际使用的实例方法；不再承诺 Element Plus 内部 store、布局或列实例 API。
- 弹窗和抽屉使用 Dialog/Sheet，继续自动连接内嵌表单。确认删除与输入原因使用 AlertDialog；通知使用 Sonner。一次性凭证弹窗保留禁止 Escape、遮罩和关闭按钮的约定。
- 树权限选择保留父子联动、半选、全选、展开与过滤，不将层级结构转换成平面列表。
- 日期、时间与文件输入使用浏览器原生控件；日期字段继续遵循 value-format；日期区间分别输入起止值。Transfer 字段使用多选列表。
- `el-*` SVG 名称保留现有静态图标资产的标识，它们不依赖 Element Plus 运行时。

## 样式与扩展

主题继续由 `src/styles/theme/` 和 `theme-colors.ts` 管理，命名空间统一为 `--ze-*`。`ui.css` 将其映射为 `--primary`、`--background`、`--border` 等语义变量。

CSS 层顺序为 reset → theme → base → uno → components → utilities → app。UnoCSS 业务间距使用像素；Tailwind 使用自己的 spacing。不要恢复未分层的全局 reset，也不要让 UnoCSS 扫描 ui/controls 源码。

通过 `components.json` 添加组件后，如官方组件将 variants 定义在 index.ts，请提取到 variants.ts 以满足仓库的 import/no-cycle 规则。

## 本地验证

```bash
pnpm type-check
pnpm test:unit
pnpm lint:check
pnpm build:dev
pnpm build:prod
PLAYWRIGHT_CHANNEL=chrome pnpm test:e2e
```

E2E 使用模拟接口覆盖认证、主题、授权菜单、参数 CRUD、远程租户搜索与一次性接入凭证；真实后端仍应单独做联调验收。

验证结果：类型检查、lint、开发/生产构建、49 项单元测试及 12 项 Chrome E2E 均通过。桌面深浅色（1440px）与手机登录页（390px）已检查，无横向溢出或应用运行时错误。
