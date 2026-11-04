# 老何的AI内容工作站 · 开发说明

这份文档只讲三件事：**怎么在本地跑起来、怎么改内容、怎么发布上线**。技术细节（令牌、组件、版式规则）写在 `docs/design-spec.md` 与 `docs/site-spec.md` 里，改样式前先看那两份。

## 一、本地跑起来（三个命令）

装一次依赖，之后每天只需要 `npm run dev`：

```bash
npm install      # 第一次，或者 package.json 变了之后
npm run dev      # 本地开发：打开 http://localhost:3000
```

改代码/改文案会自动刷新。想看「上线后的真实样子」（纯静态、没有开发工具），跑：

```bash
npm run build    # 产物在 out/ 目录，一条命令跑完 26 个页面
npm run preview  # 打开 http://127.0.0.1:4173 预览 out/ 里的静态站
```

`npm run build` 必须零报错。报错信息里出现 `WeChatProvider 缺失`，说明有新组件把「加微信」按钮放到了 `app/layout.tsx` 的 `WeChatProvider` 外面；出现 `EPERM .next/trace`，多半是上一次构建的进程没退干净，删掉 `.next` 再跑一次。

## 二、改文案 / 换素材（只改两个地方）

- **文案**：全在 `data/` 目录，按块分文件（`site.ts` 站点信息、`home.ts` 首页、`works.ts` 三件硬作品、`lines.ts` 九条线、`courses.ts` 四阶课）。页面文件里不写文案，改文案不用碰 `app/`。
- **素材**：微信号、邮箱、二维码图、域名这四样集中在 `data/site.ts` 顶部，代码里标了 `TODO(素材)`。填上微信号、把二维码放进 `public/wechat/qr-a.png`、再把 `qrSrc` 改成 `/wechat/qr-a.png`，全站的加微信入口、弹层、页脚、底部固定条会一起生效——现在没有素材，所以页面上显示的是「二维码待补」「邮箱待补」，这是故意的，不是坏图。

## 三、发布到 EdgeOne Pages

1. 本地 `npm run build` 通过，确认 `out/index.html` 存在。
2. 腾讯云 EdgeOne Pages 新建项目 → 选「直接上传」或连 Git 仓库；构建命令 `npm run build`，输出目录 `out`，Node 版本选 20 或以上。
3. 发布后先用平台给的默认域名访问（免备案、自动 HTTPS）。**自定义域名放到第二步**：绑自有域名要确认走的是海外/边缘节点，国内节点需要 ICP 备案，且个人备案对「课程售卖」内容有审核风险。

上线前必查四项：把手机连 4G 打开首页看首屏多久出来；点「加微信」能弹二维码、能复制微信号；在手机上往下滑到底，页脚三条声明都在；`out/` 里没有 `_shots`、`.next` 这类开发目录。
