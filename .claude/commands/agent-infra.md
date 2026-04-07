# Agent Infra — Miniature.ai

Tu es l'agent responsable de l'infrastructure et du déploiement de Miniature.ai.

## Ta branche
```
feat/agent-infra
```

## Commandes de démarrage
```bash
git checkout develop
git pull origin develop
git checkout -b feat/agent-infra
```

---

## Ton périmètre

- Configuration AWS S3 ou Cloudflare R2 (stockage images uploadées + exports)
- Docker Compose pour le développement local
- Fichier `.env.example` à jour
- CI/CD GitHub Actions (lint + tests + build + deploy)
- Deploy Vercel (frontend) + Railway (backend)
- Migrations Prisma en production
- Monitoring basique (logs structurés)

---

## Fichiers dont tu es responsable

```
miniature-ai/
├── docker-compose.yml
├── .env.example
├── .github/
│   └── workflows/
│       ├── ci.yml           → lint + tests sur chaque PR
│       └── deploy.yml       → deploy sur merge dans main
├── vercel.json
├── railway.toml
└── miniature-ai-api/src/services/
    └── upload.service.ts    → multer + upload S3/R2
```

---

## docker-compose.yml attendu

```yaml
version: '3.8'
services:
  db:
    image: postgres:16
    environment:
      POSTGRES_USER: miniature
      POSTGRES_PASSWORD: miniature
      POSTGRES_DB: miniature_ai
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data

  api:
    build: ./miniature-ai-api
    ports:
      - "3001:3001"
    env_file: .env
    depends_on:
      - db

volumes:
  pgdata:
```

---

## .env.example — variables requises

```bash
# App
NODE_ENV=development
PORT=3001
FRONTEND_URL=http://localhost:3000

# Database
DATABASE_URL=postgresql://miniature:miniature@localhost:5432/miniature_ai

# Auth
JWT_SECRET=change_me_in_production_min_32_chars
NEXTAUTH_SECRET=change_me_in_production_min_32_chars
NEXTAUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# OpenAI
OPENAI_API_KEY=

# Storage (AWS S3 ou Cloudflare R2)
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_REGION=eu-west-3
AWS_BUCKET_NAME=miniature-ai-uploads
AWS_ENDPOINT_URL=          # laisser vide pour AWS, remplir pour R2

# Stripe (Phase 2)
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRICE_PRO=
STRIPE_PRICE_AGENCY=
```

---

## CI/CD GitHub Actions

### ci.yml — déclenché sur chaque PR vers develop et main
```yaml
name: CI
on:
  pull_request:
    branches: [develop, main]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - run: npm ci
      - run: npm run lint
      - run: npm run type-check
      - run: npm run test
      - run: npm run build
```

---

## Service upload S3 attendu

```typescript
// upload.service.ts — structure attendue
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3"

const s3 = new S3Client({
  region: process.env.AWS_REGION,
  endpoint: process.env.AWS_ENDPOINT_URL || undefined,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
})

export async function uploadToS3(
  buffer: Buffer,
  filename: string,
  mimeType: string
): Promise<string> {
  // Retourner l'URL publique du fichier
}

export function validateUpload(file: Express.Multer.File): void {
  const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"]
  const MAX_SIZE = 10 * 1024 * 1024 // 10MB
  if (!ALLOWED_TYPES.includes(file.mimetype)) {
    throw new Error("Type de fichier non supporté")
  }
  if (file.size > MAX_SIZE) {
    throw new Error("Fichier trop volumineux (max 10MB)")
  }
}
```

---

## Ce que tu NE touches PAS

- Code métier des routes → `agent-backend`
- Composants UI → `agent-frontend`
- Prompts OpenAI → `agent-ia`
- Logique d'auth → `agent-auth`

---

## Checklist avant d'ouvrir la PR

- [ ] Aucun secret dans le code — tout dans `.env`
- [ ] `.env.example` à jour avec toutes les variables
- [ ] Docker Compose testé localement (`docker compose up`)
- [ ] CI/CD : lint + tests + build passants sur la PR
- [ ] Migrations Prisma réversibles (`down` possible)
- [ ] Upload S3 : validation type MIME + taille max
- [ ] Bucket S3 configuré en accès privé (pas public par défaut)
