<div align="center">

# 🔥 Ember

**The incident command center for engineering teams**

Paging, incident timelines, stakeholder updates and postmortems — in one calm place.

[![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

</div>

---

## ✨ What is Ember?

When production breaks, responders shouldn't have to fight their tools too. **Ember** is a
fully-functional frontend for a modern SaaS incident-response platform: it unifies uptime
monitoring, on-call scheduling, live incident timelines, stakeholder communication and
reliability analytics into a single command center.

> This repository contains a complete, production-quality **frontend implementation**
> running on realistic mock data with local persistence — no backend required.

## 🚀 Quick start

```bash
npm install
npm run dev      # → http://localhost:5173
```

Other scripts:

```bash
npm run build    # typecheck + production build → dist/
npm run preview  # serve the production build locally
```

**Demo account:** `maya@ember.dev` / `buildfaster42`
(or use the *"fill demo credentials"* button on the login page)

## 🧭 What's inside

| Area | Highlights |
|---|---|
| **Landing page** | Animated hero, interactive product console, bento feature grid with real mini-charts, pricing, testimonials |
| **Auth** | Login / signup with validation, password strength meter, loading / error / success states |
| **Command shell** | Collapsible sidebar, mobile drawer, notifications popover, user menu, **⌘K command palette** |
| **Overview** | Live KPIs with sparklines, latency chart with range switching, severity donut, activity feed |
| **Incidents** | Filterable / sortable table ↔ mobile cards, create modal, rich detail view with live timeline & status flow |
| **Services** | Drag-and-drop reorderable monitor grid, per-day uptime bars, maintenance mode |
| **On-call** | Drag-to-reorder escalation chain, two-week schedule, coverage balance |
| **Analytics** | Stacked severity bars, MTTR vs target, hour × day heatmap, sortable service scorecard |
| **Settings** | Profile, workspace prefs, notification matrix, **light/dark/system theme + live accent picker**, security (TOTP flow), integrations |

## 🎨 Design system

- Warm-charcoal dark-first identity with a signature **ember-orange** accent
  (`#FF6B3D`), switchable at runtime between 5 accents
- Inter Variable + JetBrains Mono (tabular numerals for metrics)
- All tokens are CSS variables mapped through Tailwind v4's `@theme`
- **Custom SVG chart library** — area, stacked bar, donut, heatmap, sparkline and
  uptime bars with tooltips; zero charting dependencies
- Framer Motion micro-interactions, skeleton loaders, empty/error states everywhere

## 🏗️ Architecture

```
src/
├── components/
│   ├── ui/          # Reusable primitives (Button, Modal, Tabs, Switch, …)
│   ├── charts/      # Hand-built SVG charts
│   ├── layout/      # Shell, sidebar, topbar, command palette
│   └── incidents/   # Feature components
├── context/         # Theme · Toast · Auth · Data providers
├── hooks/           # useMeasure, useHotkey, useMockFetch, useCountUp, useNow
├── lib/             # Mock data, metrics generators, status meta, utils
└── pages/           # Landing · auth · app routes (lazy-loaded)
```

- React 19 + React Router 7 + Framer Motion 13 + Tailwind CSS 4.3 + dnd-kit
- Strict TypeScript, zero `any`, lazy-loaded routes with code splitting
- Session, theme, accent and data mutations persisted to `localStorage`
- Accessible: focus-visible rings, ARIA roles, skip link, reduced-motion support

## 📦 Production build

```bash
npm run build     # ~440 KB JS (138 KB gzip) with per-route chunks
```

Deploy `dist/` anywhere static — Vercel, Netlify or Cloudflare Pages all work out of the box.

---

<div align="center">
Built as a frontend design & engineering showcase · © 2026 Ember Systems, Inc. (fictional)
</div>
