# AGENTS.md — TailAdmin Pro

Next.js 16 (App Router) · React 19 · strict TypeScript · Tailwind CSS v4 · next-intl v4 · Base UI · react-hook-form + zod · TanStack Table · ApexCharts · FullCalendar · Swiper · flatpickr

- Scripts: `npm run dev`, `npm run build`, `npm run start`, `npm run lint` (`eslint .`). 验证：`npm run typecheck`、`npm test`、`npm run check:template`。Format with Prettier (`prettier-plugin-tailwindcss` sorts classes). Node >= 22.18（建议 Node 24；原生 TypeScript 测试使用类型擦除）。
- Path alias `@/*` → `src/*`. Use it for cross-folder imports; relative imports within a feature folder.
- Don't install new packages without asking the user. Check `package.json` first. Most needs are already covered.

## 用户明确约束：页面与组件归属

- 除非用户明确要求，不得新增、删除、合并、拆分或重命名页面，不得调整页面数量或路由集合。检查、优化、整理和补齐组件不构成调整页面的授权。
- 新增组件或业务原型必须归入职责匹配的现有样例页：表格放表格页，折线图放现有图表页的折线图区域，柱状图放柱状图区域，表单放表单页，弹窗和抽屉放浮层页，统计指标放统计样式页。不得自行创建汇总页、工作台页或原型页。
- 需要跨页复用时提取组件，由业务 Demo 与已有样例页共同引用；不得以复用为由改变页面结构或数量。
- 修改前后核对页面与路由清单。只有用户明确要求的页面变动才可执行；不确定时先完成现有页面内的工作，再说明确实需要确认的结构变动。

## 用户明确约束：先完成明确工作，再核实不明确事项

- 任何不明确的内容都必须与用户核实，包括意图、范围、页面归属、行为和验收标准。不得把自己的推断当作用户已经确认的要求。
- 核实之前，先把所有已经明确、且不依赖该答案的工作做好；把可独立完成的实现、修复和验证推进到具体、可审查的结果，再集中提出确实需要用户回答的问题。
- 尚未核实的部分不得擅自实施；等待核实时继续完成其他明确事项，不因此暂停全部工作。
- 核实问题应说明具体不明确之处、它影响的决定，以及已经完成的明确工作。用户已经明确表达或授权的内容，不重复询问。
- 本约束旨在同时避免擅自理解需求和过早打扰用户：不以少问问题为由猜测，也不以存在问题为由把已明确的工作留给用户。

## Agent 快速入口

先读 `docs/frontend-template.md`：包含分层、可复制示例、数据/异步契约、主题及动画调用链、迁移步骤与能力边界。验证结果在 `docs/frontend-validation.md`。不要修改 README。

## Repo map（与当前源码一致）

- `src/app/[locale]/(admin)/`：后台布局；23 个业务/样例页面清单见下表，`scripts/page-inventory.json` 是检查基准。
- `src/app/[locale]/(full-width-pages)/`：登录、注册与错误页面。
- `src/components/ui/`：Base UI 控件原语；不导入业务数据。
- `src/components/common/`：通用组合组件：`data-table/`、`chart/`、`activity-heatmap.tsx`、`metric-summary.tsx`、`async-state.tsx`、`page-transition/`。
- `src/components/main/security/`：漏洞业务演示及适配层，不是新系统基础组件的依赖入口。
- `src/components/main/forms/`、`main/tables/`、`others/`：现有样例；通用能力必须在职责匹配的已有页演示。
- `src/layout/app-layout/`：头部与侧边栏；菜单数据 `sidebar/data.tsx`。
- `src/i18n/navigation.ts`：统一公开导航入口。`navigation-core.ts` 仅供导航封装内部使用。
- `src/context/`：主题与导航状态；`src/hooks/`：移动端、卡片效果和图表主题读取。
- `src/utils/`：主题预设/持久化、字体、HTTP、纯函数；`src/app/*.css`：语义样式及主题变量。

## 复用契约

- 新业务优先使用 `components/common` + `components/ui`，传数据、标签、回调；不得从通用层反向导入漏洞数据或翻译。
- `DataTable` 支持本地搜索/排序/分页/受控选择；服务端模式传 `query`、`total`、`onQueryChange`，由调用方取数并处理请求取消。
- 图表使用 `common/chart`，传 `unit` 或 `formatValue`；热力图传 `rows`、`categories`、`unit`、可选分组和阈值。
- 异步保存回调必须返回 Promise，失败必须 reject；等待成功后再关闭编辑界面，错误留在表单内。不要吞掉失败后假报成功。
- 现有 `security/shared` 中兼容入口保留；新增功能直接导入通用入口。
- 保持当前视觉规范，重构后对比桌面/手机、明暗主题；不得以抽象为由降低现有样式质量。

