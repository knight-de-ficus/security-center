# 前端模板与 Agent 接入指南

本文是开发入口，不替代 `AGENTS.md` 的用户约束。先读 AGENTS，再按本文定位。README 不维护开发说明。

## 1. 定位与边界

这是 React 19 / Next.js 16 App Router / Tailwind v4 的后台前端模板。设计、主题、布局、表单原语与常规数据展示可复用；不是脱离 React 的 HTML 样式包，也不是已接入生产后端的完整业务系统。

当前 23 个页面、中英文两种启用语言。示例漏洞记录使用固定快照日期，业务计算与文案属于演示。不得自行增减页面、路由、语言或安装依赖。不要提交或推送，除非用户明确要求。

| 层       | 入口                                  | 允许依赖                     | 禁止依赖                       |
| -------- | ------------------------------------- | ---------------------------- | ------------------------------ |
| 视觉原语 | `src/components/ui`                   | Base UI、样式、通用工具      | 漏洞数据、API 地址             |
| 通用组合 | `src/components/common`               | 原语、主题、通用翻译         | `main/security/data`、漏洞字段 |
| 业务适配 | `src/components/main/security`        | 通用组合、业务数据、业务翻译 | 将业务条件倒灌进基础原语       |
| 样例     | `main/forms`、`main/tables`、`others` | 通用组件及演示数据           | 新建汇总/工作台路由            |
| 页面     | `src/app/[locale]`                    | 布局、组件、服务端翻译       | 大段交互逻辑                   |

旧 `security/shared/chart`、`metric-summary`、`use-theme-colors` 与旧动画目录是兼容入口，新增业务不要继续依赖这些路径。

## 2. 新 Agent 的启动顺序

1. `git status --short`，确认用户已有改动；不要覆盖其他 Agent 的工作。
2. `npm run check:template` 核对页面集合。菜单在 `src/layout/app-layout/sidebar/data.tsx`，跳转映射在 `src/config/page-redirects.json`。
3. 查看 `package.json`，使用现有库；使用 Next API 前读 `node_modules/next/dist/docs/` 对应文档。
4. 按下面组件索引选型。通用组件先接受数据/回调，业务层负责翻译、单位和数据获取。
5. 新文案加入启用语言 `en.json`、`zh.json`，通用命名空间为 `template`。历史 `ar/de/es` 文件未启用，不能据此宣称支持这些语言。
6. 跑 lint、typecheck、test、check:template、build，再验证真实浏览器。样式改动必须对比现有外观。

## 3. 常用组件索引

| 需要                                 | 入口 / 现有样例页                                            |
| ------------------------------------ | ------------------------------------------------------------ |
| 按钮/输入/选择/复选/开关/滑块/验证码 | `components/ui/*`；`/buttons`、`/form-elements`              |
| 表单/错误关联                        | `ui/field`、`react-hook-form` + zod；`/form-layout`          |
| 通用表格/查询/受控选择               | `common/data-table`；`/basic-tables` 最后一个示例            |
| 折线/柱图                            | `common/chart`；`/charts` 的现有业务适配示例                 |
| 热力图                               | `common/activity-heatmap.tsx`；`/security-components`        |
| 指标带                               | `common/metric-summary.tsx`；`/metric-styles`                |
| 加载/空数据/失败重试                 | `common/async-state.tsx`；通用表格示例可切换四种状态         |
| 弹窗/抽屉/菜单                       | `ui/dialog`、`sheet`、`dropdown`；`/overlays`                |
| 状态标签                             | `ui/badge`，通过 `color`/`variant`；`/alerts`                |
| 布局/卡片/导航                       | `common/component-card`、`ui/sidebar`；`/navigation`         |
| 上传/日历/媒体                       | 现有 `main/forms/form-elements`、`main/calendar` 与 `/media` |

## 4. 最小组合示例

以下包含事件或回调的示例放在 `"use client"` 组件中；不要将函数从 Server Component 直接传给 Client Component。

```tsx
import { Button } from "@/components/ui/button";
import ComponentCard from "@/components/common/component-card";
import Chart from "@/components/common/chart";

<ComponentCard title={t("revenue")}>
  <Chart kind="line" categories={dates} series={series} unit={t("currency")} />
  <Button variant="outline" onClick={refresh}>{t("refresh")}</Button>
</ComponentCard>
```

`Chart` 接受 `kind`（line/bar）、`categories`、`series`、`height`、`horizontal`、`unit`、`formatValue`、`loading`、`error`、`onRetry`。`balance` 仅用于正负净值配色；调用者保证业务语义。不要自行静态 import react-apexcharts。数据表展开入口使用通用翻译。无数据会显示空状态，零是有效数据。

```tsx
import ActivityHeatmap from "@/components/common/activity-heatmap";

<ActivityHeatmap
  categories={dates}
  rows={[{id: "api", label: "API", values: [0, 2, 3]}]}
  unit={t("requests")}
  thresholds={[1, 10, 25, 50, 100]}
  legend={{less: t("less"), more: t("more")}}
/>
```

