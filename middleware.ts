import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * 后台入口的 HTTP Basic Auth 中间件
 * ============================================================================
 *
 * 位置：项目根目录（EdgeOne Pages 官方要求，中间件必须放在项目根，
 *       不是 public/、也不是构建产物 out/ —— 放 public 会被当普通静态文件
 *       原样托管，任何人都能下载到，但永远不会被执行。这个坑已经踩过一次。）
 *
 * 写法：用 Next.js 原生格式（NextRequest / NextResponse）。
 *       EdgeOne 对 Next 项目支持的是「框架原生语法」，不是平台那套
 *       context.next() 格式 —— 混用会在运行时对不上接口直接崩。
 *
 * 为什么用 matcher 而不是手动判断路径：
 *       平台格式的 matcher 实测不生效，但 Next 格式的 matcher 会被 Next 编译进
 *       middleware-manifest.json，EdgeOne 按 manifest 分发，这一层是可靠的。
 *       即便如此，函数体内仍然做了路径校验 —— 两道锁，不指望任何一道单独生效。
 *
 * 安全边界：
 *       - 凭据只从运行时环境变量读，代码里零明文密码。
 *         仓库是公开的，代码里出现密码 = 密码已公开。
 *       - 读不到环境变量返回 503，绝不放行（fail-closed）。
 *         宁可站主自己进不去，也绝不让后台在无人察觉的情况下裸奔。
 *       - 这层挡的是「路人打开后台页面」。Sveltia 登录 GitHub 用的是第二层
 *         凭据（GitHub PAT），由 GitHub 校验，不归这里管。
 *
 * 不做的事（有意为之）：
 *       - 不做失败次数限制 / 封 IP（边缘层做这个需要 KV 存计数，本期不上）
 *       - 不做密码哈希（Basic Auth 每请求发明文，存哈希不增加实际安全性）
 */

const REALM = "Laohe Admin";

/** 认证类响应一律不许缓存，避免错密码的 401 被 CDN 缓存后把正确密码也挡住 */
const NO_STORE = "no-store, no-cache, must-revalidate, max-age=0";

/**
 * matcher 只用来「排除静态资源」，不用来「圈定后台」。
 *
 * 【2026-12-09 修正】上一版写的是 ["/admin", "/admin/:path*"]，上线后实测有洞：
 *   /ADMIN/   → 200，能直接打开后台
 *   /admin//  → 200，能直接打开后台
 * 原因是 matcher 是精确的、大小写敏感的字符串匹配，这两种写法都不命中，
 * 中间件压根不执行，请求直接落到静态文件上。
 *
 * 改成「匹配除静态资源外的所有请求」，让函数自己判断 —— 判断逻辑在
 * normalizePath 里，会做解码、去点段、合并空斜杠、转小写，
 * /ADMIN/、/admin//、/admin/./、/x/%2e%2e/admin/ 这些变体全部收敛到 /admin。
 *
 * 代价是所有页面请求都会进一次中间件。但非后台路径在函数第一行就
 * return NextResponse.next()，只有一次字符串处理，边缘执行开销可忽略。
 * 用「可能多跑一点点」换「一个绕过口都不留」，这个交换是划算的。
 */
export const config = {
  matcher: ["/((?!_next/static|_next/image|_next/data|fonts|uploads|favicon\\.ico).*)"],
};

/**
 * 把请求路径规整成用于比对的规范形式。
 *
 * 静态托管对路径的处理比想象中宽松，下面这些写法都可能落到同一个文件上，
 * 漏掉一种，"判断路径"就等于白写：
 *   /ADMIN/   /admin//   /admin/./index.html
 *   /admin/%69ndex.html      （百分号编码）
 *   /x/%2e%2e/admin/         （解码后 = /admin/）
 * 所以顺序是：先解码 → 反斜杠归一 → 解析 . 和 .. → 合并空段 → 转小写。
 * 只影响"是否拦截"的判断，命中后原请求原样往下走，不改真实路径。
 */
function normalizePath(rawPathname: string): string {
  let p = String(rawPathname || "/");

  // 百分号编码先还原。编码本身是坏的（%zz 之类）就退回原始串继续判断。
  try {
    p = decodeURIComponent(p);
  } catch {
    /* 保留原始串 */
  }

  // 部分服务器把 \ 当分隔符处理，一并归一
  p = p.replace(/\\/g, "/");

  // 逐段解析，丢弃空段和 "."，遇到 ".." 回退一级（不让越权路径逃出前缀判断）
  const segments: string[] = [];
  for (const seg of p.split("/")) {
    if (seg === "" || seg === ".") continue;
    if (seg === "..") {
      segments.pop();
      continue;
    }
    segments.push(seg);
  }

  // 小写：静态托管在大小写不敏感的文件系统上时 /Admin/ 也能打开后台
  return "/" + segments.join("/").toLowerCase();
}

/**
 * 解析 Authorization 头里的 Base64 凭据，返回 "用户名:密码" 原文；解不开返回 null。
 *
 * atob 只能给出「按字节拼成的 latin1 字符串」，浏览器发的是 UTF-8 字节，
 * 所以密码含中文时直接 atob 会得到乱码并永远比对不上。有 TextDecoder 就按
 * UTF-8 还原一遍；纯 ASCII 密码走哪条路结果都一样。
 */
