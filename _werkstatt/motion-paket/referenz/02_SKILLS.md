# Prompt Motion – Skills

Alle Einträge, die einen installierbaren Claude-Skill statt (oder zusätzlich zu) einem einzelnen Prompt verwenden.

Quelle: https://prompt-motion.com · Stand: 29.11.2026 · Einträge in dieser Datei: 6

Die Prompts gehören den jeweiligen Creators, die sie auf X geteilt haben; jeder Eintrag verlinkt den Original-Post. Die Nummer (z. B. 001) ist in allen Dateien gleich und entspricht der Reihenfolge auf der Startseite.

## Inhaltsverzeichnis

| Nr. | Titel | Creator | Tags | Typ |
|---|---|---|---|---|
| 013 | TasteSkill dashboard showcase | @LexnLin | Product UI, Charts | Skill |
| 014 | HTML app demo skill | @MengTo | Product UI | Skill |
| 019 | Cinetic skill launch film | @LexnLin | Product UI, Code | Skill |
| 026 | Reddit marketing tool launch video | @anthonyriera | Product UI, Characters | Skill |
| 078 | Animated agent session story | @jake11moran | Characters | Skill |
| 155 | Indian civilisation history film | @BuildFastWithAI | Diagrams | Prompt + Skill |

---

## Einträge

### 013 · TasteSkill dashboard showcase

- **Creator:** Leon Lin (@LexnLin)
- **Typ:** Skill
- **Tags:** Product UI, Charts
- **Modell:** Opus 5.5
- **Gepostet:** Oct 20, 2026
- **Quelle:** [Original-Post auf X](https://x.com/LexnLin/status/2112674349132194185) · [Prompt-Motion-Seite](https://prompt-motion.com/lexnlin-f9b3bd8) · [Video (MP4)](https://media.prompt-motion.com/lexnlin-f9b3bd8/video.576f3289.mp4)

**Skill:** A design skill that gives coding agents an art direction, real images and in-browser checks so they build distinctive websites, dashboards and app screens.

Installation:

```bash
npx skills add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"
```

Repository: https://github.com/Leonxlnx/taste-skill

---

### 014 · HTML app demo skill

- **Creator:** Meng To (@MengTo)
- **Typ:** Skill
- **Tags:** Product UI
- **Modell:** Opus 5.5 · **Stack/Tools:** React
- **Gepostet:** Oct 21, 2026
- **Quelle:** [Original-Post auf X](https://x.com/MengTo/status/2112843787777249661) · [Prompt-Motion-Seite](https://prompt-motion.com/mengto-a7f4679) · [Video (MP4)](https://media.prompt-motion.com/mengto-a7f4679/video.3dd55ec1.mp4)

**Skill:** Builds a live HTML product demo: a Mac-style app window that plays your app step by step, with every frame drawn from one clock so it can loop, scrub, jump to a step and freeze.

Installation:

```bash
npx skills add MengTo/Skills --skill html-demo
```

Repository: https://github.com/MengTo/Skills/tree/main/agent-skills/web-design/html-demo

---

### 019 · Cinetic skill launch film

- **Creator:** Leon Lin (@LexnLin)
- **Typ:** Skill
- **Tags:** Product UI, Code
- **Modell:** Opus 5.5
- **Gepostet:** Oct 4, 2026
- **Quelle:** [Original-Post auf X](https://x.com/LexnLin/status/2106891315371737480) · [Prompt-Motion-Seite](https://prompt-motion.com/lexnlin-6161a6) · [Video (MP4)](https://media.prompt-motion.com/lexnlin-6161a6/video.45c0b958.mp4)

**Skill:** An agent skill that has your coding agent concept, brand, score and render a short cinematic launch film or motion piece from code.

Installation:

```bash
npx skills add Leonxlnx/cinetic
```

Repository: https://github.com/Leonxlnx/cinetic

---

### 026 · Reddit marketing tool launch video

- **Creator:** Anthony Riera (@anthonyriera)
- **Typ:** Skill
- **Tags:** Product UI, Characters
- **Modell:** Opus 5.5 · **Iterationen:** Many rounds · **Stack/Tools:** Remotion
- **Gepostet:** Sep 26, 2026
- **Quelle:** [Original-Post auf X](https://x.com/anthonyriera/status/2103784508860305566) · [Prompt-Motion-Seite](https://prompt-motion.com/anthonyriera-9b1b2a) · [Video (MP4)](https://media.prompt-motion.com/anthonyriera-wtf-opus-5-5-is/video.860c509b.mp4)

**Skill:** A Claude Code skill that learns your product's design system, interviews you about the film, then builds and renders a launch or landing-page video in Remotion using your real components, logo and music.

Installation:

```bash
/plugin marketplace add Rieranthony/product-film-skill
/plugin install product-film@product-film-skill
```

Repository: https://github.com/Rieranthony/product-film-skill

---

### 078 · Animated agent session story

- **Creator:** Jake Moran (@jake11moran)
- **Typ:** Skill
- **Tags:** Characters
- **Modell:** Opus 5.5 · **Stack/Tools:** HyperFrames
- **Gepostet:** Sep 24, 2026
- **Quelle:** [Original-Post auf X](https://x.com/jake11moran/status/2103247490237825416) · [Prompt-Motion-Seite](https://prompt-motion.com/jake11moran-a269c4) · [Video (MP4)](https://media.prompt-motion.com/jake11moran-session-story-created-a-skill/video.13dbb433.mp4)

**Skill:** Has your agent read your local Claude Code history and turn a typical session with you into a short scored animated film rendered in HyperFrames.

Installation:

```bash
npx skills add heygen-com/hyperframes-community-skills --skill session-story
```

Repository: https://github.com/heygen-com/hyperframes-community-skills/tree/master/skills/session-story

---

### 155 · Indian civilisation history film

- **Creator:** Build Fast with AI (@BuildFastWithAI)
- **Typ:** Prompt + Skill
- **Tags:** Diagrams
- **Modell:** Opus 5.5 · **Iterationen:** One-shot
- **Gepostet:** Sep 28, 2026
- **Quelle:** [Original-Post auf X](https://x.com/BuildFastWithAI/status/2104451249269780900) · [Prompt-Motion-Seite](https://prompt-motion.com/buildfastwithai-53234e) · [Video (MP4)](https://media.prompt-motion.com/buildfastwithai-opus-5-5-just-created/video.38fed458.mp4)

**Prompt:**

```text
generate a creative mp4 video on indian civilisation with music and sound effects.
```

**Skill:** A Claude skill that makes an animated MP4 film on any topic, with every frame drawn in code and a synthesised, beat-synced soundtrack.

Installation:

```bash
npx skills@latest add https://github.com/buildfastwithai/buildfast-skills
```

Repository: https://github.com/buildfastwithai/buildfast-skills/tree/main/generative-film-skill

---
