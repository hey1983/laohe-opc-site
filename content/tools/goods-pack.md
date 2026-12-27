---
title: "干货资料包三形态"
typeLabel: "SKILL · 可复制"
tone: "red"
placeholder: "缩略图"
order: 8
group: "流水线工具"
summary: "一份 HTML 渲染成单页 PNG、长图与 PDF 三种形态，附版式自检与环境适配说明。"
fileUrl: "https://github.com/hey1983/laohe-skills/tree/main/goods-pack"
---

## 它解决什么

把一份 HTML 内容页批量渲染成三种交付形态，并做版式自检。

## 三种形态

- 单页 PNG：适合在群内逐页发送。
- 长图：一图到底，适合直接转发。
- PDF：适合存档与打印。

## 要点

- 版式自检只检查承载文本的元素是否超出边界，纯装饰块的有意超出不计为溢出。
- 已记录三个环境问题及绕行方案：Pillow 缺少 JPEG 编码器、PyMuPDF 不能直接接收 PNG、长图体积过大。

## 边界

渲染管线通用。环境问题与本机配置相关，更换机器后需要先运行一遍确认依赖。
