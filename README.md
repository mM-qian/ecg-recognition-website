# 天池ECG四分类识别科普专题站

> 基于深度学习的 ECG 心电信号智能识别科普展示网站  
> 课程项目 — 静态网站开发

---

## 项目简介

本项目是一个纯静态网站，展示基于深度学习的 ECG（心电图）四分类识别技术。内容包括心电信号原理科普、三种神经网络模型（1D-CNN、LSTM、ResNet）对比分析、实时 ECG 波形演示以及天池数据集可视化分析。

## 页面结构

| 文件 | 内容 | 负责人 |
|------|------|--------|
| `index.html` | 主页 — 项目总览、应用场景、团队介绍 | 马敏楠（组长） |
| `principles.html` | 原理页 — PQRST波形图解、四分类说明 | 车赵阳 |
| `models.html` | 模型页 — 三种架构对比表格与Chart.js可视化 | 谭正琪 |
| `demo.html` | 演示页 — Canvas实时ECG波形 + Web Audio心跳 | 林世矾 |
| `data.html` | 数据页 — 天池数据集说明与类别分布可视化 | 邓卓 |

## 技术栈

- **前端**: HTML5 + CSS3 + Vanilla JavaScript
- **图表**: Chart.js 4.4.0 (CDN)
- **音频**: Web Audio API (浏览器原生)
- **绘图**: Canvas API (浏览器原生)
- **部署**: GitHub Pages (纯静态)

## 目录结构

```
ecg-recognition-website/
├── index.html
├── principles.html
├── models.html
├── demo.html
├── data.html
├── css/
│   └── global.css
├── js/
│   ├── nav.js
│   ├── ecg-canvas.js
│   ├── audio.js
│   ├── models-compare.js
│   └── chart-data.js
├── docs/
│   ├── 功能草图说明.md
│   ├── 业务流程图.md
│   ├── 设计说明.md
│   └── 合规声明.md
└── README.md
```

## 快速开始

直接在浏览器中打开 `index.html` 即可浏览全部内容。

或者部署到 GitHub Pages：
1. 将项目推送至 GitHub 仓库
2. Settings → Pages → Source 选择 main 分支
3. 保存后获得部署地址

## 合规声明

- 本项目仅用于学术研究与教育展示
- 所有医学内容来源于公开教材和文献
- 数据集来源于天池公开竞赛，已脱敏
- 不收集任何用户数据

---

© 2026 ECG心电识别科普专题站
