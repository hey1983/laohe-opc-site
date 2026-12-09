/**
 * EdgeOne Makers 边缘中间件 —— 只做一件事：给 /admin/ 套一层 HTTP Basic Auth
 * ============================================================================
 *
 * 这个文件为什么放在 public/ 而不是项目根目录：
 *   本工程是 Next.js 静态导出（next.config.ts → output: 'export'），EdgeOne 上
 *   属于 Git 集成模式，构建产物目录是 out/，平台读的是 **部署根目录** 下的
 *   middleware.js。public/ 里的文件会被 npm run build 原样复制到 out/，
 *   所以 public/middleware.js → out/middleware.js，正好落在平台要读的位置。
 *   （放项目根目录则不会进 out/，平台读不到，等于没装。）
 *
 * 为什么不用 export const config = { matcher: [...] }：
 *   在本平台实测 matcher **不生效** —— 写了也只是文档意义上的，中间件照样对
 *   所有请求执行。既然拦不住，就必须自己在代码里判断 url.pathname，否则要么
 *   拦不到 /admin/，要么把整站都拦了。这是本文件最重要的一处「反直觉」。
 *
 * 为什么环境变量读不到时必须返回 503（fail-closed）：
 *   /admin/ 是内容后台入口。如果因为「读不到密码」就顺手放行，那么任何一次
 *   环境变量误删、改名、拼错、只在 preview 环境配了而 production 没配，都会
 *   让后台重新变成公网裸奔 —— 而且不会有人发现，因为站点看起来一切正常。
 *   所以这里选择「宁可自己进不去，也绝不让别人进去」：配错就整块锁死并报 503，
 *   故障会立刻暴露在站主眼前，而不是暴露在搜索引擎和爬虫面前。
 *
 * 安全边界（写清楚，别指望它做更多）：
 *   - 这层只保护 /admin/ 及其子路径（含 /admin/config.yml、/admin/index.html）。
 *   - 用户名密码来自平台环境变量 ADMIN_USER / ADMIN_PASS，代码里没有任何默认值，
 *     仓库是公开的，所以这一点是硬约束：代码里出现明文密码 = 密码已公开。
 *   - 它挡的是「路人打开后台页面」。Sveltia CMS 登录 GitHub 用的是第二层凭据
 *     （GitHub PAT），那层由 GitHub 自己校验，不归这里管。
 *   - 本文件会被原样复制到 out/ 并被静态托管，所以 https://laoheai.com/middleware.js
 *     大概率可以被下载到。里面没有密码，也没有密钥，只有「后台路径叫什么、
 *     realm 叫什么」这种公开信息，因此无害；反过来，正因为它必须能被平台读取，
 *     它就不可能藏起来。真正的秘密只存在于平台环境变量里。
 *
 * 本文件不做的事（有意为之，别以为是漏了）：
 *   - 不做登录失败次数限制 / 封 IP（边缘层做这个需要 KV 存计数，本期不上）
 *   - 不写访问日志（会把每次扫描的 401 都记下来，噪音大、也没地方看）
 *   - 不做密码哈希比对（密码以明文形式存在平台环境变量里，比的是明文相等）
 */

/** 受保护路径前缀。改这里等于改后台地址，谨慎。 */
const ADMIN_PREFIX = "/admin";

/** 浏览器弹框上显示的标题文案 */
const REALM = "Laohe Admin";

/** 认证类响应一律不许缓存，避免错密码的 401 被 CDN 缓存后把正确密码也挡住 */
const NO_STORE = "no-store, no-cache, must-revalidate, max-age=0";

/**
 * 把请求路径规整成用于比对的规范形式。
 *
 * 目的：静态托管平台对路径的处理比想象中宽松，下面这些写法都可能落到同一个
 * 文件上，只要漏掉一种，"手动判断路径"就等于白写：
 *   /ADMIN/  /admin//  /admin/./index.html  /admin/index.html
 *   /admin/%69ndex.html        （百分号编码）
 *   /x/%2e%2e/admin/           （解码后 = /x/../admin/ = /admin/）
 * 所以顺序是：先解码 → 反斜杠归一 → 解析 . 和 .. → 合并空段 → 转小写。
 * 注意：这里只影响"匹配判断"，命中后原请求原样往下走，不会破坏真实路径。
 */
function normalizePath(rawPathname) {
  let p = String(rawPathname || "/");

  // 百分号编码先还原。万一编码本身是坏的（%zz 之类），退回原始串继续判断。
  try {
    p = decodeURIComponent(p);
  } catch (_) {
    /* 保留原始串 */
  }

  // 部分服务器把 \ 当分隔符处理，一并归一
  p = p.replace(/\\/g, "/");

  // 逐段解析，丢弃空段和 "."，遇到 ".." 回退一级（不让越权路径逃出前缀判断）
  const segments = [];
  for (const seg of p.split("/")) {
    if (seg === "" || seg === ".") continue;
    if (seg === "..") {
      segments.pop();
      continue;
    }
    segments.push(seg);
  }

  // 小写：静态托管在大小写不敏感的文件系统上时 /Admin/ 也能打开后台，比对也得不敏感
  return "/" + segments.join("/").toLowerCase();
}

