# Habit Tracker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a simple local-first habit tracker with habit CRUD, streak tracking, dashboard progress, and a GitHub-style calendar.

**Architecture:** Use a Next.js App Router project with TypeScript and Tailwind. Keep habit calculations in `src/lib/habits.ts` and render the interactive app in `src/app/page.tsx` as a client component. Persist habits in browser `localStorage`.

**Tech Stack:** React, Next.js, TypeScript, Tailwind CSS, Vitest.

---

### Task 1: Scaffold Project

**Files:**
- Create: `package.json`
- Create: `src/app/page.tsx`
- Create: `src/app/layout.tsx`
- Create: `src/app/globals.css`
- Create: `src/lib/habits.ts`
- Create: `src/lib/habits.test.ts`

- [ ] **Step 1: Scaffold Next.js with TypeScript, App Router, ESLint, and Tailwind**

Run: `npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --yes`

Expected: Next.js project files are created in the workspace.

- [ ] **Step 2: Add Vitest test dependencies**

Run: `npm install -D vitest`

Expected: `vitest` is added to `devDependencies`.

### Task 2: Habit Logic

**Files:**
- Create: `src/lib/habits.test.ts`
- Create: `src/lib/habits.ts`

- [ ] **Step 1: Write failing tests for habit calculations**

Tests must cover current streak, longest streak, weekly rate, monthly rate, total completions, and calendar status.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- --run src/lib/habits.test.ts`

Expected: tests fail because `src/lib/habits.ts` is missing or incomplete.

- [ ] **Step 3: Implement calculation helpers**

Create typed helpers for date formatting, streaks, completion metrics, and calendar status.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- --run src/lib/habits.test.ts`

Expected: all habit logic tests pass.

### Task 3: Dashboard UI

**Files:**
- Modify: `src/app/page.tsx`
- Modify: `src/app/globals.css`

- [ ] **Step 1: Build client-side habit state**

Use default starter habits, load/save from `localStorage`, and support create, edit, delete, and toggle today.

- [ ] **Step 2: Build approved dashboard layout**

Implement the bento dashboard, top-right `+ New Habit` button, progress cards, reference-style streak card, and consistency calendar.

- [ ] **Step 3: Verify the app**

Run: `npm run lint` and `npm run build`.

Expected: lint and build complete without introduced errors.
