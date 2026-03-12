# 飲みゲーアプリ Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a club/neon-themed drinking game web app with 3 games: 酒泥棒 (single-device), ディスティニークイズ (multi-device via Supabase Realtime), ポジティブリターンチャレンジ (single-device).

**Architecture:** Next.js App Router with TypeScript and Tailwind CSS. Supabase handles realtime sync for ディスティニークイズ only. The other two games run entirely client-side with React state.

**Tech Stack:** Next.js 14 (App Router), TypeScript, Tailwind CSS, Supabase (Realtime + Postgres), Vitest + React Testing Library

**Spec:** `docs/superpowers/specs/2026-03-12-nomi-game-app-design.md`

---

## File Structure

```
src/
├── app/
│   ├── layout.tsx                    # Root layout with neon theme, dark background
│   ├── page.tsx                      # Top page: game selection menu
│   ├── globals.css                   # Neon glow utilities, animations
│   ├── sake-thief/
│   │   └── page.tsx                  # 酒泥棒 game (single page with state machine)
│   ├── destiny-quiz/
│   │   ├── page.tsx                  # ディスティニークイズ entry (create/join)
│   │   ├── host/[roomCode]/page.tsx  # Host view
│   │   └── play/[roomCode]/page.tsx  # Player view
│   └── positive-return/
│       └── page.tsx                  # ポジティブリターンチャレンジ (single page)
├── components/
│   ├── ui/
│   │   ├── neon-button.tsx           # Reusable neon-styled button
│   │   ├── neon-card.tsx             # Reusable neon-bordered card
│   │   ├── neon-input.tsx            # Styled text input
│   │   ├── timer.tsx                 # Countdown timer component
│   │   └── player-list.tsx           # Player name list display
│   ├── sake-thief/
│   │   ├── setup-phase.tsx           # Name input phase
│   │   ├── thief-reveal.tsx          # "You are the thief" reveal
│   │   ├── timer-phase.tsx           # 3-min countdown
│   │   ├── voting-phase.tsx          # Vote for suspect
│   │   └── result-phase.tsx          # Results reveal
│   ├── destiny-quiz/
│   │   ├── create-room.tsx           # Room creation form
│   │   ├── join-room.tsx             # Room code + name input
│   │   ├── waiting-room.tsx          # Lobby showing joined players
│   │   ├── question-select.tsx       # Preset/custom question picker (host)
│   │   ├── answer-input.tsx          # Answer text input (player)
│   │   ├── answer-reveal.tsx         # All answers displayed
│   │   └── destiny-result.tsx        # Match count + destiny title
│   └── positive-return/
│       ├── setup-phase.tsx           # Name input phase
│       ├── challenge-phase.tsx       # Show prompt, current player
│       └── judge-phase.tsx           # Nice Positive! / Try Again! buttons
├── lib/
│   ├── supabase.ts                   # Supabase client singleton
│   └── room.ts                       # Room create/join/subscribe logic
├── data/
│   ├── destiny-questions.json        # Preset destiny quiz questions
│   └── positive-prompts.json         # Preset insult prompts
└── types/
    └── index.ts                      # Shared TypeScript types
```

**Test files** mirror `src/` under `__tests__/`:
```
__tests__/
├── components/
│   ├── sake-thief/
│   │   ├── setup-phase.test.tsx
│   │   ├── thief-reveal.test.tsx
│   │   ├── voting-phase.test.tsx
│   │   └── result-phase.test.tsx
│   ├── destiny-quiz/
│   │   ├── create-room.test.tsx
│   │   ├── join-room.test.tsx
│   │   ├── waiting-room.test.tsx
│   │   ├── answer-input.test.tsx
│   │   └── destiny-result.test.tsx
│   └── positive-return/
│       ├── setup-phase.test.tsx
│       ├── challenge-phase.test.tsx
│       └── judge-phase.test.tsx
├── lib/
│   └── room.test.ts
└── app/
    └── page.test.tsx
```

---

## Chunk 1: Project Setup & Shared UI

### Task 1: Initialize Next.js project

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `tailwind.config.ts`, `postcss.config.mjs`

- [ ] **Step 1: Scaffold Next.js with TypeScript + Tailwind**

```bash
cd "C:/Users/chang/Desktop/飲み"
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
```

Accept defaults. This creates the full scaffold.

- [ ] **Step 2: Install test dependencies**

```bash
npm install -D vitest @testing-library/react @testing-library/jest-dom @vitejs/plugin-react jsdom
```

- [ ] **Step 3: Create vitest config**

Create `vitest.config.ts`:

```typescript
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./__tests__/setup.ts"],
    globals: true,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
```

Create `__tests__/setup.ts`:

```typescript
import "@testing-library/jest-dom/vitest";
```

- [ ] **Step 4: Add test script to package.json**

Add to `scripts`:
```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 5: Verify setup works**

Run: `npm run build`
Expected: Build succeeds

Run: `npm test`
Expected: No tests found (ok for now)

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "chore: initialize Next.js project with TypeScript, Tailwind, Vitest"
```

---

### Task 2: Global styles and neon theme

**Files:**
- Modify: `src/app/globals.css`
- Modify: `src/app/layout.tsx`
- Modify: `tailwind.config.ts`

- [ ] **Step 1: Extend Tailwind config with neon colors**

Replace `tailwind.config.ts`:

```typescript
import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "neon-cyan": "#00f0ff",
        "neon-magenta": "#ff00aa",
        "neon-purple": "#b000ff",
        "dark-bg": "#0a0a1a",
        "dark-card": "#12122a",
      },
      boxShadow: {
        "neon-cyan": "0 0 10px #00f0ff, 0 0 40px #00f0ff33",
        "neon-magenta": "0 0 10px #ff00aa, 0 0 40px #ff00aa33",
        "neon-purple": "0 0 10px #b000ff, 0 0 40px #b000ff33",
      },
      animation: {
        "pulse-neon": "pulse-neon 2s ease-in-out infinite",
        "fade-in": "fade-in 0.3s ease-out",
      },
      keyframes: {
        "pulse-neon": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.7" },
        },
        "fade-in": {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
```

- [ ] **Step 2: Add global neon CSS utilities**

Replace `src/app/globals.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  background-color: #0a0a1a;
  color: #ffffff;
  font-family: "Hiragino Kaku Gothic Pro", "Yu Gothic", "Meiryo", sans-serif;
  min-height: 100dvh;
}

@layer utilities {
  .text-glow-cyan {
    text-shadow: 0 0 10px #00f0ff, 0 0 40px #00f0ff66;
  }
  .text-glow-magenta {
    text-shadow: 0 0 10px #ff00aa, 0 0 40px #ff00aa66;
  }
  .text-glow-purple {
    text-shadow: 0 0 10px #b000ff, 0 0 40px #b000ff66;
  }
}
```

- [ ] **Step 3: Update root layout**

Replace `src/app/layout.tsx`:

```tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "飲みゲー",
  description: "飲み会を盛り上げるゲームアプリ",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body className="min-h-dvh bg-dark-bg text-white antialiased">
        <main className="mx-auto max-w-md px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
```

- [ ] **Step 4: Verify build**

Run: `npm run build`
Expected: Build succeeds

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add neon club theme with Tailwind config and global styles"
```

---

### Task 3: Shared UI components

**Files:**
- Create: `src/components/ui/neon-button.tsx`
- Create: `src/components/ui/neon-card.tsx`
- Create: `src/components/ui/neon-input.tsx`
- Create: `src/components/ui/timer.tsx`
- Create: `src/components/ui/player-list.tsx`
- Create: `src/types/index.ts`

- [ ] **Step 1: Create shared types**

Create `src/types/index.ts`:

```typescript
export type Player = {
  id: string;
  name: string;
};

export type NeonColor = "cyan" | "magenta" | "purple";

export type GamePhase = string;
```

- [ ] **Step 2: Write test for NeonButton**

Create `__tests__/components/ui/neon-button.test.tsx`:

```tsx
import { render, screen, fireEvent } from "@testing-library/react";
import { NeonButton } from "@/components/ui/neon-button";

