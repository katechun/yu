# Voyages Demo: AMap (高德地图) JS SDK 集成与结算占位页

本项目演示：
- 集成高德地图 JS API v2（通过 `@amap/amap-jsapi-loader`）
- 提供通用 Map 组件、Marker 支持、LocationPicker 选点组件
- 在页面中使用：
  - 创建渔获（Catch Create）：选择上船位置
  - 航线详情（Voyage Detail）：展示码头位置
- 结算（Checkout）占位页：订单摘要、人数、价格计算，提交按钮禁用并显示“即将上线”

## 快速开始

1. 安装依赖

```bash
npm install
```

2. 配置环境变量

复制 `.env.example` 为 `.env`，并填写高德地图 Key：

```bash
cp .env.example .env
# 编辑 .env，填入你申请的 VITE_AMAP_KEY
```

3. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:5173

## 环境变量

- `VITE_AMAP_KEY`：高德地图 Web JS API Key（必填）。

如果未配置该 Key，地图组件会优雅地显示错误提示，不会导致页面崩溃。

## 如何申请高德地图 Key

1. 访问高德开放平台：https://lbs.amap.com/
2. 注册并登录开发者账号
3. 进入控制台 -> 应用管理 -> 创建应用 -> 添加 Key
4. 选择 Web 服务/JS API 所需的应用类型，获得 Key
5. 将 Key 填入项目 `.env` 文件中的 `VITE_AMAP_KEY`

> 参考官方文档：
> - JS API v2: https://lbs.amap.com/api/javascript-api/summary
> - JSAPI Loader: https://github.com/amap-demo/jsapi-loader

## 项目结构

- `src/components/Map.jsx`：通用地图组件（加载 AMap、支持 Marker、点击事件）
- `src/components/LocationPicker.jsx`：基于地图的选点组件
- `src/pages/CatchCreate.jsx`：创建渔获页面，选择上船位置
- `src/pages/VoyageDetail.jsx`：航线详情页面，展示码头地图并跳转到结算页
- `src/pages/Checkout.jsx`：结算占位页
- `src/api/payments.js`：支付相关接口的占位与类型定义（JSDoc）

## 路由

- `/` 首页
- `/catch/create` 创建渔获（位置选择）
- `/voyages/:id` 航线详情（展示码头地图，提供“去结算”）
- `/checkout` 结算占位页

## 验收标准映射

- 地图使用 `VITE_AMAP_KEY` 加载；若缺失则显示友好提示
- `Map` 与 `LocationPicker` 可正常使用，点击地图设置 Marker
- `/voyages/:id` 页面展示码头地图；可跳转到 `/checkout`
- `/checkout` 显示订单摘要、人数与价格计算；提交按钮禁用且显示“即将上线”
- `.env.example` 已包含 `VITE_AMAP_KEY`

## 许可证

MIT