/** 判断规整后的路径是否属于后台 */
function isAdminPath(normalizedPath) {
  return (
    normalizedPath === ADMIN_PREFIX ||
    normalizedPath.startsWith(ADMIN_PREFIX + "/")
  );
}

/**
 * 解析 Authorization 头里的 Base64 凭据。
 * 返回 "用户名:密码" 的原文；解不开返回 null。
 *
 * atob 只能给出「按字节拼成的 latin1 字符串」，浏览器发的是 UTF-8 字节，
 * 所以如果密码含中文，直接 atob 会得到乱码并永远比对不上。有 TextDecoder 时
 * 按 UTF-8 还原一遍；纯 ASCII 密码走哪条路结果都一样。
 */
function decodeBasicPayload(encoded) {
  let binary;
  try {
    binary = atob(encoded);
  } catch (_) {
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
  } catch (_) {
    /* 退回 latin1 结果 */
  }
  return binary;
}

/** 401：没凭据或凭据不对，附带 WWW-Authenticate 才会让浏览器弹原生登录框 */
function unauthorized() {
  return new Response("需要输入后台用户名和密码。", {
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
function misconfigured() {
  return new Response(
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
 * 兜底锁死：异常状态下命中后台路径时返回的 503。
 * 故意不复用 misconfigured() 的文案 —— 这里的语义是"出错了，先关着"，不是"没配"。
 */
function emergencyLocked() {
  return new Response("后台暂时不可用。", {
    status: 503,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": NO_STORE,
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

export function middleware(context) {
  // 为什么必须有这层最外层 try/catch（这是全文件唯一的整站级风险点）：
  // 本平台的 config.matcher 不生效，中间件对**所有**请求执行 —— 首页、栏目页、
  // /_next/* 静态资源全都过这里。也就是说：这个文件里任何一个未被捕获的异常，
  // 挂掉的不是 /admin/，而是**整个站点**。
  // 前面各处的 try/catch 只兜住了 atob / decodeURIComponent / TextDecoder，
  // 而 new URL(request.url) 本身、以及 context / request 的读取，都在外面。
  // 所以这里再兜一层，且兜底分支必须做到"零可能再抛异常"。
  try {
    return handleRequest(context);
  } catch (_) {
    return emergencyFallback(context);
  }
}

/**
 * 异常兜底。
 *
 * 设计原则（两条都不能动）：
 *   - 不能一律放行：异常恰恰是最不该让后台裸奔的时刻，一律 next() 等于用一次崩溃
 *     把 /admin/ 重新变成公开页面。
 *   - 不能一律拒绝：那等于因为后台这一处的问题，把首页和全站静态资源一起打死，
 *     拿一个小风险换一个大事故。
 * 所以按「是不是后台」二分：是后台就锁（安全侧优先），不是后台就放（可用性优先）。
 *
 * 实现约束：这里不许再出现 context.env、new URL()、decodeURIComponent、atob ——
 * 刚才抛异常的可能正是它们之一，再调一次等于原地复现同一个崩溃。所以只用最原始、
 * 最不可能抛异常的动作：String() 转换 + indexOf。
 * 代价是判断会变粗：原始 URL 里凡是出现 "/admin" 字样都当后台处理（比如
 * /administrator/ 也会被锁）。异常路径上宁可多锁，不能漏锁。
 */
function emergencyFallback(context) {
  let raw = "";
  try {
    raw = String((context && context.request && context.request.url) || "");
  } catch (_) {
    // 连 url 都读不出来，就当它可能是后台，走锁死分支
    raw = "/admin";
  }

  if (raw.toLowerCase().indexOf("/admin") > -1) {
    return emergencyLocked();
  }

  return context.next();
}

/** 正常路径的全部逻辑 */
function handleRequest(context) {
  const request = context.request;
  const normalizedPath = normalizePath(new URL(request.url).pathname);

  // 非后台路径一律原样放行，不加任何头、不做任何改写。
  // 首页 / works / articles / tools / about / cooperation / _next 静态资源、
  // 404 页、fonts、uploads 都不受这个文件影响。
  if (!isAdminPath(normalizedPath)) {
    return context.next();
  }

  const env = context.env || {};
  const expectedUser = env.ADMIN_USER == null ? "" : String(env.ADMIN_USER).trim();
  const expectedPass = env.ADMIN_PASS == null ? "" : String(env.ADMIN_PASS).trim();

  // fail-closed：任一项为空都当没配。空字符串是最容易被忽略的"配了但其实没配"。
  if (!expectedUser || !expectedPass) {
    return misconfigured();
  }

  const auth = request.headers.get("Authorization") || "";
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
          return context.next();
        }
      }
    }
  }

  return unauthorized();
}
