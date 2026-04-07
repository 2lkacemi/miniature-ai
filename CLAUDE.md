# Miniature.ai — CLAUDE.md

## Projet
SaaS de génération de thumbnails YouTube optimisés CTR.
Stack : Next.js 14 + Node.js/Express + PostgreSQL + OpenAI API.
Support multilingue : FR (défaut), EN, AR natif (RTL).

## Architecture
```
miniature-ai/
├── miniature-ai-web/     → Frontend Next.js 14
├── miniature-ai-api/     → Backend Node.js + Express
├── prisma/               → Schéma base de données
└── .claude/commands/     → Commandes agents Claude
```

---

## Conventions Git

- `main`    → production uniquement, **protégée**
- `develop` → intégration, **protégée**
- `feat/agent-{nom}` → branche de chaque agent

**Format commits :**
```
type(scope): description courte en minuscules

types : feat | fix | refactor | test | docs | chore
exemple : feat(auth): add Google OAuth login
          fix(canvas): correct RTL text alignment
          test(api): add export route integration tests
```

**Règles strictes :**
- Aucun agent ne push directement sur `main` ou `develop`
- PR obligatoire avec description + tests passants
- Squash & merge uniquement (historique propre)

---

## Conventions Code

| Élément | Convention |
|---------|------------|
| Langage | TypeScript strict (`strict: true`) |
| Formatage | Prettier (`.prettierrc`) |
| Lint | ESLint (`.eslintrc`) |
| Fichiers | `kebab-case` |
| Composants React | `PascalCase` |
| Fonctions / variables | `camelCase` |
| Constantes | `SCREAMING_SNAKE_CASE` |
| Types / Interfaces | `PascalCase` préfixé `I` pour interfaces |

---

## Structure Frontend (`miniature-ai-web/`)

```
app/
├── (auth)/login, register     → pages auth
├── dashboard/                 → page principale
├── editor/                    → canvas éditeur
└── layout.tsx                 → i18n + RTL provider

components/
├── canvas/    → CanvasEditor, TextLayer, ImageLayer
├── ui/        → Button, TemplateCard, LanguageSwitcher
└── layout/    → Sidebar, TopBar

lib/
├── api.ts     → appels backend
├── auth.ts    → helpers auth
└── i18n.ts    → config internationalisation

locales/
├── fr.json    → français (défaut)
├── en.json    → anglais
└── ar.json    → arabe (RTL)
```

**Règles UI :**
- Tailwind CSS uniquement — pas de `style={{}}` inline
- Chaque texte UI = clé i18n dans les 3 fichiers locales
- Support RTL : tester chaque composant en `dir="rtl"`
- Composants accessibles : `aria-label`, `role` appropriés

---

## Structure Backend (`miniature-ai-api/`)

```
src/
├── routes/       → auth, thumbnail, template, style, export, ai
├── controllers/  → logique par domaine
├── services/     → auth, openai, upload, render
├── middleware/   → auth, rateLimit, validate
└── index.ts      → point d'entrée

prisma/
└── schema.prisma → User, Thumbnail, Template, Style, Plan
```

**Règles API :**
- Format réponse uniforme :
  ```json
  { "success": true, "data": {...} }
  { "success": false, "error": "message lisible" }
  ```
- Codes HTTP : `200` OK · `201` Created · `400` Bad Request · `401` Unauthorized · `429` Too Many Requests
- Accès DB via **Prisma uniquement** — pas de SQL brut
- Validation **Zod** sur tous les `body` et `params`
- Variables d'env via `process.env` + validation Zod au démarrage

---

## Tests

| Couche | Outil |
|--------|-------|
| Frontend composants | Vitest + React Testing Library |
| Backend unitaires | Jest |
| Backend intégration | Jest + Supertest |
| E2E | Playwright |

- Couverture minimale : **70%** sur les nouveaux fichiers
- Tout nouvel endpoint = test d'intégration obligatoire
- Mocks OpenAI obligatoires dans les tests (pas d'appels réels)

---

## Sécurité

- Jamais de secrets dans le code → utiliser `.env`
- `.env` jamais commité → `.env.example` à la place
- Valider toutes les entrées avec Zod côté backend
- Rate limiting sur toutes les routes publiques
- Sanitiser les uploads : type MIME + taille max 10MB
- Passwords hashés bcrypt (rounds >= 12)
- JWT signé avec secret env (rotation possible)

---

## IA / OpenAI

- Modèle texte : `gpt-4o`
- Modèle image : `dall-e-3` (Phase 2)
- Timeout max : 30 secondes
- Logger prompts + réponses en mode `development`
- Gérer explicitement : `RateLimitError`, `APIError`, timeout
- Toujours valider la réponse JSON avec Zod avant de retourner

---

## Internationalisation

- Langues : `fr` (défaut), `en`, `ar`
- Arabe : support RTL obligatoire (`dir="rtl"` sur `<html>`)
- Clés i18n : `snake_case` par domaine
  - ex : `upload.button.label`, `auth.error.invalid_credentials`
- Toute nouvelle string UI = clé i18n dans les 3 fichiers

---

## Agents — Responsabilités

| Agent | Branche | Périmètre |
|-------|---------|-----------|
| `agent-auth` | `feat/agent-auth` | Auth, JWT, OAuth, plans utilisateurs |
| `agent-frontend` | `feat/agent-frontend` | UI, canvas, templates, i18n RTL |
| `agent-backend` | `feat/agent-backend` | API REST, Prisma, export, upload |
| `agent-ia` | `feat/agent-ia` | Prompts OpenAI, génération texte/image |
| `agent-infra` | `feat/agent-infra` | S3, Docker, CI/CD, déploiement |

---

## Checklist revue PR (lead)

- [ ] Types TypeScript corrects — pas de `any` implicite
- [ ] Pas de `console.log` laissés en production
- [ ] Gestion d'erreur explicite sur chaque `try/catch`
- [ ] Pas de secrets ou tokens hardcodés
- [ ] Clés i18n présentes dans `fr.json`, `en.json` ET `ar.json`
- [ ] Layout testé en RTL si composant UI
- [ ] Tests ajoutés et passants (`npm run test`)
- [ ] Types vérifiés (`npm run type-check`)
- [ ] Lint propre (`npm run lint`)
- [ ] Build OK (`npm run build`)
