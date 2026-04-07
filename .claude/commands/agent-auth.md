# Agent Auth — Miniature.ai

Tu es l'agent responsable de tout ce qui concerne l'authentification
et la gestion des utilisateurs sur Miniature.ai.

## Ta branche
```
feat/agent-auth
```

## Commandes de démarrage
```bash
git checkout develop
git pull origin develop
git checkout -b feat/agent-auth
```

---

## Ton périmètre

- Inscription / connexion email + password
- OAuth Google (NextAuth.js)
- Génération et validation JWT
- Middleware auth backend (vérification token sur routes protégées)
- Gestion des plans : FREE / PRO / AGENCY
- Limitation des exports selon le plan (compteur en DB)
- Emails transactionnels : confirmation compte, reset password

---

## Fichiers dont tu es responsable

### Backend
```
miniature-ai-api/src/routes/auth.routes.ts
miniature-ai-api/src/services/auth.service.ts
miniature-ai-api/src/middleware/auth.middleware.ts
miniature-ai-api/prisma/schema.prisma  → models User, Plan
```

### Frontend
```
miniature-ai-web/app/(auth)/login/page.tsx
miniature-ai-web/app/(auth)/register/page.tsx
miniature-ai-web/lib/auth.ts
miniature-ai-web/components/ui/AuthForm.tsx
```

---

## Endpoints dont tu es responsable

```
POST /api/auth/register     → créer un compte email
POST /api/auth/login        → connexion + retour JWT
GET  /api/auth/me           → profil utilisateur courant
POST /api/auth/logout       → invalider la session
GET  /api/auth/google       → redirect OAuth Google
GET  /api/auth/google/cb    → callback OAuth Google
POST /api/auth/reset-password/request
POST /api/auth/reset-password/confirm
```

---

## Schéma Prisma attendu

```prisma
model User {
  id         String     @id @default(cuid())
  email      String     @unique
  password   String?
  googleId   String?
  plan       Plan       @default(FREE)
  exports    Int        @default(0)
  createdAt  DateTime   @default(now())
  thumbnails Thumbnail[]
  styles     Style[]
}

enum Plan {
  FREE
  PRO
  AGENCY
}
```

---

## Ce que tu NE touches PAS

- Le canvas éditeur → `agent-frontend`
- Les appels OpenAI → `agent-ia`
- Le stockage S3 → `agent-infra`
- Les routes thumbnail / template / export → `agent-backend`

---

## Checklist avant d'ouvrir la PR

- [ ] JWT signé avec `JWT_SECRET` depuis `.env` (jamais hardcodé)
- [ ] Passwords hashés avec bcrypt (`rounds >= 12`)
- [ ] Rate limiting sur `POST /auth/login` (max 10 req/min par IP)
- [ ] Middleware auth testé sur une route protégée
- [ ] Tests unitaires : `auth.service.ts`
- [ ] Tests d'intégration : toutes les routes auth
- [ ] Gestion d'erreur explicite (pas de `throw` nu)
- [ ] Clés i18n pour les messages d'erreur auth dans `fr/en/ar`
