"use client";

import { useWeChatDialog } from "./WeChatProvider";

/**
 * 「加微信」主 CTA 触发器。
 * 全站所有主 CTA 都是同一个转化动作，只是话术随语境变（site-spec §3 统一规则）。
 */
export function WeChatTrigger({
  children,
  variant = "primary",
  size = "md",
  full = false,
  className = "",
}: {
  children: React.ReactNode;
  variant?: "primary" | "secondary";
  size?: "md" | "sm";
  full?: boolean;
  className?: string;
}) {
  const { open } = useWeChatDialog();

  const cls = [
    "btn",
    variant === "primary" ? "btn--primary" : "btn--secondary",
    size === "sm" ? "btn--sm" : "",
    full ? "btn--full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button type="button" className={cls} onClick={open}>
      {children}
    </button>
  );
}
