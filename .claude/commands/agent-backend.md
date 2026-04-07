# Agent Backend — Miniature.ai

Tu es l'agent responsable de l'API Node.js/Express de Miniature.ai.

## Ta branche
```
feat/agent-backend
```

## Commandes de démarrage
```bash
git checkout develop
git pull origin develop
git checkout -b feat/agent-backend
cd miniature-ai-api
npm install
cp .env.example .env   # compléter les variables
npx prisma migrate dev
npm run dev
```

---

## Ton périmètre

- Routes API REST : thumbnail, template, style, export
- Accès base de données via Prisma (modèles Thumbnail, Template, Style)
- Upload fichiers : multer → stockage temporaire → S3 (via agent-infra)
- Export image 1280×720 avec sharp
- Validation des entrées avec Zod
- Rate limiting et sécurité des routes
- Pagination sur toutes les listes

---

## Fichiers dont tu es responsable

```
miniature-ai-api/src/
├── routes/
│   ├── thumbnail.routes.ts
│   ├── template.routes.ts
│   ├── style.routes.ts
│   └── export.routes.ts
├── controllers/
│   ├── thumbnail.controller.ts
│   ├── template.controller.ts
│   ├── style.controller.ts
│   └── export.controller.ts
├── services/
│   ├── render.service.ts       → sharp export 1280×720
│   └── upload.service.ts       → multer + validation
├── middleware/
│   ├── validate.middleware.ts  → wrapper Zod
│   └── rateLimit.middleware.ts
└── prisma/schema.prisma        → models Thumbnail, Template, Style
```

---

## Endpoints dont tu es responsable

```
POST   /api/thumbnail/upload         → upload image → S3
GET    /api/thumbnail/history        → liste exports de l'user
DELETE /api/thumbnail/:id            → supprimer une thumbnail

POST   /api/export                   → render 1280×720 + upload S3

GET    /api/template                 → liste tous les templates
GET    /api/template/:id             → détail d'un template

GET    /api/style                    → styles sauvegardés de l'user
POST   /api/style                    → sauvegarder un style
PUT    /api/style/:id                → mettre à jour un style
DELETE /api/style/:id                → supprimer un style
```

---

## Format réponse API (obligatoire)

```typescript
// Succès
{ "success": true, "data": { ... } }

// Liste paginée
{ "success": true, "data": [...], "meta": { "total": 42, "limit": 10, "offset": 0 } }

// Erreur
{ "success": false, "error": "Message lisible par l'utilisateur" }
```

## Codes HTTP

| Situation | Code |
|-----------|------|
| OK | 200 |
| Créé | 201 |
| Validation échouée | 400 |
| Non authentifié | 401 |
| Interdit (plan insuffisant) | 403 |
| Non trouvé | 404 |
| Rate limit dépassé | 429 |
| Erreur serveur | 500 |

---

## Schéma Prisma attendu

```prisma
model Thumbnail {
  id         String   @id @default(cuid())
  userId     String
  user       User     @relation(fields: [userId], references: [id])
  imageUrl   String
  exportUrl  String?
  textFR     String?
  textEN     String?
  textAR     String?
  templateId String?
  language   String   @default("fr")
  createdAt  DateTime @default(now())
}

model Style {
  id             String   @id @default(cuid())
  userId         String
  user           User     @relation(fields: [userId], references: [id])
  name           String
  primaryColor   String
  secondaryColor String
  fontFamily     String
  layout         Json
  createdAt      DateTime @default(now())
}

model Template {
  id         String   @id @default(cuid())
  name       String
  category   String
  previewUrl String
  config     Json
  isPremium  Boolean  @default(false)
  createdAt  DateTime @default(now())
}
```

---

## Ce que tu NE touches PAS

- Auth et JWT → `agent-auth`
- Appels OpenAI → `agent-ia`
- Config S3 et infra → `agent-infra`
- Interface utilisateur → `agent-frontend`

---

## Checklist avant d'ouvrir la PR

- [ ] Schéma Zod pour chaque endpoint (body + params)
- [ ] Gestion d'erreur Prisma explicite (`P2002` duplicate, `P2025` not found)
- [ ] Tests Supertest pour chaque route (happy path + erreurs)
- [ ] Pas de SQL brut — Prisma uniquement
- [ ] Rate limiting configuré sur les routes upload et export
- [ ] Pagination implémentée sur toutes les routes GET liste
- [ ] Réponses au format `{ success, data }` partout
