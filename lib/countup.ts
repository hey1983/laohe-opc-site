/**
 * 数字带滚动用的拆值工具（纯函数，服务端/客户端都能跑）。
 *
 * 档案页（ArcStats）和知识库页（kb__stats）的数字带共用：
 * 只有「整个值 = 前缀(非数字) + 正整数 + 后缀(非数字)」才滚；
 * 其余一律原样输出（不输出 data-to），避免把编号 / 日期滚成乱码：
 *   "160+"        → { prefix: "",  to: "160", suffix: "+" }
 *   "5 万+"       → { prefix: "",  to: "5",   suffix: " 万+" }
 *   "¥299"        → { prefix: "¥", to: "299", suffix: "" }
 *   "2026.02.04"  → null（日期，中间夹着数字，不匹配）
 *   "012"         → null（前导 0 = 编号，不是数量）
 *   "未定" / "0"  → null
 */
export function countParts(
  value: string,
): { prefix: string; to: string; suffix: string } | null {
  const m = value.match(/^(\D*?)(\d+)(\D*)$/);
  if (!m) return null;
  const [, prefix, to, suffix] = m;
  if (to.length > 1 && to.startsWith("0")) return null;
  if (Number(to) < 1) return null;
  return { prefix, to, suffix };
}