`categories` 决定列数；每行 values 与列对齐；缺失值显示为无数据，不转换为零；thresholds 须升序、最多五个，表示五级强度的下界。可传 groups 为均分组标题，以及 loading/error/onRetry。

## 5. 表格的数据与状态契约

```tsx
import DataTable, {type DataColumn} from "@/components/common/data-table";
type RecordItem = {id: string; name: string; count: number};
const columns: DataColumn<RecordItem>[] = [
  {id: "name", header: t("name"), value: row => row.name, sortable: true},
  {id: "count", header: t("count"), value: row => row.count, numeric: true, sortable: true}
];
<DataTable data={items} columns={columns} getRowId={row => row.id}
  caption={t("records")} pageSize={10} selectable
  selectedIds={selected} onSelectionChange={setSelected}
  loading={loading} error={error} onRetry={reload}
  renderActions={row => <Button onClick={() => edit(row)}>{t("edit")}</Button>}
/>
```

- `value` 提供排序/搜索原始值，`cell` 提供 React 展示内容；数值用 number 而不是格式化字符串。
- 行 id 必须全局唯一且稳定；缺失值返回 null；排序始终将缺失值放最后。搜索查询变化重置到第一页。
- 本地模式：传完整数据，组件自行查询和分页；`pageSize` 是初始值。
- 服务端模式：同时传 `query`、`total`、`onQueryChange`。`data` 只包含服务器返回的当前页；组件不再本地筛选、排序或切片。query 包含 search、sort、pageIndex（从 0 开始）、pageSize。
- 父级收到 query 后取数，使用 AbortController 取消旧请求，或用请求序号防止旧响应覆盖新响应；total 变化后父级负责校正 query。组件不猜测 API 结构。
- 选择保留跨页 id；页头复选框只改变当前页选择。刷新后无效 id 是否清除由业务决定；受控模式必须回写 selectedIds。
- 批量操作基于 selectedIds，由调用方提供工具栏及接口；不自动删除记录。

## 6. 数据请求与异步表单

`utils/http.ts` 的 `requestJson(url, options)` 返回 unknown，业务层用 zod 校验。支持 fetch 的 method/headers/body/signal；非 2xx 抛 HttpError(status, body)，204 返回 null，非法 JSON 不会当作成功对象。不要把响应中的敏感错误直接展示给用户。

认证、权限、租户、缓存、重试策略由新系统约定。不能把菜单隐藏当作授权；最终授权必须在服务器。

漏洞业务演示 `Vulnerabilities` 新增：

- initialItems：非受控初始数据；items：受控数据；onItemsChange：变更通知。
- onSave：持久化回调，可返回 Promise；组件等成功后更新本地记录。
- loading/error/onRetry：加载状态。

漏洞编辑 `EditForm` 和登录/注册 `form.tsx` 支持异步提交回调；必须 return/await Promise。失败 reject，错误留在表单中，不误报保存成功。登录注册不传回调时仅展示“前端演示未接入认证”，不创建虚假登录态。

react-hook-form 的 isDirty 已用于局部未保存提示；它不是全局路由离开拦截。若目标系统需要阻止离开，应明确业务行为后接入，不要在所有链接上增加未经需求确认的确认框。

## 7. 主题与样式定位

- 总入口 `app/globals.css` 保持原导入顺序；颜色/字体/圆角/阴影由语义变量管理。
- `security.css`：业务布局及语义基础；`component-system.css`：控件；`button-system.css`：按钮。
- `editorial-theme-aliases.css`、`theme-presets.css`、`brand-hierarchy.css`：主题映射；`metric-appearances.css`：指标表现。
- `template-components.css`：新增通用组合的局部布局，选择器必须限定作用域。
- `responsive.css`：跨组件响应式补充。不要在多个位置重复覆盖同一个组件来修补外观。
- `context/theme-context.tsx` 负责模式、系统偏好与主题同步；`utils/editorial-theme.ts`、`theme-appearance.ts`、`workspace-font.ts` 负责持久化与初始化。
- `hooks/use-chart-theme.ts` 将实时 CSS 变量读成图表选项，观察主题及字体变化。不要另维护一份固定配色。

新增卡片使用 `data-card-elevation` 显式声明效果，现有类名仍兼容。调用链：后台 Shell → useCardElevation(rootRef) → data 属性/CSS 变量 → card-elevation.css。只调整样式查 CSS，调整指针行为查 Hook。移植到独立区域时在根元素挂载该 Hook，不重复绑定到同一子树。

## 8. 页面切换动画与导航（统一入口）

业务始终从 `@/i18n/navigation` 导入 Link/useRouter/usePathname/redirect。内部 navigation-core 不应用于普通业务。

