# 🏢 Dream Condo Tycoon

> **Gestisci il tuo condominio da sogno** — Un tycoon gestionale stile Kairosoft (*Dream House Days*, *Pocket Academy*, *Silver Screen Story*) giocabile nel browser, installabile come PWA, offline-first.

![Dream Condo Tycoon](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Tailwind](https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss)
![Zustand](https://img.shields.io/badge/Zustand-5-orange?logo=zustand)
![PWA](https://img.shields.io/badge/PWA-Ready-5a0fc8?logo=pwa)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000?logo=vercel)

---

## 🎮 Gameplay

| Feature | Descrizione |
|---------|-------------|
| **🏗️ Costruzione** | 3 tipologie unità (Monolocale, Bilocale, Attico) su griglia 6×10 per piano, fino a 10 piani |
| **🛋️ Arredamento** | 25+ mobili per categoria (letti, divani, cucine, bagno, elettrodomestici, decor) con rarità e bonus comfort/stile |
| **👥 Inquilini** | 4 tipi (Single, Coppia, Famiglia, Anziano) con bisogni, budget, personalità e lease dinamici |
| **💰 Economia** | Affitti basati su comfort/stile/spazio/condizione, manutenzione mobili, eventi casuali, reputazione |
| **📅 Progressione** | Giorni → Affitti → Reinvesti → Sblocca piani/arredi/inquilini migliori → Reputazione |
| **⚡ Eventi** | Manutenzioni, lamentele, compleanni, richieste inquilini con scelte a bivio |

---

## 🚀 Quick Start

```bash
# Clone & install
git clone https://github.com/TUO-UTENTE/dream-condo-tycoon.git
cd dream-condo-tycoon
npm install

# Development
npm run dev        # http://localhost:3000

# Production build
npm run build
npm run start      # Test build locale

# Deploy
# Push su GitHub → Import su Vercel → Auto-deploy
```

---

## 📱 PWA - Gioca sul Telefono

1. Apri `https://dream-condo-tycoon.vercel.app` su Chrome/Safari mobile
2. Menu → **"Installa app"** / **"Aggiungi a Home"**
3. Gioca **offline**, a schermo intero, con touch nativo

> **Touch controls**: Drag = sposta vista · Pinch = zoom · Tap = seleziona/costruisci

---

## 🏗️ Architettura

```
src/
├── app/                    # Next.js App Router
│   ├── page.tsx           # Entry point (client)
│   ├── layout.tsx         # Root layout + PWA meta
│   └── globals.css        # Tailwind + design system
├── components/            # React UI Components
│   ├── GameHUD.tsx        # Top bar: stats, events, actions
│   └── SidePanel.tsx      # Right panel: build/furniture/tenants/stats
├── game/
│   ├── scenes/
│   │   └── GameScene.tsx  # Canvas renderer + input handling
│   ├── systems/
│   │   ├── store.ts       # Zustand store (state + persistence)
│   │   └── renderer.ts    # Canvas 2D rendering engine
│   ├── types/
│   │   └── index.ts       # All TypeScript types + game data
│   └── data/              # (future: JSON data files)
└── lib/
    └── utils.ts           # Helpers
```

### Tech Stack

| Layer | Technology | Why |
|-------|------------|-----|
| Framework | **Next.js 16** (App Router) | Native Vercel, SSR/SSG, Turbopack |
| State | **Zustand** + persist middleware | Simple, fast, localStorage sync |
| Rendering | **HTML5 Canvas 2D** | 60fps grid scrolling, touch pan/zoom |
| Styling | **Tailwind CSS 4** | Utility-first, responsive, dark mode |
| PWA | **next-pwa** + custom SW | Offline, install, background sync |
| Deploy | **Vercel** | Zero-config, global CDN, HTTPS |

---

## 🎯 Roadmap

### v1.0 (Current MVP)
- [x] Core loop: costruisci → arreda → affitta → incassa
- [x] 3 unit types, 25 furniture, 4 tenant types
- [x] Save/Load localStorage + export JSON
- [x] PWA install + offline
- [x] Touch/mouse controls
- [x] Events system

### v1.1 - Content & Polish
- [ ] Pixel art assets (Kenney/itch.io) replacing colored rects
- [ ] More furniture (50+), rare/epic/legendary items
- [ ] Tenant portraits, animations, speech bubbles
- [ ] Sound effects (Web Audio API)
- [ ] Tutorial/onboarding flow
- [ ] Statistics/charts (income over time, occupancy rate)

### v1.2 - Depth
- [ ] Building upgrades (elevator, laundry, gym, roof garden)
- [ ] Tenant relationships (couples form, families grow, seniors pass away)
- [ ] Seasons/weather affecting comfort needs
- [ ] Prestige system (reset for permanent bonuses)
- [ ] Achievements

### v2.0 - Multiplayer/Social
- [ ] Visit friends' buildings
- [ ] Global leaderboards
- [ ] Weekly challenges
- [ ] Cloud save (Firebase/Supabase)

---

## 🎨 Asset Guidelines

Se vuoi contribuire con pixel art:

| Asset | Size | Style |
|-------|------|-------|
| Unit floors | 64×96 per cell | 16-bit, top-down, Kairosoft vibe |
| Furniture | 32×32 per cell | Consistent palette, recognizable silhouettes |
| Tenants | 32×32 | 4-frame walk + idle, 4 types × 3 variants |
| UI icons | 24×24 | Mono, clean |

Palette suggerita (16 colori): `#0f172a`, `#1e293b`, `#334155`, `#475569`, `#64748b`, `#94a3b8`, `#cbd5e1`, `#f1f5f9`, `#ef4444`, `#f97316`, `#f59e0b`, `#eab308`, `#22c55e`, `#3b82f6`, `#a855f7`, `#ec4899`

---

## 📄 Licenza

MIT License — Usa, modifica, condividi liberamente. Attribution appreciated.

---

## 🙏 Crediti

- **Ispirazione**: Kairosoft (*Dream House Days*, *Pocket Academy*, *Silver Screen Story*, *Game Dev Story*)
- **Asset placeholder**: Generated via Canvas API (da sostituire con pixel art)
- **Font**: Inter + JetBrains Mono (Google Fonts)
- **Icons**: Unicode emoji + custom SVG

---

**Buon divertimento, e che i tuoi inquilini siano sempre felici! 🏠✨**" "  
" "  
