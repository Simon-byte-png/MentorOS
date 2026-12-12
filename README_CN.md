# MentorOS

[English](./README.md) | 简体中文

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue.svg)](https://www.typescriptlang.org/)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-black.svg)](https://mentoros-three.vercel.app)

长记忆、多智能体的智识对话研究原型：挑选认知模型代理人，默认走 mock 管线，在安静的书房式界面里产出由对话导演整合后的回复。

关联说明：当前可交互产品（12 位导师、单聊 / 手动点名辩论、Express + SSE）在兄弟仓库 [`mentoros-app`](https://github.com/Simon-byte-png/mentoros-app)。本仓库是 research monorepo 原型。

在线演示：https://mentoros-three.vercel.app

![MentorOS 离线评测套件实测](./docs/assets/preview-eval.png)

![MentorOS 圆桌对话演示界面](./docs/assets/preview-demo.png)

## Quickstart（零配置）

需要 Node.js 22+ 与 [pnpm](https://pnpm.io/)（`packageManager`: `pnpm@9.12.3`）：

```bash
pnpm install
pnpm dev
```

打开 `http://localhost:3000`。

**不需要 Supabase / API key 即可体验本地静态 Demo：**

- 未配置 Supabase 时（且非 production），首页 `/` 会跳到 `/chat/demo`
- 也可直接打开：
  - 多智能体对话预览：`http://localhost:3000/chat/demo`
  - 决策备忘录 / 记忆预览：`http://localhost:3000/memo/demo`
- 未配置 Supabase 时，`/login` 也会给出上述 Demo 的一键入口

本地默认是 **mock-first**，不会打真实模型。Vercel 上配置了 Supabase 时，原有登录 / 邀请门禁不变。

### 跑离线评测

```bash
pnpm eval
```

运行基于 fixtures 的 `@mentoros/evals` 套件并打印分数。不需要 DeepSeek key。

### 可选：真实登录 + DeepSeek

```bash
cp .env.example .env
# NEXT_PUBLIC_SUPABASE_URL=...
# NEXT_PUBLIC_SUPABASE_ANON_KEY=...
# ENABLE_REAL_LLM=true
# DEEPSEEK_API_KEY=<your-deepseek-api-key>
```

不要把 service role key 或模型 API key 暴露给客户端组件。

## 能做什么

- 默认 mock 的多智能体对话管线，可选 DeepSeek
- 从代理人注册表选择认知模型，产出 council 轨迹、记忆候选与决策备忘候选
- 书房式 Next.js 界面，而不是仪表盘式聊天壳
- 预留 Supabase：认证、邀请、会话、消息、记忆与用量
- 包级评测：语气、记忆质量、代理人差异、运行时、安全与前端一致性

## 仓库结构

| 路径 | 职责 |
| --- | --- |
| `apps/web` | Next.js 应用、聊天 UI、登录/邀请、API |
| `packages/ai` | 管线、provider、prompt、流式辅助 |
| `packages/agents` | 模型卡、注册表、选择策略 |
| `packages/db` | Supabase schema、仓库层、辅助函数 |
| `packages/evals` | 质量评测、量规、fixtures |
| `packages/shared` | 共享类型与常量 |

工具链：pnpm workspaces + Turborepo。

## 检查

```bash
pnpm lint
pnpm typecheck
pnpm eval
pnpm build
```

CI 会在 push / PR 上跑 `pnpm typecheck` 与 `pnpm eval`（见 `.github/workflows/ci.yml`）。

## License

MIT。见 [LICENSE](./LICENSE)。
