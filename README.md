# Tasks · Vue 3

![CI](https://github.com/yuhancano33-blip/tasks-vue/actions/workflows/ci.yml/badge.svg)

Frontend for my [Tasks API](https://github.com/yuhancano33-blip/tasks-api) (ASP.NET Core 8), built with **Vue 3, TypeScript, Pinia and Vue Router**.

**Live demo:** https://yuhancano33-blip.github.io/tasks-vue/
The live demo runs in *demo mode*: with no API configured, the app uses an in-browser implementation of the same API contract, so you can try it without a backend.

## Features

- Sign up and sign in with JWT; the session survives page reloads and expires with the token
- Create tasks with optional notes and due date
- Change state (Pending, In progress, Done), delete, filter by state and paginate
- Overdue tasks are highlighted
- Expired sessions (401) send you back to sign in with a clear message
- Responsive layout, keyboard focus visible, labels for screen readers

## How it is organized

```
src/
├── api/
│   ├── types.ts        API contract (TasksApi interface, DTOs, ApiError)
│   ├── httpClient.ts   Real client for the ASP.NET Core API (fetch + problem details)
│   ├── demoClient.ts   In-browser implementation of the same contract (localStorage)
│   └── index.ts        Picks one based on VITE_API_URL
├── stores/             Pinia stores: auth (session) and tasks (list, filters, CRUD)
├── views/              LoginView, TasksView
├── components/         TaskCard
└── __tests__/          Vitest + Vue Test Utils
```

The UI only depends on the `TasksApi` interface, so swapping the real API for the demo one needs no change in components or stores.

## Run it

```bash
npm install
npm run dev          # demo mode, no backend needed
```

To use the real API, start [tasks-api](https://github.com/yuhancano33-blip/tasks-api) (it allows `http://localhost:5173` through CORS) and create a `.env.local`:

```bash
VITE_API_URL=http://localhost:5275
```

## Tests

```bash
npm test             # 17 tests: HTTP client, demo client, Pinia stores and TaskCard
npm run type-check
```

CI runs type-checking, tests and the production build on every push.

## Author

**Yorlan Marroquín Cano** · .NET Full Stack Developer · Medellín, Colombia
[Portfolio](https://yuhancano33-blip.github.io) · [LinkedIn](https://www.linkedin.com/in/yorlan-cano) · [GitHub](https://github.com/yuhancano33-blip)
