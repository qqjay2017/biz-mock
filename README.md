# 业务流程模拟台

一个基于 `Vue 3 + TypeScript + Vite` 的前端骨架，用来模拟单据从 **B 端到 C 端** 的长链路流转。

## 当前能力

- 开发环境 / 测试环境切换，B/C 域名分开配置
- B 端、C 端两套请求头配置
- 可编辑请求头自动缓存到浏览器
- 流程步骤拆分为：新建、操作指派、查询确认、选择某项
- 支持逐步执行和整链路执行
- 页面右侧实时打印请求、响应、错误和上下文变更日志
- 关键属性独立展示
- 页面刷新后日志自动清空

## 启动

```bash
pnpm install
pnpm dev
```

构建：

```bash
pnpm build
```

## 你后面主要改哪里

### 1. 改环境域名

文件：`src/config/environments.ts`

- `dev.domains.b`
- `dev.domains.c`
- `test.domains.b`
- `test.domains.c`

### 2. 改固定请求头

文件：`src/config/header-templates.ts`

- `COMMON_HEADERS`
- `B_FIXED_HEADERS`
- `C_FIXED_HEADERS`

其中：

- B 端可编辑：`ticket`、`relatedId`
- C 端可编辑：`ticket`

### 3. 改流程接口

文件：`src/config/workflow.ts`

每个步骤都可以单独改：

- `client`：当前步骤属于 B 端还是 C 端
- `createRequest()`：改 `method`、`path`、`query`、`body`
- `canRun()`：改前置校验
- `processResponse()`：改接口返回字段提取逻辑

重点步骤：

- `create`
- `assign`
- `query`
- `select`

### 4. 改底层请求实现

文件：`src/services/http.ts`

如果你后面要接：

- token 刷新
- 特殊签名
- 统一错误码处理
- 超时控制
- 重试逻辑

优先改这里。

### 5. 改流程执行逻辑

文件：`src/services/workflow-engine.ts`

这里负责：

- 拼接环境域名
- 合并固定头和可编辑头
- 发请求
- 输出实时日志
- 把响应结果回填到流程上下文

## 默认接口只是占位

当前 `src/config/workflow.ts` 里的 URL 是演示占位值，例如：

- `/api/b/orders/create`
- `/api/b/orders/{flowId}/assign`
- `/api/c/orders/{flowId}/status`
- `/api/c/orders/{flowId}/select`

你需要替换成真实接口路径和真实字段映射。

## 说明

- 日志不做持久化，刷新页面会清空
- 请求头和环境选择会持久化到浏览器
- 如果真实接口跨域，需要你在后端放开 CORS，或在 Vite 层补代理
