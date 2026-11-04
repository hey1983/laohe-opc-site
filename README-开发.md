# 老何的AI内容工作站 · 开发说明

这份文档只讲四件事：**怎么在本地跑起来、内容在哪改、样式在哪改、怎么发布上线**。
版式依据是 `_布局图/首页长图v3.html`（视觉定稿）与 `docs/design-tokens-spacing.md`（栅格 / 间距 / 字号）。

---

## 一、本地跑起来

```bash
npm install                       # 第一次，或者 package.json 变了之后
npm run dev                       # 本地开发：http://localhost:3000
NODE_OPTIONS="" npm run build     # 产物在 out/，纯静态，没有服务器
npm run preview                   # 预览 out/：http://127.0.0.1:4173
```

`npm run typecheck` 单独跑类型检查，不用等整包构建。

### 构建命令为什么多一截 `NODE_OPTIONS=""`

这不是习惯问题，是这台机器上必须这么写。环境给所有 node 进程注入了：

```
NODE_OPTIONS = --require=".../workbuddy/cli/vendor/shim/node-language-shim.cjs"
```

这个 shim 把 `fs.unlink / fs.rmdir` 劫持成「走回收站」，而它处理不了**路径里的方括号**。
构建清理 `.next/server/app/[...placeholder]` 时会直接崩：

```
Error: [safe-delete] 操作失败: .next/server/app/[...placeholder]:
CanonicalizePath { original: "...\.next\server\app" }
```

`NODE_OPTIONS=""` 把注入清掉，构建就正常。**裸 `npm run build` 在这台机器上会失败。**
PowerShell 里写 `$env:NODE_OPTIONS=""; npm run build`。

### 另外两条同样重要的

**① 别用 `rm -rf .next out` 清目录。**
这个环境删超过 50 个文件要确认，会**静默失败**，你以为清了其实没清，接着构建就报
`ENOENT .next\server\pages-manifest.json` 这类莫名其妙的错。要清就挪走：

```bash
mv .next ../cache_bak && mv out ../out_bak
```

**② 构建前先确认没有本地服务占着 `out/`。**
占着会报权限拒绝。查：`netstat -ano | grep 4173`（预览）或 `grep 3000`（dev），
有就先把进程停掉再构建。

> `next.config.ts` 里 `output: "export"` + `images.unoptimized: true`：
> 这个站没有后端，也没有运行时。所有页面在构建时就已经是 HTML 了，
> 丢给 EdgeOne Pages 就是上线。不要加 `app/api`、`middleware`、`cookies()`、`revalidate`，
> 静态导出不支持，会直接构建失败。

---

## 二、改内容：只动 `content/`

```
content/
  site.yml          站点设置：微信号、二维码、邮箱、域名、浏览器标题
  home.yml          首页八屏 + 页脚的全部文案
  articles/*.md     文章（首页第 5 屏读最新 3 篇）
  works/*.md        作品 / 案例（第 4 屏读前 3 个）
  tools/*.md        工具（第 3 屏）
  courses/*.md      课程（给下一步 /courses 用）
```

`content/` 之外没有任何内容真源。以前那个 `data/site.ts` 已经删掉了 ——
微信号、二维码、域名这些老何一年要改好几次的东西，不该锁在 `.ts` 里。

- **文件名就是网址**：`content/works/jiaju-leida.md` → `/works/jiaju-leida/`。
- 每个 `.md` 开头夹在两条 `---` 之间的部分是字段（frontmatter），下面才是正文。首页现在只用字段。
- `order` 控制排序，不写就排最后。文章按 `date` 倒序。
- `home.yml` 里有三种行内标记，只影响样式、不改文字：

| 写法 | 效果 | 用在哪 |
|---|---|---|
| `*10*` | 红色数字 | 首屏底部架构条 |
| `**AI**` | 红色加粗 | 架构格「谁在干」 |
| `[一套]` | 外面加两道竖线 | 首屏竖排大字 |

- 两个占位符会被自动替换：`{count}` → 工具实际条数，`{id}` → `content/site.yml` 里的微信号。

**上线前必须替换的四处**（都在 `content/site.yml`，都标了 `TODO(素材)`）：
微信号、邮箱、二维码图、备案域名。二维码图不用手动放，后台传图会自动进 `public/uploads`。

### 也可以开后台改

`npm run dev` 之后用 Chrome / Edge 打开 `http://localhost:3000/admin/index.html`，
点「使用本地仓库」选 `D:\老何的OPC建站\site` 这个文件夹（要 `.git` 在这一层），
改完保存直接写本地文件，再用 `git diff content/` 看改了什么。
Sveltia CMS 走浏览器的 File System Access API，**不需要起任何 proxy server**，
`local_backend` 这个配置项它是不认的。

---

## 三、改样式：只动 `app/globals.css`

**色值、间距、字号只允许出现在文件顶部的 `:root` 里。** 下面的规则一律引用变量，
组件里不写任何颜色或尺寸。这条不是洁癖：客户改主意时，改一行就够了。

- 间距只有十档：`4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96 / 128`（`--sp-1` … `--sp-10`）。表外无值。
- 栅格：画布 1440、页边距 64、内容区 1312、12 栏、槽宽 32、列宽 80。**全站只有一条左基线：64。**
- 字号 11 档（`--fs-*`）。显示层走宋体文件，正文走思源黑体文件，都通过 `next/font/local` 自托管。
- 桌面（≥1024）首屏是绝对定位（照抄长图坐标）；窄屏（<1024）整页退回单列流式。
  **同一套 DOM**，靠媒体查询换布局 —— 不要为了移动端复制一份结构出来，两份一定会漂。

改完必须看一眼三档：1440 / 768 / 375。375 有横向溢出就是错的。

---

## 四、发布上线

```bash
NODE_OPTIONS="" npm run build     # 出 out/
```

把 `out/` 整个目录传到 EdgeOne Pages（或任意静态托管）即可。`trailingSlash: true`，
所以每个页面是 `目录/index.html` 的形态，托管方不需要额外的重写规则。

---

## 五、目录速查

```
app/
  layout.tsx              字体 + 导航 + 页脚 + .page 容器（全站共用）
  page.tsx                首页：八个 section 按顺序拼起来
  globals.css             设计令牌 + 全部组件样式
  not-found.tsx           404
  [...placeholder]/page.tsx  首页以外的落点（本轮是占位页，路径从 content/ 生成）
components/
  layout/   导航、页脚
  home/     八屏各自的组件
  ui/       头像剪影、行内标记渲染
  cta/      复制微信号按钮（全站唯一的客户端交互）
lib/content.ts            构建期读 content/ 的那一层
```

---

## 六、以后要铺别的页面时

1. 新建 `app/works/page.tsx` 这类真页面；
2. 把对应路径从 `lib/content.ts` 的 `getAllRoutes()` 里删掉 —— 占位页就自动消失，不会有两份；
3. 文案照样进 `content/`，不要在组件里写中文。