function decodeBasicPayload(encoded: string): string | null {
  let binary: string;
  try {
    binary = atob(encoded);
  } catch {
    return null;
  }
  try {
    if (typeof TextDecoder !== "undefined") {
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      return new TextDecoder("utf-8").decode(bytes);
    }
  } catch {
    /* 退回 latin1 结果 */
  }
  return binary;
}

/** 401：没凭据或凭据不对。带 WWW-Authenticate 浏览器才会弹原生登录框 */
function unauthorized(): NextResponse {
  return new NextResponse("需要输入后台用户名和密码。", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="' + REALM + '", charset="UTF-8"',
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": NO_STORE,
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

/** 503：环境变量没配好 —— 故障现场，明确锁死，绝不放行 */
function misconfigured(): NextResponse {
  return new NextResponse(
    "后台口令未配置，已默认关闭访问。请在 EdgeOne 控制台为本项目设置 ADMIN_USER / ADMIN_PASS 环境变量。",
    {
      status: 503,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": NO_STORE,
        "X-Robots-Tag": "noindex, nofollow",
      },
    }
  );
}

/**
 * 旧地址退役表（2026-12-21 三独立页改版）。
 *
 * 键是 normalizePath 之后的路径：已解码、已去尾斜杠、已转小写 ——
 * 所以 /wheels/house/、/WHEELS/House、/wheels/house// 都会命中同一条。
 * 目标一律写带尾斜杠的站内地址（trailingSlash: true），并给 301（永久），
 * 让搜索引擎把旧地址的权重带到新页。
 *   原双轮子页 /wheels/house/ → 家居雷达档案 /laohe-jiaju/
 *   原双轮子页 /wheels/ai/    → AI 内容实验田 /shiyantian/
 *   原合作详情 /cooperation/gongzuofang/ → 线下训练营独立页 /xunlianying/
 *      （gongzuofang.md 保留不动，仍是训练营正文真源；/cooperation/ 列表里已改指新页）
 * 2026-12-24（T15，站主）：/works/ 作品列表页撤掉 —— 旧地址 301 到 家装双轮子页
 *   /laohe-jiaju/（作品只留「账号体系」一条，入口只在该子页的 works 区）。
 *   normalizePath 已去尾斜杠，所以 /works/ 与 /works 都命中这一条。
 */
const LEGACY_REDIRECTS: Record<string, string> = {
  "/wheels/house": "/laohe-jiaju/",
  "/wheels/ai": "/shiyantian/",
  "/cooperation/gongzuofang": "/xunlianying/",
  "/works": "/laohe-jiaju/",
};

export function middleware(request: NextRequest) {
  try {
    const normalizedPath = normalizePath(request.nextUrl.pathname);

    // 旧地址 301 到新页：放在 admin 判断之前（两者路径不会重叠）
    const legacyTarget = LEGACY_REDIRECTS[normalizedPath];
    if (legacyTarget) {
      return NextResponse.redirect(new URL(legacyTarget, request.url), 301);
    }

    const isAdmin =
      normalizedPath === "/admin" || normalizedPath.startsWith("/admin/");

    // 非后台路径原样放行。matcher 通常已经挡在外面，这里是第二道保险。
    if (!isAdmin) {
      return NextResponse.next();
    }

    const expectedUser = (process.env.ADMIN_USER || "").trim();
    const expectedPass = (process.env.ADMIN_PASS || "").trim();

    // fail-closed：任一项为空都当没配。空字符串是最容易被忽略的"配了但其实没配"。
    if (!expectedUser || !expectedPass) {
      return misconfigured();
    }

    const auth = request.headers.get("authorization") || "";
    // 认证方案名大小写不敏感（RFC 7617），"basic " 和 "BASIC " 都要认
    if (auth.length > 6 && auth.slice(0, 6).toLowerCase() === "basic ") {
      const decoded = decodeBasicPayload(auth.slice(6).trim());
      if (decoded !== null) {
        // 必须用**第一个**冒号切分：用户名里不会有冒号，密码里可以有
        const separator = decoded.indexOf(":");
        if (separator > -1) {
          const user = decoded.slice(0, separator);
          const pass = decoded.slice(separator + 1);
          if (user === expectedUser && pass === expectedPass) {
            return NextResponse.next();
          }
        }
      }
    }

    return unauthorized();
  } catch {
    /*
     * 兜底。
     *
     * 这里选「放行」而不是「拒绝」，理由：异常一旦发生，往往是整个中间件
     * 环境出了问题，此时一律 503 等于用后台的一个 bug 把整站打死，
     * 站主连进去排查的机会都没有。放行的代价是「这一次后台可能没拦住」，
     * 远小于「全站打不开」。
     *
     * 兜底分支不许再调 atob / decodeURIComponent / process.env ——
     * 刚才抛异常的很可能正是它们之一，再调一次等于原地复现同一个崩溃。
     */
    return NextResponse.next();
  }
}