调用链：Link.onNavigate / useRouter → navigation-context.run → React useTransition → Next 路由；pending 驱动进度条，ViewTransition 包裹主内容。头部和侧栏不参与内容淡出。

迁移时复制 common/page-transition、context/navigation-context、i18n 导航封装与 CSS，在共用后台布局挂 Provider、Content，在头部挂 Progress。当前 SecurityShell 已完成接入，单个业务页面无需配置动画。

时长统一在 page-transition.css 的 `--motion-page-out`、`--motion-page-in`、`--motion-progress-complete` 修改。默认保留原来的 180ms/240ms/320ms。减少动态效果设置已有处理；浏览器不支持过渡 API 时保持正常导航。

Link 保留原生外链、新窗口、修饰键与下载行为；用户 onNavigate.preventDefault 可以阻止导航。没有 Provider 时退回普通 next-intl Link。useRouter 包装 push/replace/back/forward/refresh。原生浏览器前进后退由 Next/React 接管内容过渡，不能将本地 pending 进度条宣称为全局网络进度。

默认不跨不同根布局提供同一内容动画；登录/注册独立布局不承诺后台过渡效果。key 依据 pathname，查询参数更新不会强制重挂载页面。

## 9. 迁移到新系统

1. 保留 ui/common/hooks、主题工具、CSS、字体/图标资产、国际化及布局；安装依赖使用 lockfile，先 npm ci。
2. 根布局保留 NextIntlClientProvider → ThemeProvider → DirectionProvider → TooltipProvider。后台布局保留导航 Provider 与 Shell。
3. 在新系统的配置中替换名称/菜单/路由/品牌，保留本项目时必须遵守当前页面集合限制。GitHub Pages basePath 在 next.config.ts，prepare-pages 脚本针对当前项目路径。
4. 用自己的数据适配通用组件，逐步替换漏洞演示；不要将 demo data 作为真实接口模型。
5. 按目标契约接入身份认证、API、上传、权限和错误处理；需要服务器能力时不要选择静态导出部署。
6. 运行验证命令，核对路由、主题及现有页面；不要修改 LICENSE 或声明可忽略项目现有许可。

## 10. 验证与剩余边界

Node 建议 24（原生 TypeScript 测试需要 >=22.18）。依次运行：

```text
npm run lint
npm run typecheck
npm test
npm run check:template
npm run build
```

CI 检查 lint、模板契约、纯逻辑测试和静态构建（构建包含类型检查）。地图第三方分发文件和 .taste-skill 临时 QA 工具不纳入 lint，src 不排除。

需要真实浏览器检查导航、键盘焦点、动态状态、主题、390/768/1440 宽度。当前组合组件不承诺虚拟滚动、树表、富文本编辑器或复杂权限框架；需要时先明确需求、复用现有基础、再选择扩展方式。更多页面和更多依赖不是模板完成度的指标。

统计样式 `plain` 的展示名是“默认”，排列第一；保留原存储 id 兼容已保存设置。浅色外观保持原样，深色跟随默认卡片的表面、文字与链接角色，不固定为白底。

统计样式 `plain` 的展示名是“默认”，排在第一项；保留原存储值，兼容已保存偏好。浅色保持既有表现，深色使用默认卡片的背景和浅色文字，不使用高亮数字配色。

## 11. 本轮交付后的开发约定

- 统计样式顺序为“默认 / 深色高亮 / 金属浅灰”。内部持久化 id 仍为 plain/contrast/gradient，旧设置继续有效。
- 默认样式浅色外观保留；深色使用根节点捕获的默认卡片背景、文字、边框、链接角色。不要将 plain 重新解释为固定白底。
- `/form-layout` 现有漏洞表单提供“模拟保存失败”开关，验证异步失败不丢失输入、重试后成功。500ms 延迟只存在于样例，不放进通用组件。
- 通用层仍沿用部分 em-/sec- CSS 类名以保留现有视觉；这些名称不表示依赖漏洞数据，迁移时需要携带样式与语义变量。

## 12. 日历与文件选择接入

- `main/calendar` 保留既有入口及外观，支持 initialEvents（初始值）或 events + onEventsChange（受控集合）。事件类型见同目录 types.ts，演示数据已独立到 data.ts。onEventsChange 是前端集合变更通知，不等于远端持久化成功；业务决定提交/回滚策略。
- `main/forms/form-elements/dropzone/dropzone-input` 支持 onFilesChange、accept、maxSize（字节）、maxFiles、disabled、description、onDropRejected。默认仍为现有图片选择/预览外观。自定义文件类型时同时传相符的 description。文件加入、移除、清空均通知调用方；组件不自动把文件发送到服务器。
- onFilesChange 收到 File[] 后由业务创建 FormData 并执行真实上传；进度、重试、取消及服务端文件引用由目标系统适配。不要把本地 object URL 当作持久化下载地址。
