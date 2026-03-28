# VitalsLocal Implementation Plan (Part 1 - Foundation)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Scaffolding the React project and building the core Role-based UI and Patient Dashboard HUD.

**Architecture:** React SPA using functional components and Tailwind 4. Role state is managed via a `useRole` hook.

**Tech Stack:** React 19, Vite, Tailwind 4, Framer Motion, Lucide React.

---

### Task 1: Scaffolding
**Files:**
- Create: `vitals-local/package.json`
- Create: `vitals-local/vite.config.ts`
- Create: `vitals-local/src/index.css`

- [ ] **Step 1: Initialize project**
Run in root: `npm create vite@latest vitals-local -- --template react-ts`
- [ ] **Step 2: Install dependencies**
Run in `vitals-local/`: `npm install lucide-react framer-motion clsx tailwind-merge`
- [ ] **Step 3: Setup Tailwind 4**
In `vitals-local/src/index.css`:
```css
@import "tailwindcss";
:root {
  --primary: #2563eb;
  --wellness: #10b981;
  --danger: #ef4444;
}
```

### Task 2: Role Management & Selection UI
**Files:**
- Create: `vitals-local/src/context/RoleContext.tsx`
- Create: `vitals-local/src/components/RoleSelection.tsx`

- [ ] **Step 1: Create Role Context**
```typescript
import React, { createContext, useContext, useState } from 'react';
type Role = 'patient' | 'doctor' | null;
const RoleContext = createContext<{ role: Role; setRole: (r: Role) => void } | null>(null);
export const RoleProvider = ({ children }: { children: React.ReactNode }) => {
  const [role, setRole] = useState<Role>(null);
  return <RoleContext.Provider value={{ role, setRole }}>{children}</RoleContext.Provider>;
};
```
- [ ] **Step 2: Create RoleSelection Component**
A hero page with two large cards: "I am a Patient" and "I am a Doctor".

### Task 3: Patient Onboarding Form
**Files:**
- Create: `vitals-local/src/components/Onboarding.tsx`

- [ ] **Step 1: Implement Progressive Q&A**
Step 1: Basic Info (Age, Weight).
Step 2: Health Goal.
Step 3: Preferred Language (English/Hindi/Odia).

### Task 4: Patient Dashboard HUD
**Files:**
- Create: `vitals-local/src/components/Dashboard.tsx`

- [ ] **Step 1: Wellness Rings Component**
SVG rings for Water (Goal 3L) and Medicines (Goal 5 doses).
- [ ] **Step 2: Missed Dose Tracker**
A red alert card showing: "You have 2 missed doses this week. Non-compliance slows recovery."