## Components

- **Files and folders are kebab-case** (`card-header.tsx`, `use-mobile.ts`). Components use `export default function`.
- **One widget, one folder**: `index.tsx` composes the parts; split sections into sibling files (`card-header.tsx`, `transaction-row.tsx`) and keep static data/types/helpers in `data.ts`, `types.ts`, `utils.ts`. No monolithic files.
- Define a typed props interface per sub-component. Keep state in the container (`index.tsx`) and keep the parts presentational.
- Build from `@/components/ui/*` primitives before raw HTML or new libraries. They wrap `@base-ui/react` and use `cva` variants. Add a variant there instead of overriding styles at call sites. Merge classes with `cn` from `@/utils`.
- Pages: `PageBreadcrumb` (`@/components/common/page-breadcrumb`) at the top, sections wrapped in `ComponentCard` (`@/components/common/component-card`). Static `export const metadata` per page.
- Modals/drawers: `@/components/ui/dialog` / `sheet`. Tooltips: `@/components/ui/tooltip` (provider is already in the root layout).
- Add `"use client"` for hooks, event handlers, or browser APIs. Server layouts/pages inside `[locale]` call `setRequestLocale(locale)`.
- Global state: `useTheme` (`@/context/theme-context`) and `useSidebar` (`@/components/ui/sidebar`). Don't add new providers without need.
- **Forms**: `react-hook-form` + `zodResolver` with a zod schema, rendered with `ui/field` + `ui/input` (see `others/auth/sign-in/form.tsx`).
- **Tables**: `@tanstack/react-table` rendered through `@/components/ui/table` (see `common/data-table/`).
- **Charts**: always `const ReactApexChart = dynamic(() => import("react-apexcharts"), { ssr: false })`, never a static import.
- **FullCalendar / Swiper / flatpickr**: imported inside a `"use client"` component (see `main/calendar/`, `others/ui-elements/carousels/`, `main/forms/form-elements/default-inputs/date-picker-input.tsx`). Follow that pattern.
- **Icons**: each icon is `src/icons/<kebab-name>.tsx` exporting `function NameIcon(props: IconProps)`, re-exported from `src/icons/index.tsx`. Import from `@/icons`. Never inline SVG in components. (Multi-color assets like the flags are `.svg` files re-exported via SVGR.)

## i18n (next-intl)

- `Link`, `useRouter`, `usePathname`, `redirect` come from `@/i18n/navigation`, never `next/link` / `next/navigation`. (`notFound` and `useParams` from `next/navigation` are fine.)
- 当前启用 `en`、`zh`，默认 `zh`，`localePrefix: "always"`，例如 `/zh/charts`。见 `routing.ts`。
- `ar/de/es` 消息文件是历史保留，不代表启用语言；不要擅自增加语言或路由。
- Client: `useTranslations("ns")`；Server: `getTranslations("ns")`。
- 新增通用文案放 `template` 命名空间，中英文必须完整；保留历史语言时同步键结构。现有部分英文样例尚未全量翻译。
- RTL 样式兼容继续保留；启用语言需用户另行授权。

## Styling (Tailwind v4)

- The theme lives in `src/app/globals.css` under `@theme`. There is no `tailwind.config`, so don't create one. Plugins: `@tailwindcss/forms`, `tw-animate-css`.
- Use tokens only, with no hex or pixel values in `className`:
  - Colors: `brand-50…950`, `gray-*`, `white`, `black`, `current`, `transparent`, plus Tailwind defaults.
  - Type: `font-outfit`, `text-heading-one…six`, `text-title-sm` / `text-title-lg`, plus standard sizes.
  - Shadows: `shadow-theme-xs…xl`, `shadow-focus-ring`, `shadow-tooltip`, `shadow-datepicker`, `shadow-slider-navigation`, `drop-shadow-4xl`.
  - Breakpoints: `2xsm` (375), `xsm` (425), `3xl` (2000) plus defaults. Z-index: `z-1`, `z-9`, `z-99` … `z-999999`.
  - Exception: chart option objects (`ApexOptions.colors`) take hex values copied from `@theme` (read live semantic CSS variables with `use-chart-theme`).
