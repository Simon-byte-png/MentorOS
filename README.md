# MentorOS

English | [简体中文](./README_CN.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue.svg)](https://www.typescriptlang.org/)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-black.svg)](https://mentoros-three.vercel.app)

Long-memory multi-agent intellectual dialogue research prototype: select cognitive agents, run a mock-first council pipeline, and surface a quieter study-style reply shaped by a dialogue director.

Related: the current interactive product (12 mentors, single chat / manual debate, Express + SSE) lives in sibling repo [`mentoros-app`](https://github.com/Simon-byte-png/mentoros-app). This monorepo is the research / package prototype.

Live demo: https://mentoros-three.vercel.app

## Quickstart

Requires Node.js and [pnpm](https://pnpm.io/) (`packageManager`: `pnpm@9.12.3`):

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000`. Default path is **mock-first** (no real model calls).

To opt into DeepSeek:

```bash
cp .env.example .env
# ENABLE_REAL_LLM=true
# DEEPSEEK_API_KEY=<your-deepseek-api-key>
```

Do not expose service-role keys or model API keys to client components.

## What it does

- Mock-first multi-agent dialogue pipeline with optional DeepSeek provider
- Cognitive model agents from a registry, plus structured council traces, memory candidates, and decision-memo candidates
- Quiet study-style Next.js UI (not a dashboard-heavy chat shell)
- Supabase-ready packages for auth, invite access, conversations, messages, memories, and usage tracking
- Package-level evals for tone, memory quality, agent differentiation, runtime, safety, and frontend consistency

## Repository layout

| Path | Role |
| --- | --- |
| `apps/web` | Next.js app, chat UI, login/invite, API routes |
| `packages/ai` | Pipeline, providers, prompts, streaming helpers |
| `packages/agents` | Model cards, registry, selection policy |
| `packages/db` | Supabase schema, repositories, helpers |
| `packages/evals` | Quality evals, rubrics, fixtures |
| `packages/shared` | Shared types and constants |

Monorepo tooling: pnpm workspaces + Turborepo.

## Checks

```bash
pnpm lint
pnpm typecheck
pnpm build
```

## License

MIT. See [LICENSE](./LICENSE).
