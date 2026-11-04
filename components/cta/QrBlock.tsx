"use client";

import { useState } from "react";

/**
 * 二维码位（site-spec §5.2 / design-spec §5.8）
 * - 有素材：渲染 <img>（宽高写死，静态导出下不用 next/image）
 * - 没素材（TODO(素材)）：渲染 1px --rule 描边方块 + 一行说明，绝不留空框、绝不出现破图
 * - 有素材但加载失败：换成「二维码加载失败，请直接搜索微信号」，转化链路不依赖图片
 */
export function QrBlock({
  src,
  alt,
  size,
  emptyNote,
}: {
  src: string;
  alt: string;
  size: "lg" | "sm";
  /** 没有素材时的提示文案（设计规范要求「照片待补」式的诚实占位） */
  emptyNote: string;
}) {
  const [failed, setFailed] = useState(false);
  const px = size === "lg" ? 240 : 120;
  const show = src.length > 0 && !failed;

  return (
    <div className={`qr-box qr-box--${size}`}>
      {show ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          width={px}
          height={px}
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="qr-note">
          {failed ? "二维码加载失败，请直接搜索微信号" : emptyNote}
        </span>
      )}
    </div>
  );
}