- **Dark mode is class-based** (`.dark`)。语义变量随主题变化；使用语义类时不必重复 `dark:`，直接使用固定颜色时必须验证明暗主题。
- **Logical properties only** (RTL). Use `ms/me`, `ps/pe`, `start/end`, `border-s/e`, `rounded-s/e/ss/se/es/ee`, `text-start/end`, never `ml/mr`, `pl/pr`, `left/right`, `border-l/r`, `rounded-l/r`, `text-left/right`.
  - Flip directional glyphs (arrows, chevrons, prev/next) with `rtl:rotate-180` or `rtl:-scale-x-100`.
  - Mirror sliding elements: `-translate-x-full rtl:translate-x-full`. Use `ltr:` / `rtl:` for any other directional override.
- Reuse existing `@utility` classes in `globals.css` (`menu-item-*`, `menu-dropdown-*`, `nav-icon-item-*`, `docs-menu-item-*`, `docs-border-item-*`, `custom-scrollbar`, `no-scrollbar`) before adding new ones.
- Third-party overrides (ApexCharts, flatpickr, Swiper, simplebar, Prism, FullCalendar) go in the "third-party libraries CSS" section at the bottom of `globals.css`, in the existing `@apply` style. Their base CSS is imported in the root `layout.tsx`.

## 项目部署与页面说明（由 README 迁入）

## GitHub Pages

The site is configured for https://knight-de-ficus.github.io/security-center/.
The entry point opens the Chinese dashboard; English is available at `/security-center/en/`.

1. Push this project to the `knight-de-ficus/security-center` repository.
2. In **Settings → Pages → Build and deployment**, select **GitHub Actions** as the source.
3. Push to the repository's default branch (or run the workflow manually on that branch) to build and deploy.

The workflow runs `npm ci` and `npm run build` on Node.js 24 for pushes and pull requests. Only the default branch deploys to Pages. No additional secrets are required.

To reproduce the static build in PowerShell:

```powershell
$env:GITHUB_PAGES = "true"
npm run build
node scripts/prepare-pages.mjs
Remove-Item Env:GITHUB_PAGES
```

Static output is written to `.next-pages/`. Regular `npm run dev` and server builds retain their existing root URL configuration. GitHub Pages uses pre-rendered locale routes and does not run the Next.js proxy or server redirects.

## 页面与侧边栏

系统共 23 个页面（不重复计算中英文版本和旧地址跳转页），每个页面在侧边栏有一个入口。

| 分组                    | 入口                                                 | 路由                                                                      |
| ----------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------- |
| 漏洞运营                | 安全总览、趋势分析、漏洞管理                         | `/`、`/trends`、`/vulnerabilities`                                        |
| 组件与样例 · 基础组件   | 按钮、头像、反馈与状态、弹窗与浮层、导航与布局       | `/buttons`、`/avatars`、`/alerts`、`/overlays`、`/navigation`             |
| 组件与样例 · 表单       | 表单控件、完整表单                                   | `/form-elements`、`/form-layout`                                          |
| 组件与样例 · 表格       | 基础表格                                             | `/basic-tables`                                                           |
| 组件与样例 · 数据可视化 | 仪表盘样例、统计样式对比、折线图与柱形图、活动热力图 | `/dashboard-widgets`、`/metric-styles`、`/charts`、`/security-components` |
| 组件与样例 · 页面样例   | 图片与视频、日历、登录、注册、空白与空状态、错误页面 | `/media`、`/calendar`、`/signin`、`/signup`、`/blank`、`/error-404`       |
| 设置                    | 主题设置、个人资料                                   | `/theme-settings`、`/profile`                                             |

组件工作台已移除：按钮组合并入按钮，搜索选择、滑块和验证码并入表单控件，进度和加载状态并入反馈与状态，弹窗、抽屉与菜单归入弹窗与浮层，标签页、折叠区域、分页和布局预览归入导航与布局。重复的输入框、头像、上传和表格预览复用原有样例；活动热力图不再重复嵌入三个业务页面。

折线图与柱形图合并为 `/charts`，图片与视频合并为 `/media`，状态标签合并到 `/alerts`。旧地址映射维护在 `src/config/page-redirects.json`：本地服务使用永久重定向，GitHub Pages 构建时生成静态跳转页。

业务组件直接加入对应的现有样例页，不设单独的汇总页：

| 组件                                             | 现有页面                 |
| ------------------------------------------------ | ------------------------ |
| 优先处理表格、可筛选台账、分页与详情联动         | `/basic-tables`          |
| 新增与修复折线图、净修复柱图、修复时长、类型分布 | `/charts` 的对应图表区域 |
| 编辑表单、校验与未保存提示                       | `/form-layout`           |
| 详情抽屉与处理记录                               | `/overlays`              |
| 快照指标带与空数据状态                           | `/metric-styles`         |
| 严重程度与处理状态标签                           | `/alerts`                |
| 风险分析组合、团队风险与修复队列                 | `/dashboard-widgets`     |

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
