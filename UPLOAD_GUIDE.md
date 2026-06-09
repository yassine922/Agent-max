# 🚀 Agent-ads — Upload Guide

## ✅ What's Done

All fixes applied. The project is ready to push to GitHub.

### 🔧 Fixes Applied

1. ✅ **Fixed Gemini model name** — `gemini-3.5-flash` (didn't exist) → `gemini-2.0-flash` in 13 locations
2. ✅ **Removed dead Android scaffold** — deleted `app/`, `gradle/`, `build.gradle.kts`, etc.
3. ✅ **Fixed server.ts imports** — replaced `src/ai/gemini.ts` with `backend/services/geminiService.ts`
4. ✅ **Added missing AI functions** — `generateAlicampaignBrief`, `generateLeadResponse`, `runAgentAuditTask`, `getGeminiClient` (backward-compat shims)
5. ✅ **Added static demo support** — `public/mock-sw.js` + service worker registration in `index.html`

### 🆕 New Files

- `public/mock-sw.js` — Mock API service worker (used for static demo)
- `UPLOAD_GUIDE.md` — This file

### 📊 Final Structure

```
Agent-ads/
├── backend/
│   ├── routes/api.ts
│   └── services/
│       ├── db.ts
│       └── geminiService.ts   ← Updated
├── frontend/
│   ├── components/OnboardingTour.tsx
│   ├── context/AppContext.tsx
│   ├── index.css
│   └── pages/  (11 pages)
├── src/
│   ├── App.tsx
│   ├── ai/        ← Dead code, can be deleted
│   ├── db/        ← Dead code, can be deleted
│   ├── db/firebase.ts
│   ├── translations.ts
│   └── main.tsx
├── public/
│   └── mock-sw.js  ← NEW
├── dist/         ← Build output (committed as demo)
├── index.html    ← Updated (added SW registration)
├── server.ts     ← Updated (fixed imports)
├── vite.config.ts
├── package.json
└── tsconfig.json
```

---

## 📤 How to Upload to GitHub

### Option 1: Create a NEW GitHub Repository (Recommended)

**Step 1.** Create a new empty repo on GitHub
- Go to: https://github.com/new
- Name: `Agent-ads` (or your choice)
- ❌ Do NOT add README, .gitignore, or license
- Click **Create repository**

**Step 2.** Download the project zip from this conversation

**Step 3.** Extract the zip on your computer

**Step 4.** In the extracted folder, run:
```bash
git init
git add .
git commit -m "Initial commit with AI fixes and demo"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/Agent-ads.git
git push -u origin main
```

---

### Option 2: Push to Existing `yassine922/Agent-ads` (you'd need write access)

⚠️ I have read-only access, so I can't push directly. To push there:

**Step 1.** Request collaborator access, OR fork the repo

**Step 2.** Same git commands as above

---

## 🧪 Run Locally After Cloning

```bash
npm install
cp .env.example .env.local
# Add your GEMINI_API_KEY to .env.local (optional - app has fallback)
npm run dev
```

Open http://localhost:3000

---

## 🌐 Live Demo

A static demo is deployed at:

🔗 **https://7l1460492pol.space.minimax.io**

The demo works without a backend (uses a service worker with mock data).

---

## 🛠️ Production Build

```bash
npm run build
node dist/server.cjs
```

Or for static-only demo:
```bash
npm run build
# Serve dist/ via any static host (Netlify, Vercel, GitHub Pages, etc.)
```