describe("NeonButton", () => {
  it("renders with label and handles click", () => {
    const onClick = vi.fn();
    render(<NeonButton color="cyan" onClick={onClick}>Start</NeonButton>);
    const button = screen.getByRole("button", { name: "Start" });
    expect(button).toBeInTheDocument();
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("is disabled when disabled prop is true", () => {
    render(<NeonButton color="magenta" disabled>Go</NeonButton>);
    expect(screen.getByRole("button", { name: "Go" })).toBeDisabled();
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `npx vitest run __tests__/components/ui/neon-button.test.tsx`
Expected: FAIL — module not found

- [ ] **Step 4: Implement NeonButton**

Create `src/components/ui/neon-button.tsx`:

```tsx
import { ButtonHTMLAttributes } from "react";
import { NeonColor } from "@/types";

const colorStyles: Record<NeonColor, string> = {
  cyan: "border-neon-cyan text-neon-cyan shadow-neon-cyan hover:bg-neon-cyan/10",
  magenta: "border-neon-magenta text-neon-magenta shadow-neon-magenta hover:bg-neon-magenta/10",
  purple: "border-neon-purple text-neon-purple shadow-neon-purple hover:bg-neon-purple/10",
};

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  color: NeonColor;
};

export function NeonButton({ color, className = "", children, ...props }: Props) {
  return (
    <button
      className={`rounded-xl border-2 px-6 py-3 text-lg font-bold transition-all
        disabled:opacity-40 disabled:cursor-not-allowed
        ${colorStyles[color]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run __tests__/components/ui/neon-button.test.tsx`
Expected: PASS

- [ ] **Step 6: Implement NeonCard**

Create `src/components/ui/neon-card.tsx`:

```tsx
import { NeonColor } from "@/types";

const borderColors: Record<NeonColor, string> = {
  cyan: "border-neon-cyan/30 shadow-neon-cyan",
  magenta: "border-neon-magenta/30 shadow-neon-magenta",
  purple: "border-neon-purple/30 shadow-neon-purple",
};

type Props = {
  color: NeonColor;
  children: React.ReactNode;
  className?: string;
};

export function NeonCard({ color, children, className = "" }: Props) {
  return (
    <div
      className={`rounded-2xl border bg-dark-card p-6 ${borderColors[color]} ${className}`}
    >
      {children}
    </div>
  );
}
```

- [ ] **Step 7: Implement NeonInput**

Create `src/components/ui/neon-input.tsx`:

```tsx
import { InputHTMLAttributes } from "react";
import { NeonColor } from "@/types";

const borderColors: Record<NeonColor, string> = {
  cyan: "border-neon-cyan/50 focus:border-neon-cyan focus:shadow-neon-cyan",
  magenta: "border-neon-magenta/50 focus:border-neon-magenta focus:shadow-neon-magenta",
  purple: "border-neon-purple/50 focus:border-neon-purple focus:shadow-neon-purple",
};

type Props = InputHTMLAttributes<HTMLInputElement> & {
  color: NeonColor;
};

export function NeonInput({ color, className = "", ...props }: Props) {
  return (
    <input
      className={`w-full rounded-xl border bg-transparent px-4 py-3 text-lg text-white
        outline-none transition-all placeholder:text-gray-500
        ${borderColors[color]} ${className}`}
      {...props}
    />
  );
}
```

- [ ] **Step 8: Implement Timer**

Create `src/components/ui/timer.tsx`:

```tsx
"use client";

import { useState, useEffect, useCallback } from "react";
import { NeonColor } from "@/types";

type Props = {
  seconds: number;
  color: NeonColor;
  onComplete: () => void;
};

export function Timer({ seconds, color, onComplete }: Props) {
  const [remaining, setRemaining] = useState(seconds);

  useEffect(() => {
    if (remaining <= 0) {
      onComplete();
      return;
    }
    const id = setTimeout(() => setRemaining((r) => r - 1), 1000);
    return () => clearTimeout(id);
  }, [remaining, onComplete]);

  const minutes = Math.floor(remaining / 60);
  const secs = remaining % 60;
  const display = `${minutes}:${secs.toString().padStart(2, "0")}`;

  const glowClass =
    color === "cyan" ? "text-glow-cyan" :
    color === "magenta" ? "text-glow-magenta" : "text-glow-purple";

  return (
    <div className={`text-center text-7xl font-bold text-neon-${color} ${glowClass} ${remaining <= 10 ? "animate-pulse-neon" : ""}`}>
      {display}
    </div>
  );
}
```

- [ ] **Step 9: Implement PlayerList**

Create `src/components/ui/player-list.tsx`:

```tsx
import { Player, NeonColor } from "@/types";

type Props = {
  players: Player[];
  color: NeonColor;
};

export function PlayerList({ players, color }: Props) {
  return (
    <ul className="space-y-2">
      {players.map((p) => (
        <li
          key={p.id}
          className={`rounded-lg border border-neon-${color}/30 bg-dark-card px-4 py-2 text-lg`}
        >
          {p.name}
        </li>
      ))}
    </ul>
  );
}
```

- [ ] **Step 10: Verify all tests pass and build succeeds**

Run: `npx vitest run`
Expected: All tests pass

Run: `npm run build`
Expected: Build succeeds

- [ ] **Step 11: Commit**

```bash
git add -A
git commit -m "feat: add shared UI components (NeonButton, NeonCard, NeonInput, Timer, PlayerList)"
```

---

### Task 4: Top page (game selection)

**Files:**
- Modify: `src/app/page.tsx`
- Create: `__tests__/app/page.test.tsx`

- [ ] **Step 1: Write test for top page**

Create `__tests__/app/page.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import TopPage from "@/app/page";

describe("TopPage", () => {
  it("renders three game links", () => {
    render(<TopPage />);
    expect(screen.getByText("酒泥棒")).toBeInTheDocument();
    expect(screen.getByText("ディスティニークイズ")).toBeInTheDocument();
    expect(screen.getByText("ポジティブリターンチャレンジ")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run __tests__/app/page.test.tsx`
Expected: FAIL

- [ ] **Step 3: Implement top page**

Replace `src/app/page.tsx`:

```tsx
import Link from "next/link";
import { NeonCard } from "@/components/ui/neon-card";
import { NeonColor } from "@/types";

const games: { href: string; title: string; description: string; color: NeonColor }[] = [
  {
    href: "/sake-thief",
    title: "酒泥棒",
    description: "バレずに飲み切れ！犯人を探し出せ！",
    color: "magenta",
  },
  {
    href: "/destiny-quiz",
    title: "ディスティニークイズ",
    description: "全員の回答が一致したら運命！",
    color: "cyan",
  },
  {
    href: "/positive-return",
    title: "ポジティブリターンチャレンジ",
    description: "悪口をポジティブに返せ！",
    color: "purple",
  },
];

export default function TopPage() {
  return (
    <div className="animate-fade-in space-y-6">
      <h1 className="text-center text-4xl font-bold text-glow-cyan text-neon-cyan">
        飲みゲー
      </h1>
      <p className="text-center text-gray-400">ゲームを選んでスタート！</p>
      <div className="space-y-4">
        {games.map((g) => (
          <Link key={g.href} href={g.href}>
            <NeonCard color={g.color} className="block transition-transform hover:scale-[1.02] active:scale-95 mb-4">
              <h2 className="text-2xl font-bold">{g.title}</h2>
              <p className="mt-1 text-gray-400">{g.description}</p>
            </NeonCard>
          </Link>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run __tests__/app/page.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add top page with game selection menu"
```

---

## Chunk 2: 酒泥棒 (Sake Thief)

### Task 5: Question data files

**Files:**
- Create: `src/data/destiny-questions.json`
- Create: `src/data/positive-prompts.json`

- [ ] **Step 1: Create destiny quiz questions JSON**

Create `src/data/destiny-questions.json`:

```json
[
  "目が覚めたら特殊能力が身についていて大喜び。自分に授かれたら嬉しい能力は？",
  "電化製品が一つしか使えない世界になってしまった！何を選ぶ？",
  "居酒屋でさっぱりしたものを頼む！何を頼む？",
  "カラオケで場を盛り上げるためにいれる曲は？",
  "世界中どこの国でもいけるとしたらどこへ行きたい？",
  "ここにいる全員が見ているであろう映画とは？",
  "無人島に一つだけ持っていけるとしたら何を持っていく？",
  "生まれ変わったらなりたい動物は？",
  "一日だけ有名人になれるとしたら誰になりたい？",
  "最後の晩餐に食べたいものは？"
]
```

- [ ] **Step 2: Create positive return prompts JSON**

Create `src/data/positive-prompts.json`:

```json
[
  "さっきから声だけはでてるね",
  "声カスカスだよね",
  "高い古着をきてるけど、服にきられてる感あるよ",
  "うちの飼い犬の方が空気よめるよ",
  "髪型がださいよ",
  "反応がワンテンポ遅いよ",
  "笑い方が独特すぎるよ",
  "話し方が教科書みたいだよ",
  "テンションの上がり方が不自然だよ",
  "存在感が背景と一体化してるよ",
  "相槌のバリエーション少なすぎない？",
  "目を見て話してるつもりかもしれないけど、ちょっとずれてるよ"
]
```

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat: add preset question data for destiny quiz and positive return"
```

---

### Task 6: 酒泥棒 — Setup phase

**Files:**
- Create: `src/components/sake-thief/setup-phase.tsx`
- Create: `__tests__/components/sake-thief/setup-phase.test.tsx`

- [ ] **Step 1: Write failing test**

Create `__tests__/components/sake-thief/setup-phase.test.tsx`:

```tsx
import { render, screen, fireEvent } from "@testing-library/react";
import { SetupPhase } from "@/components/sake-thief/setup-phase";

describe("SetupPhase", () => {
  it("allows adding player names and starting game", () => {
    const onComplete = vi.fn();
    render(<SetupPhase onComplete={onComplete} />);

    const input = screen.getByPlaceholderText("名前を入力");
    const addBtn = screen.getByRole("button", { name: "追加" });

    fireEvent.change(input, { target: { value: "太郎" } });
    fireEvent.click(addBtn);
    fireEvent.change(input, { target: { value: "花子" } });
    fireEvent.click(addBtn);

    expect(screen.getByText("太郎")).toBeInTheDocument();
    expect(screen.getByText("花子")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "ゲーム開始" }));
    expect(onComplete).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ name: "太郎" }),
        expect.objectContaining({ name: "花子" }),
      ])
    );
  });

  it("disables start button with fewer than 2 players", () => {
    render(<SetupPhase onComplete={vi.fn()} />);
    expect(screen.getByRole("button", { name: "ゲーム開始" })).toBeDisabled();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run __tests__/components/sake-thief/setup-phase.test.tsx`
Expected: FAIL

- [ ] **Step 3: Implement SetupPhase**

Create `src/components/sake-thief/setup-phase.tsx`:

```tsx
"use client";

import { useState } from "react";
import { NeonButton } from "@/components/ui/neon-button";
import { NeonInput } from "@/components/ui/neon-input";
import { PlayerList } from "@/components/ui/player-list";
import { Player } from "@/types";

type Props = {
  onComplete: (players: Player[]) => void;
};

export function SetupPhase({ onComplete }: Props) {
  const [players, setPlayers] = useState<Player[]>([]);
  const [name, setName] = useState("");

  function addPlayer() {
    if (!name.trim()) return;
    setPlayers((prev) => [...prev, { id: crypto.randomUUID(), name: name.trim() }]);
    setName("");
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") addPlayer();
  }

  return (
    <div className="animate-fade-in space-y-6">
      <h2 className="text-center text-3xl font-bold text-neon-magenta text-glow-magenta">
        酒泥棒
      </h2>
      <p className="text-center text-gray-400">参加者の名前を入力してください</p>

      <div className="flex gap-2">
        <NeonInput
          color="magenta"
          placeholder="名前を入力"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <NeonButton color="magenta" onClick={addPlayer} disabled={!name.trim()}>
          追加
        </NeonButton>
      </div>

      <PlayerList players={players} color="magenta" />

      <NeonButton
        color="magenta"
        className="w-full"
        disabled={players.length < 2}
        onClick={() => onComplete(players)}
      >
        ゲーム開始
      </NeonButton>
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run __tests__/components/sake-thief/setup-phase.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add sake-thief setup phase component"
```

---

### Task 7: 酒泥棒 — Thief reveal, timer, voting, results

**Files:**
- Create: `src/components/sake-thief/thief-reveal.tsx`
- Create: `src/components/sake-thief/timer-phase.tsx`
- Create: `src/components/sake-thief/voting-phase.tsx`
- Create: `src/components/sake-thief/result-phase.tsx`
- Create: `__tests__/components/sake-thief/thief-reveal.test.tsx`
- Create: `__tests__/components/sake-thief/voting-phase.test.tsx`
- Create: `__tests__/components/sake-thief/result-phase.test.tsx`

- [ ] **Step 1: Write test for ThiefReveal**

Create `__tests__/components/sake-thief/thief-reveal.test.tsx`:

```tsx
import { render, screen, fireEvent } from "@testing-library/react";
import { ThiefReveal } from "@/components/sake-thief/thief-reveal";

describe("ThiefReveal", () => {
  it("shows thief name and calls onConfirm", () => {
    const onConfirm = vi.fn();
    render(<ThiefReveal thiefName="太郎" onConfirm={onConfirm} />);
    expect(screen.getByText("あなたが酒泥棒です")).toBeInTheDocument();
    expect(screen.getByText("太郎")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "確認した" }));
    expect(onConfirm).toHaveBeenCalledOnce();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run __tests__/components/sake-thief/thief-reveal.test.tsx`
Expected: FAIL

- [ ] **Step 3: Implement ThiefReveal**

Create `src/components/sake-thief/thief-reveal.tsx`:

```tsx
"use client";

import { NeonButton } from "@/components/ui/neon-button";

type Props = {
  thiefName: string;
  onConfirm: () => void;
};

export function ThiefReveal({ thiefName, onConfirm }: Props) {
  return (
    <div className="animate-fade-in flex flex-col items-center space-y-8 py-12">
      <p className="text-xl text-gray-400">この画面を1人だけ見てください</p>
      <p className="text-4xl font-bold text-neon-magenta text-glow-magenta">
        あなたが酒泥棒です
      </p>
      <p className="text-5xl font-bold">{thiefName}</p>
      <p className="text-gray-400">3分間、バレないように飲み切ってください！</p>
      <NeonButton color="magenta" onClick={onConfirm}>
        確認した
      </NeonButton>
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run __tests__/components/sake-thief/thief-reveal.test.tsx`
Expected: PASS

- [ ] **Step 5: Implement TimerPhase**

Create `src/components/sake-thief/timer-phase.tsx`:

```tsx
"use client";

import { Timer } from "@/components/ui/timer";

type Props = {
  onComplete: () => void;
};

export function TimerPhase({ onComplete }: Props) {
  return (
    <div className="animate-fade-in flex flex-col items-center space-y-8 py-12">
      <h2 className="text-2xl font-bold text-neon-magenta text-glow-magenta">
        話し合いタイム
      </h2>
      <Timer seconds={180} color="magenta" onComplete={onComplete} />
      <p className="text-gray-400">泥棒はバレないように飲み切れ！</p>
    </div>
  );
}
```

- [ ] **Step 6: Write test for VotingPhase**

Create `__tests__/components/sake-thief/voting-phase.test.tsx`:

```tsx
import { render, screen, fireEvent } from "@testing-library/react";
import { VotingPhase } from "@/components/sake-thief/voting-phase";

const players = [
  { id: "1", name: "太郎" },
  { id: "2", name: "花子" },
  { id: "3", name: "次郎" },
];

describe("VotingPhase", () => {
  it("lets current voter pick a suspect and move to next voter", () => {
    const onComplete = vi.fn();
    render(<VotingPhase players={players} onComplete={onComplete} />);

    // Voter 1 (太郎) votes - can't vote for self
    expect(screen.getByText("太郎 の番")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "太郎" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "花子" }));

    // Voter 2 (花子)
    expect(screen.getByText("花子 の番")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "次郎" }));

    // Voter 3 (次郎)
    expect(screen.getByText("次郎 の番")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "太郎" }));

    // All voted
    expect(onComplete).toHaveBeenCalledWith({ "1": 1, "2": 1, "3": 1 });
  });
});
```

- [ ] **Step 7: Run test to verify it fails**

Run: `npx vitest run __tests__/components/sake-thief/voting-phase.test.tsx`
Expected: FAIL

- [ ] **Step 8: Implement VotingPhase**

Create `src/components/sake-thief/voting-phase.tsx`:

```tsx
"use client";

import { useState } from "react";
import { NeonButton } from "@/components/ui/neon-button";
import { Player } from "@/types";

type Props = {
  players: Player[];
  onComplete: (votes: Record<string, number>) => void;
};

export function VotingPhase({ players, onComplete }: Props) {
  const [voterIndex, setVoterIndex] = useState(0);
  const [votes, setVotes] = useState<Record<string, number>>({});

  const currentVoter = players[voterIndex];
  const candidates = players.filter((p) => p.id !== currentVoter.id);

  function castVote(suspectId: string) {
    const updated = { ...votes, [suspectId]: (votes[suspectId] || 0) + 1 };
    if (voterIndex + 1 >= players.length) {
      onComplete(updated);
    } else {
      setVotes(updated);
      setVoterIndex((i) => i + 1);
    }
  }

  return (
    <div className="animate-fade-in space-y-6">
      <h2 className="text-center text-2xl font-bold text-neon-magenta text-glow-magenta">
        投票タイム
      </h2>
      <p className="text-center text-xl">
        <span className="font-bold">{currentVoter.name}</span> の番
      </p>
      <p className="text-center text-gray-400">誰が酒泥棒だと思う？</p>
      <div className="space-y-3">
        {candidates.map((c) => (
          <NeonButton
            key={c.id}
            color="magenta"
            className="w-full"
            onClick={() => castVote(c.id)}
          >
            {c.name}
          </NeonButton>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 9: Run test to verify it passes**

Run: `npx vitest run __tests__/components/sake-thief/voting-phase.test.tsx`
Expected: PASS

- [ ] **Step 10: Write test for ResultPhase**

Create `__tests__/components/sake-thief/result-phase.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { ResultPhase } from "@/components/sake-thief/result-phase";

const players = [
  { id: "1", name: "太郎" },
  { id: "2", name: "花子" },
  { id: "3", name: "次郎" },
];

describe("ResultPhase", () => {
  it("shows the thief and vote results", () => {
    render(
      <ResultPhase
        players={players}
        thiefId="2"
        votes={{ "1": 1, "2": 2 }}
        onPlayAgain={vi.fn()}
      />
    );
    expect(screen.getByText("花子")).toBeInTheDocument();
    expect(screen.getByText(/酒泥棒は/)).toBeInTheDocument();
  });
});
```

- [ ] **Step 11: Run test to verify it fails**

Run: `npx vitest run __tests__/components/sake-thief/result-phase.test.tsx`
Expected: FAIL

- [ ] **Step 12: Implement ResultPhase**

Create `src/components/sake-thief/result-phase.tsx`:

```tsx
"use client";

import { NeonButton } from "@/components/ui/neon-button";
import { Player } from "@/types";

type Props = {
  players: Player[];
  thiefId: string;
  votes: Record<string, number>;
  onPlayAgain: () => void;
};

export function ResultPhase({ players, thiefId, votes, onPlayAgain }: Props) {
  const thief = players.find((p) => p.id === thiefId)!;
  const sorted = players
    .map((p) => ({ ...p, voteCount: votes[p.id] || 0 }))
    .sort((a, b) => b.voteCount - a.voteCount);
  const topVoted = sorted[0];
  const caught = topVoted.id === thiefId;

  return (
    <div className="animate-fade-in space-y-6 py-8">
      <h2 className="text-center text-2xl font-bold text-neon-magenta text-glow-magenta">
        結果発表
      </h2>

      <div className="text-center">
        <p className="text-lg text-gray-400">酒泥棒は...</p>
        <p className="mt-2 text-5xl font-bold text-neon-magenta animate-pulse-neon">
          {thief.name}
        </p>
      </div>

      <div className="space-y-2">
        <p className="text-center text-lg font-bold">投票結果</p>
        {sorted.map((p) => (
          <div
            key={p.id}
            className={`flex justify-between rounded-lg border px-4 py-2 ${
              p.id === thiefId
                ? "border-neon-magenta bg-neon-magenta/10"
                : "border-gray-700"
            }`}
          >
            <span>{p.name} {p.id === thiefId && "🍶"}</span>
            <span>{p.voteCount} 票</span>
          </div>
        ))}
      </div>

      <p className="text-center text-2xl font-bold">
        {caught ? "🎉 泥棒を見つけた！" : "😈 泥棒の勝ち！"}
      </p>

      <NeonButton color="magenta" className="w-full" onClick={onPlayAgain}>
        もう一回
      </NeonButton>
    </div>
  );
}
```

- [ ] **Step 13: Run test to verify it passes**

Run: `npx vitest run __tests__/components/sake-thief/result-phase.test.tsx`
Expected: PASS

- [ ] **Step 14: Commit**

```bash
git add -A
git commit -m "feat: add sake-thief game phases (reveal, timer, voting, results)"
```

---

### Task 8: 酒泥棒 — Main page (state machine)

**Files:**
- Create: `src/app/sake-thief/page.tsx`

- [ ] **Step 1: Implement sake-thief page with state machine**

Create `src/app/sake-thief/page.tsx`:

```tsx
"use client";

import { useState, useCallback } from "react";
import { Player } from "@/types";
import { SetupPhase } from "@/components/sake-thief/setup-phase";
import { ThiefReveal } from "@/components/sake-thief/thief-reveal";
import { TimerPhase } from "@/components/sake-thief/timer-phase";
import { VotingPhase } from "@/components/sake-thief/voting-phase";
import { ResultPhase } from "@/components/sake-thief/result-phase";

type Phase = "setup" | "reveal" | "timer" | "voting" | "result";

export default function SakeThiefPage() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [players, setPlayers] = useState<Player[]>([]);
  const [thiefId, setThiefId] = useState("");
  const [votes, setVotes] = useState<Record<string, number>>({});

  function handleSetupComplete(p: Player[]) {
    setPlayers(p);
    const randomIndex = Math.floor(Math.random() * p.length);
    setThiefId(p[randomIndex].id);
    setPhase("reveal");
  }

  const handleTimerComplete = useCallback(() => setPhase("voting"), []);

  function handleVotingComplete(v: Record<string, number>) {
    setVotes(v);
    setPhase("result");
  }

  function handlePlayAgain() {
    setPhase("setup");
    setPlayers([]);
    setThiefId("");
    setVotes({});
  }

  const thief = players.find((p) => p.id === thiefId);

  return (
    <div>
      {phase === "setup" && <SetupPhase onComplete={handleSetupComplete} />}
      {phase === "reveal" && thief && (
        <ThiefReveal thiefName={thief.name} onConfirm={() => setPhase("timer")} />
      )}
      {phase === "timer" && <TimerPhase onComplete={handleTimerComplete} />}
      {phase === "voting" && (
        <VotingPhase players={players} onComplete={handleVotingComplete} />
      )}
      {phase === "result" && (
        <ResultPhase
          players={players}
          thiefId={thiefId}
          votes={votes}
          onPlayAgain={handlePlayAgain}
        />
      )}
    </div>
  );
}
```

- [ ] **Step 2: Verify build**

Run: `npm run build`
Expected: Build succeeds

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat: add sake-thief main page with game state machine"
```

---

## Chunk 3: ポジティブリターンチャレンジ

### Task 9: ポジティブリターン — Components

**Files:**
- Create: `src/components/positive-return/setup-phase.tsx`
- Create: `src/components/positive-return/challenge-phase.tsx`
- Create: `src/components/positive-return/judge-phase.tsx`
- Create: `__tests__/components/positive-return/setup-phase.test.tsx`
- Create: `__tests__/components/positive-return/challenge-phase.test.tsx`
- Create: `__tests__/components/positive-return/judge-phase.test.tsx`

- [ ] **Step 1: Write test for SetupPhase**

Create `__tests__/components/positive-return/setup-phase.test.tsx`:

```tsx
import { render, screen, fireEvent } from "@testing-library/react";
import { SetupPhase } from "@/components/positive-return/setup-phase";

describe("PositiveReturn SetupPhase", () => {
  it("allows adding players and starting", () => {
    const onComplete = vi.fn();
    render(<SetupPhase onComplete={onComplete} />);
    const input = screen.getByPlaceholderText("名前を入力");

    fireEvent.change(input, { target: { value: "太郎" } });
    fireEvent.click(screen.getByRole("button", { name: "追加" }));
    fireEvent.change(input, { target: { value: "花子" } });
    fireEvent.click(screen.getByRole("button", { name: "追加" }));

    fireEvent.click(screen.getByRole("button", { name: "ゲーム開始" }));
    expect(onComplete).toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run __tests__/components/positive-return/setup-phase.test.tsx`
Expected: FAIL

- [ ] **Step 3: Implement SetupPhase (reuses same pattern as sake-thief)**

Create `src/components/positive-return/setup-phase.tsx`:

```tsx
"use client";

import { useState } from "react";
import { NeonButton } from "@/components/ui/neon-button";
import { NeonInput } from "@/components/ui/neon-input";
import { PlayerList } from "@/components/ui/player-list";
import { Player } from "@/types";

type Props = {
  onComplete: (players: Player[]) => void;
};

export function SetupPhase({ onComplete }: Props) {
  const [players, setPlayers] = useState<Player[]>([]);
  const [name, setName] = useState("");

  function addPlayer() {
    if (!name.trim()) return;
    setPlayers((prev) => [...prev, { id: crypto.randomUUID(), name: name.trim() }]);
    setName("");
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") addPlayer();
  }

  return (
    <div className="animate-fade-in space-y-6">
      <h2 className="text-center text-3xl font-bold text-neon-purple text-glow-purple">
        ポジティブリターン
      </h2>
      <p className="text-center text-gray-400">参加者の名前を入力してください</p>

      <div className="flex gap-2">
        <NeonInput
          color="purple"
          placeholder="名前を入力"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <NeonButton color="purple" onClick={addPlayer} disabled={!name.trim()}>
          追加
        </NeonButton>
      </div>

      <PlayerList players={players} color="purple" />

      <NeonButton
        color="purple"
        className="w-full"
        disabled={players.length < 1}
        onClick={() => onComplete(players)}
      >
        ゲーム開始
      </NeonButton>
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run __tests__/components/positive-return/setup-phase.test.tsx`
Expected: PASS

- [ ] **Step 5: Write test for ChallengePhase**

Create `__tests__/components/positive-return/challenge-phase.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { ChallengePhase } from "@/components/positive-return/challenge-phase";

describe("ChallengePhase", () => {
  it("shows prompt and current player name", () => {
    render(
      <ChallengePhase
        playerName="太郎"
        prompt="髪型がださいよ"
        onJudge={vi.fn()}
      />
    );
    expect(screen.getByText("太郎")).toBeInTheDocument();
    expect(screen.getByText("髪型がださいよ")).toBeInTheDocument();
  });
});
```

- [ ] **Step 6: Run test to verify it fails**

Run: `npx vitest run __tests__/components/positive-return/challenge-phase.test.tsx`
Expected: FAIL

- [ ] **Step 7: Implement ChallengePhase**

Create `src/components/positive-return/challenge-phase.tsx`:

```tsx
"use client";

import { NeonButton } from "@/components/ui/neon-button";

type Props = {
  playerName: string;
  prompt: string;
  onJudge: (passed: boolean) => void;
};

export function ChallengePhase({ playerName, prompt, onJudge }: Props) {
  return (
    <div className="animate-fade-in flex flex-col items-center space-y-8 py-8">
      <p className="text-lg text-gray-400">挑戦者</p>
      <p className="text-3xl font-bold">{playerName}</p>

      <div className="w-full rounded-2xl border border-neon-purple/30 bg-dark-card p-8 text-center shadow-neon-purple">
        <p className="text-2xl font-bold text-neon-purple text-glow-purple">
          {prompt}
        </p>
      </div>

      <p className="text-gray-400">ポジティブに返してください！</p>

      <div className="flex w-full gap-4">
        <NeonButton color="cyan" className="flex-1" onClick={() => onJudge(true)}>
          ナイスポジティブ！
        </NeonButton>
        <NeonButton color="magenta" className="flex-1" onClick={() => onJudge(false)}>
          もう一回！
        </NeonButton>
      </div>
    </div>
  );
}
```

- [ ] **Step 8: Run test to verify it passes**

Run: `npx vitest run __tests__/components/positive-return/challenge-phase.test.tsx`
Expected: PASS

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat: add positive-return setup and challenge phase components"
```

---

### Task 10: ポジティブリターン — Main page

**Files:**
- Create: `src/app/positive-return/page.tsx`

- [ ] **Step 1: Implement main page**

Create `src/app/positive-return/page.tsx`:

```tsx
"use client";

import { useState } from "react";
import { Player } from "@/types";
import { SetupPhase } from "@/components/positive-return/setup-phase";
import { ChallengePhase } from "@/components/positive-return/challenge-phase";
import { NeonButton } from "@/components/ui/neon-button";
import presetPrompts from "@/data/positive-prompts.json";

type Phase = "setup" | "challenge" | "finished";

function shuffleArray<T>(arr: T[]): T[] {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export default function PositiveReturnPage() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [players, setPlayers] = useState<Player[]>([]);
  const [playerIndex, setPlayerIndex] = useState(0);
  const [prompts, setPrompts] = useState<string[]>([]);
  const [promptIndex, setPromptIndex] = useState(0);
  const [customPrompt, setCustomPrompt] = useState("");
  const [showCustomInput, setShowCustomInput] = useState(false);

  function handleSetupComplete(p: Player[]) {
    setPlayers(p);
    setPrompts(shuffleArray(presetPrompts));
    setPhase("challenge");
  }

  function handleJudge(passed: boolean) {
    if (passed) {
      // Move to next player
      const nextPlayer = playerIndex + 1;
      if (nextPlayer >= players.length) {
        setPlayerIndex(0);
      } else {
        setPlayerIndex(nextPlayer);
      }
    }
    // Move to next prompt regardless
    const nextPrompt = promptIndex + 1;
    if (nextPrompt >= prompts.length) {
      setPromptIndex(0);
      setPrompts(shuffleArray(presetPrompts));
    } else {
      setPromptIndex(nextPrompt);
    }
  }

  function addCustomPrompt() {
    if (!customPrompt.trim()) return;
    setPrompts((prev) => [...prev, customPrompt.trim()]);
    setCustomPrompt("");
    setShowCustomInput(false);
  }

  function handlePlayAgain() {
    setPhase("setup");
    setPlayers([]);
    setPlayerIndex(0);
    setPromptIndex(0);
  }

  return (
    <div>
      {phase === "setup" && <SetupPhase onComplete={handleSetupComplete} />}
      {phase === "challenge" && (
        <div className="space-y-4">
          <ChallengePhase
            playerName={players[playerIndex].name}
            prompt={prompts[promptIndex]}
            onJudge={handleJudge}
          />

          {!showCustomInput ? (
            <button
              className="w-full text-center text-gray-500 underline"
              onClick={() => setShowCustomInput(true)}
            >
              お題を追加する
            </button>
          ) : (
            <div className="flex gap-2 px-4">
              <input
                className="flex-1 rounded-lg border border-neon-purple/50 bg-transparent px-3 py-2 text-white outline-none"
                placeholder="カスタムお題を入力"
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addCustomPrompt()}
              />
              <NeonButton color="purple" onClick={addCustomPrompt}>
                追加
              </NeonButton>
            </div>
          )}

          <NeonButton
            color="purple"
            className="w-full"
            onClick={handlePlayAgain}
          >
            終了する
          </NeonButton>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Verify build**

Run: `npm run build`
Expected: Build succeeds

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat: add positive-return main page with custom prompt support"
```

---

## Chunk 4: ディスティニークイズ (Multi-device)

### Task 11: Supabase setup and room logic

**Files:**
- Create: `src/lib/supabase.ts`
- Create: `src/lib/room.ts`
- Create: `__tests__/lib/room.test.ts`

- [ ] **Step 1: Install Supabase client**

```bash
npm install @supabase/supabase-js
```

- [ ] **Step 2: Create Supabase client**

Create `src/lib/supabase.ts`:

```typescript
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

- [ ] **Step 3: Create `.env.local.example`**

Create `.env.local.example`:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

- [ ] **Step 4: Add `.env.local` to `.gitignore`**

Append to `.gitignore`:

```
.env.local
```

- [ ] **Step 5: Implement room logic**

Create `src/lib/room.ts`:

```typescript
import { supabase } from "./supabase";

function generateRoomCode(): string {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

export async function createRoom() {
  const code = generateRoomCode();
  const { data, error } = await supabase
    .from("rooms")
    .insert({
      code,
      game_type: "destiny_quiz",
      status: "waiting",
      current_question: null,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function findRoomByCode(code: string) {
  const { data, error } = await supabase
    .from("rooms")
    .select("*")
    .eq("code", code)
    .eq("status", "waiting")
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  if (error) throw error;
  return data;
}

export async function joinRoom(roomId: string, playerName: string) {
  const { data, error } = await supabase
    .from("players")
    .insert({ room_id: roomId, name: playerName })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateRoomStatus(roomId: string, status: string) {
  const { error } = await supabase
    .from("rooms")
    .update({ status })
    .eq("id", roomId);

  if (error) throw error;
}

export async function setRoomQuestion(roomId: string, question: string) {
  const { error } = await supabase
    .from("rooms")
    .update({ current_question: question, status: "answering" })
    .eq("id", roomId);

  if (error) throw error;
}

export async function submitAnswer(playerId: string, answer: string) {
  const { error } = await supabase
    .from("players")
    .update({ answer })
    .eq("id", playerId);

  if (error) throw error;
}

export async function getPlayersInRoom(roomId: string) {
  const { data, error } = await supabase
    .from("players")
    .select("*")
    .eq("room_id", roomId)
    .order("joined_at", { ascending: true });

  if (error) throw error;
  return data;
}

export function subscribeToPlayers(
  roomId: string,
  callback: (players: any[]) => void
) {
  return supabase
    .channel(`room-players-${roomId}`)
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "players",
        filter: `room_id=eq.${roomId}`,
      },
      async () => {
        const players = await getPlayersInRoom(roomId);
        callback(players);
      }
    )
    .subscribe();
}

export function subscribeToRoom(
  roomId: string,
  callback: (room: any) => void
) {
  return supabase
    .channel(`room-${roomId}`)
    .on(
      "postgres_changes",
      {
        event: "UPDATE",
        schema: "public",
        table: "rooms",
        filter: `id=eq.${roomId}`,
      },
      (payload) => {
        callback(payload.new);
      }
    )
    .subscribe();
}
```

- [ ] **Step 6: Create Supabase SQL migration doc**

Create `docs/supabase-schema.sql`:

```sql
-- Run this in Supabase SQL Editor

create table rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null,
  game_type text not null default 'destiny_quiz',
  status text not null default 'waiting',
  current_question text,
  created_at timestamp with time zone default now()
);

create table players (
  id uuid primary key default gen_random_uuid(),
  room_id uuid references rooms(id) on delete cascade,
  name text not null,
  answer text,
  joined_at timestamp with time zone default now()
);

-- Enable realtime
alter publication supabase_realtime add table rooms;
alter publication supabase_realtime add table players;

-- RLS policies (allow all for now — tighten for production)
alter table rooms enable row level security;
alter table players enable row level security;

create policy "Allow all on rooms" on rooms for all using (true) with check (true);
create policy "Allow all on players" on players for all using (true) with check (true);
```

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: add Supabase client, room logic, and schema migration"
```

---

### Task 12: ディスティニークイズ — Entry page (create/join)

**Files:**
- Create: `src/app/destiny-quiz/page.tsx`
- Create: `src/components/destiny-quiz/create-room.tsx`
- Create: `src/components/destiny-quiz/join-room.tsx`

- [ ] **Step 1: Implement CreateRoom**

Create `src/components/destiny-quiz/create-room.tsx`:

```tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { NeonButton } from "@/components/ui/neon-button";
import { NeonInput } from "@/components/ui/neon-input";
import { createRoom, joinRoom } from "@/lib/room";

export function CreateRoom() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleCreate() {
    if (!name.trim()) return;
    setLoading(true);
    try {
      const room = await createRoom();
      const player = await joinRoom(room.id, name.trim());
      localStorage.setItem("playerId", player.id);
      localStorage.setItem("playerName", name.trim());
      router.push(`/destiny-quiz/host/${room.code}?roomId=${room.id}`);
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <NeonInput
        color="cyan"
        placeholder="あなたの名前"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <NeonButton
        color="cyan"
        className="w-full"
        onClick={handleCreate}
        disabled={!name.trim() || loading}
      >
        {loading ? "作成中..." : "ルームを作成"}
      </NeonButton>
    </div>
  );
}
```

- [ ] **Step 2: Implement JoinRoom**

Create `src/components/destiny-quiz/join-room.tsx`:

```tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { NeonButton } from "@/components/ui/neon-button";
import { NeonInput } from "@/components/ui/neon-input";
import { findRoomByCode, joinRoom } from "@/lib/room";

export function JoinRoom() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleJoin() {
    if (!code.trim() || !name.trim()) return;
    setLoading(true);
    setError("");
    try {
      const room = await findRoomByCode(code.trim());
      const player = await joinRoom(room.id, name.trim());
      localStorage.setItem("playerId", player.id);
      localStorage.setItem("playerName", name.trim());
      router.push(`/destiny-quiz/play/${room.code}?roomId=${room.id}`);
    } catch (e) {
      setError("ルームが見つかりません");
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <NeonInput
        color="cyan"
        placeholder="ルームコード（4桁）"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        maxLength={4}
      />
      <NeonInput
        color="cyan"
        placeholder="あなたの名前"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      {error && <p className="text-red-400 text-center">{error}</p>}
      <NeonButton
        color="cyan"
        className="w-full"
        onClick={handleJoin}
        disabled={!code.trim() || !name.trim() || loading}
      >
        {loading ? "参加中..." : "ルームに参加"}
      </NeonButton>
    </div>
  );
}
```

- [ ] **Step 3: Implement entry page**

Create `src/app/destiny-quiz/page.tsx`:

```tsx
import { NeonCard } from "@/components/ui/neon-card";
import { CreateRoom } from "@/components/destiny-quiz/create-room";
import { JoinRoom } from "@/components/destiny-quiz/join-room";

export default function DestinyQuizPage() {
  return (
    <div className="animate-fade-in space-y-8">
      <h2 className="text-center text-3xl font-bold text-neon-cyan text-glow-cyan">
        ディスティニークイズ
      </h2>

      <NeonCard color="cyan">
        <h3 className="mb-4 text-xl font-bold text-neon-cyan">ルームを作成</h3>
        <CreateRoom />
      </NeonCard>

      <div className="flex items-center gap-4">
        <div className="h-px flex-1 bg-gray-700" />
        <span className="text-gray-500">または</span>
        <div className="h-px flex-1 bg-gray-700" />
      </div>

      <NeonCard color="cyan">
        <h3 className="mb-4 text-xl font-bold text-neon-cyan">ルームに参加</h3>
        <JoinRoom />
      </NeonCard>
    </div>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: add destiny-quiz entry page with create/join room"
```

---

### Task 13: ディスティニークイズ — Host view

**Files:**
- Create: `src/app/destiny-quiz/host/[roomCode]/page.tsx`
- Create: `src/components/destiny-quiz/waiting-room.tsx`
- Create: `src/components/destiny-quiz/question-select.tsx`
- Create: `src/components/destiny-quiz/answer-reveal.tsx`
- Create: `src/components/destiny-quiz/destiny-result.tsx`

- [ ] **Step 1: Implement WaitingRoom**

Create `src/components/destiny-quiz/waiting-room.tsx`:

```tsx
"use client";

import { NeonButton } from "@/components/ui/neon-button";

type Player = { id: string; name: string };

type Props = {
  roomCode: string;
  players: Player[];
  onStart: () => void;
};

export function WaitingRoom({ roomCode, players, onStart }: Props) {
  return (
    <div className="animate-fade-in space-y-6">
      <div className="text-center">
        <p className="text-gray-400">ルームコード</p>
        <p className="text-6xl font-bold text-neon-cyan text-glow-cyan tracking-widest">
          {roomCode}
        </p>
        <p className="mt-2 text-gray-400">このコードを共有してください</p>
      </div>

      <div className="space-y-2">
        <p className="text-lg font-bold">参加者 ({players.length}人)</p>
        {players.map((p) => (
          <div
            key={p.id}
            className="rounded-lg border border-neon-cyan/30 bg-dark-card px-4 py-2"
          >
            {p.name}
          </div>
        ))}
      </div>

      <NeonButton
        color="cyan"
        className="w-full"
        disabled={players.length < 2}
        onClick={onStart}
      >
        ゲーム開始
      </NeonButton>
    </div>
  );
}
```

- [ ] **Step 2: Implement QuestionSelect**

Create `src/components/destiny-quiz/question-select.tsx`:

```tsx
"use client";

import { useState } from "react";
import { NeonButton } from "@/components/ui/neon-button";
import { NeonInput } from "@/components/ui/neon-input";
import presetQuestions from "@/data/destiny-questions.json";

type Props = {
  onSelect: (question: string) => void;
};

export function QuestionSelect({ onSelect }: Props) {
  const [customQuestion, setCustomQuestion] = useState("");
  const [showCustom, setShowCustom] = useState(false);

  return (
    <div className="animate-fade-in space-y-6">
      <h3 className="text-center text-xl font-bold text-neon-cyan">お題を選択</h3>

      <div className="space-y-3">
        {presetQuestions.map((q, i) => (
          <NeonButton
            key={i}
            color="cyan"
            className="w-full text-left text-base"
            onClick={() => onSelect(q)}
          >
            {q}
          </NeonButton>
        ))}
      </div>

      {!showCustom ? (
        <button
          className="w-full text-center text-gray-500 underline"
          onClick={() => setShowCustom(true)}
        >
          カスタムお題を入力
        </button>
      ) : (
        <div className="space-y-3">
          <NeonInput
            color="cyan"
            placeholder="カスタムお題を入力"
            value={customQuestion}
            onChange={(e) => setCustomQuestion(e.target.value)}
          />
          <NeonButton
            color="cyan"
            className="w-full"
            disabled={!customQuestion.trim()}
            onClick={() => onSelect(customQuestion.trim())}
          >
            このお題で開始
          </NeonButton>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 3: Implement AnswerReveal**

Create `src/components/destiny-quiz/answer-reveal.tsx`:

```tsx
"use client";

type PlayerAnswer = { id: string; name: string; answer: string | null };

type Props = {
  question: string;
  players: PlayerAnswer[];
};

export function AnswerReveal({ question, players }: Props) {
  return (
    <div className="animate-fade-in space-y-6">
      <div className="rounded-2xl border border-neon-cyan/30 bg-dark-card p-6 text-center shadow-neon-cyan">
        <p className="text-xl font-bold text-neon-cyan">{question}</p>
      </div>

      <div className="space-y-3">
        {players.map((p) => (
          <div
            key={p.id}
            className="rounded-lg border border-neon-cyan/30 bg-dark-card px-4 py-3"
          >
            <p className="text-sm text-gray-400">{p.name}</p>
            <p className="text-xl font-bold">{p.answer || "未回答"}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Implement DestinyResult**

Create `src/components/destiny-quiz/destiny-result.tsx`:

```tsx
"use client";

import { NeonButton } from "@/components/ui/neon-button";

type PlayerAnswer = { id: string; name: string; answer: string | null };

type Props = {
  players: PlayerAnswer[];
  onNextRound: () => void;
  onEnd: () => void;
};

function computeMatches(players: PlayerAnswer[]) {
  const groups: Record<string, string[]> = {};
  players.forEach((p) => {
    const key = (p.answer || "").trim().toLowerCase();
    if (!groups[key]) groups[key] = [];
    groups[key].push(p.name);
  });
  return Object.values(groups).filter((g) => g.length >= 2);
}

function getDestinyTitle(matchCount: number, totalPlayers: number): string {
  if (matchCount === totalPlayers) return "パーフェクトディスティニー";
  if (matchCount >= 4) return "クアドラプルディスティニー";
  if (matchCount === 3) return "トリプルディスティニー";
  if (matchCount === 2) return "ダブルディスティニー";
  return "ノーディスティニー";
}

export function DestinyResult({ players, onNextRound, onEnd }: Props) {
  const matches = computeMatches(players);
  const maxMatch = matches.reduce((max, g) => Math.max(max, g.length), 0);
  const title = maxMatch >= 2
    ? getDestinyTitle(maxMatch, players.length)
    : "ノーディスティニー";

  return (
    <div className="animate-fade-in space-y-6 py-4">
      <p
        className={`text-center text-4xl font-bold animate-pulse-neon ${
          maxMatch >= 2
            ? "text-neon-cyan text-glow-cyan"
            : "text-gray-500"
        }`}
      >
        {title}
      </p>

      {matches.length > 0 && (
        <div className="space-y-2">
          {matches.map((group, i) => (
            <div
              key={i}
              className="rounded-lg border border-neon-cyan bg-neon-cyan/10 px-4 py-2 text-center"
            >
              <span className="font-bold">{group.join(" & ")}</span>
              <span className="text-gray-400"> が一致！</span>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-4">
        <NeonButton color="cyan" className="flex-1" onClick={onNextRound}>
          次のお題
        </NeonButton>
        <NeonButton color="magenta" className="flex-1" onClick={onEnd}>
          終了
        </NeonButton>
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Implement Host page**

Create `src/app/destiny-quiz/host/[roomCode]/page.tsx`:

```tsx
"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { WaitingRoom } from "@/components/destiny-quiz/waiting-room";
import { QuestionSelect } from "@/components/destiny-quiz/question-select";
import { AnswerReveal } from "@/components/destiny-quiz/answer-reveal";
import { DestinyResult } from "@/components/destiny-quiz/destiny-result";
import { NeonButton } from "@/components/ui/neon-button";
import {
  subscribeToPlayers,
  getPlayersInRoom,
  setRoomQuestion,
  updateRoomStatus,
} from "@/lib/room";

type Phase = "waiting" | "question" | "answering" | "reveal" | "result";
type PlayerData = { id: string; name: string; answer: string | null };

export default function HostPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const roomCode = params.roomCode as string;
  const roomId = searchParams.get("roomId")!;

  const [phase, setPhase] = useState<Phase>("waiting");
  const [players, setPlayers] = useState<PlayerData[]>([]);
  const [question, setQuestion] = useState("");

  useEffect(() => {
    getPlayersInRoom(roomId).then(setPlayers);
    const channel = subscribeToPlayers(roomId, setPlayers);
    return () => { channel.unsubscribe(); };
  }, [roomId]);

  async function handleStart() {
    setPhase("question");
  }

  async function handleSelectQuestion(q: string) {
    setQuestion(q);
    await setRoomQuestion(roomId, q);
    setPhase("answering");
  }

  const answeredCount = players.filter((p) => p.answer).length;
  const allAnswered = players.length > 0 && answeredCount === players.length;

  async function handleReveal() {
    await updateRoomStatus(roomId, "revealed");
    setPhase("reveal");
  }

  function handleShowResult() {
    setPhase("result");
  }

  async function handleNextRound() {
    // Reset answers
    for (const p of players) {
      p.answer = null;
    }
    await updateRoomStatus(roomId, "waiting");
    setPhase("question");
  }

  function handleEnd() {
    router.push("/destiny-quiz");
  }

  return (
    <div>
      {phase === "waiting" && (
        <WaitingRoom
          roomCode={roomCode}
          players={players}
          onStart={handleStart}
        />
      )}
      {phase === "question" && (
        <QuestionSelect onSelect={handleSelectQuestion} />
      )}
      {phase === "answering" && (
        <div className="animate-fade-in space-y-6 text-center">
          <div className="rounded-2xl border border-neon-cyan/30 bg-dark-card p-6 shadow-neon-cyan">
            <p className="text-xl font-bold text-neon-cyan">{question}</p>
          </div>
          <p className="text-2xl font-bold">
            {answeredCount} / {players.length} 回答済み
          </p>
          <NeonButton
            color="cyan"
            className="w-full"
            disabled={!allAnswered}
            onClick={handleReveal}
          >
            {allAnswered ? "オープン！" : "回答を待っています..."}
          </NeonButton>
        </div>
      )}
      {phase === "reveal" && (
        <div className="space-y-6">
          <AnswerReveal question={question} players={players} />
          <NeonButton color="cyan" className="w-full" onClick={handleShowResult}>
            結果を見る
          </NeonButton>
        </div>
      )}
      {phase === "result" && (
        <DestinyResult
          players={players}
          onNextRound={handleNextRound}
          onEnd={handleEnd}
        />
      )}
    </div>
  );
}
```

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: add destiny-quiz host view with all phases"
```

---

### Task 14: ディスティニークイズ — Player view

**Files:**
- Create: `src/app/destiny-quiz/play/[roomCode]/page.tsx`
- Create: `src/components/destiny-quiz/answer-input.tsx`

- [ ] **Step 1: Implement AnswerInput**

Create `src/components/destiny-quiz/answer-input.tsx`:

```tsx
"use client";

import { useState } from "react";
import { NeonButton } from "@/components/ui/neon-button";
import { NeonInput } from "@/components/ui/neon-input";
import { submitAnswer } from "@/lib/room";

type Props = {
  playerId: string;
  question: string;
  onSubmitted: () => void;
};

export function AnswerInput({ playerId, question, onSubmitted }: Props) {
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!answer.trim()) return;
    setLoading(true);
    await submitAnswer(playerId, answer.trim());
    onSubmitted();
  }

  return (
    <div className="animate-fade-in space-y-6">
      <div className="rounded-2xl border border-neon-cyan/30 bg-dark-card p-6 text-center shadow-neon-cyan">
        <p className="text-xl font-bold text-neon-cyan">{question}</p>
      </div>

      <NeonInput
        color="cyan"
        placeholder="あなたの回答を入力"
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
      />

      <NeonButton
        color="cyan"
        className="w-full"
        disabled={!answer.trim() || loading}
        onClick={handleSubmit}
      >
        {loading ? "送信中..." : "回答する"}
      </NeonButton>
    </div>
  );
}
```

- [ ] **Step 2: Implement Player page**

Create `src/app/destiny-quiz/play/[roomCode]/page.tsx`:

```tsx
"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { AnswerInput } from "@/components/destiny-quiz/answer-input";
import { AnswerReveal } from "@/components/destiny-quiz/answer-reveal";
import { subscribeToRoom, subscribeToPlayers, getPlayersInRoom } from "@/lib/room";

type Phase = "waiting" | "answering" | "submitted" | "revealed";
type PlayerData = { id: string; name: string; answer: string | null };

export default function PlayerPage() {
  const searchParams = useSearchParams();
  const roomId = searchParams.get("roomId")!;
  const playerId = typeof window !== "undefined" ? localStorage.getItem("playerId") : null;

  const [phase, setPhase] = useState<Phase>("waiting");
  const [question, setQuestion] = useState("");
  const [players, setPlayers] = useState<PlayerData[]>([]);

  useEffect(() => {
    const roomChannel = subscribeToRoom(roomId, (room) => {
      if (room.status === "answering" && room.current_question) {
        setQuestion(room.current_question);
        setPhase("answering");
      }
      if (room.status === "revealed") {
        getPlayersInRoom(roomId).then((p) => {
          setPlayers(p);
          setPhase("revealed");
        });
      }
      if (room.status === "waiting") {
        setPhase("waiting");
        setQuestion("");
      }
    });

    const playerChannel = subscribeToPlayers(roomId, setPlayers);

    return () => {
      roomChannel.unsubscribe();
      playerChannel.unsubscribe();
    };
  }, [roomId]);

  return (
    <div>
      {phase === "waiting" && (
        <div className="animate-fade-in py-20 text-center">
          <p className="text-2xl font-bold text-neon-cyan text-glow-cyan animate-pulse-neon">
            ホストがゲームを開始するのを待っています...
          </p>
        </div>
      )}
      {phase === "answering" && playerId && (
        <AnswerInput
          playerId={playerId}
          question={question}
          onSubmitted={() => setPhase("submitted")}
        />
      )}
      {phase === "submitted" && (
        <div className="animate-fade-in py-20 text-center">
          <p className="text-3xl font-bold text-neon-cyan">回答済み ✓</p>
          <p className="mt-4 text-gray-400">他の人の回答を待っています...</p>
        </div>
      )}
      {phase === "revealed" && (
        <AnswerReveal question={question} players={players} />
      )}
    </div>
  );
}
```

- [ ] **Step 3: Verify build**

Run: `npm run build`
Expected: Build succeeds (may warn about missing env vars, that's ok)

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: add destiny-quiz player view with realtime sync"
```

---

## Chunk 5: Final Integration & Polish

### Task 15: Back navigation and final polish

**Files:**
- Modify: `src/app/sake-thief/page.tsx`
- Modify: `src/app/positive-return/page.tsx`
- Modify: `src/app/destiny-quiz/page.tsx`

- [ ] **Step 1: Add back button to all game pages**

Add to top of each game page's return JSX (before game content):

```tsx
import Link from "next/link";

// At top of return JSX:
<Link href="/" className="mb-4 inline-block text-gray-500 hover:text-white transition-colors">
  ← ゲーム選択に戻る
</Link>
```

Apply this to:
- `src/app/sake-thief/page.tsx`
- `src/app/positive-return/page.tsx`
- `src/app/destiny-quiz/page.tsx`

- [ ] **Step 2: Run all tests**

Run: `npx vitest run`
Expected: All tests pass

- [ ] **Step 3: Run build**

Run: `npm run build`
Expected: Build succeeds

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: add back navigation to all game pages"
```

---

### Task 16: Supabase setup guide

**Files:**
- Create: `docs/setup-guide.md`

- [ ] **Step 1: Write setup guide**

Create `docs/setup-guide.md`:

```markdown
# セットアップガイド

## 1. Supabase プロジェクト作成

1. https://supabase.com でアカウント作成
2. 新しいプロジェクトを作成
3. SQL Editorで `docs/supabase-schema.sql` を実行

## 2. 環境変数設定

`.env.local` を作成:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Settings > API からURL と anon key をコピー。

## 3. ローカル起動

```bash
npm install
npm run dev
```

http://localhost:3000 でアクセス。

## 4. Vercelデプロイ

1. GitHubにpush
2. Vercelでインポート
3. 環境変数を設定
4. デプロイ
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "docs: add setup guide for Supabase and deployment"
```

---

### Task 17: Final verification

- [ ] **Step 1: Run full test suite**

Run: `npx vitest run`
Expected: All tests pass

- [ ] **Step 2: Run build**

Run: `npm run build`
Expected: Build succeeds with no errors

- [ ] **Step 3: Start dev server and smoke test**

Run: `npm run dev`

Manual verification:
- Top page shows 3 game cards
- 酒泥棒: setup → reveal → timer → vote → result flow works
- ポジティブリターン: setup → challenge → judge flow works
- ディスティニークイズ: create/join room UI renders (full test requires Supabase)
