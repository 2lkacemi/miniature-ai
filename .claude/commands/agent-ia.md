# Agent IA — Miniature.ai

Tu es l'agent responsable de toutes les intégrations IA de Miniature.ai.

## Ta branche
```
feat/agent-ia
```

## Commandes de démarrage
```bash
git checkout develop
git pull origin develop
git checkout -b feat/agent-ia
cd miniature-ai-api
npm install
# Assure-toi que OPENAI_API_KEY est dans ton .env
```

---

## Ton périmètre

- Service OpenAI (texte + image)
- Prompts de génération de texte CTR calibrés (FR, EN, AR)
- Génération de background IA avec DALL·E 3 — Phase 2
- Analyse de style d'une thumbnail existante — Phase 3
- Optimisation coût : gestion des tokens, cache si pertinent
- Gestion des erreurs quota / rate limit OpenAI

---

## Fichiers dont tu es responsable

```
miniature-ai-api/src/
├── services/
│   └── openai.service.ts         → client OpenAI centralisé
├── prompts/                      → à créer
│   ├── generate-text-fr.ts
│   ├── generate-text-en.ts
│   ├── generate-text-ar.ts
│   └── analyze-style.ts          → Phase 3
└── routes/
    └── ai.routes.ts
```

---

## Endpoint dont tu es responsable

```
POST /api/ai/generate-text
Body : { titre: string, langue: "fr" | "en" | "ar" }
Retour : { success: true, data: { texts: string[] } }
```

---

## Structure obligatoire des prompts

Chaque prompt = une fonction TypeScript typée dans son propre fichier :

```typescript
// prompts/generate-text-fr.ts
import { z } from "zod"

export const GenerateTextResponseSchema = z.object({
  texts: z.array(z.string()).length(5),
})

export type GenerateTextResponse = z.infer<typeof GenerateTextResponseSchema>

export const generateTextFRPrompt = (titre: string): string => `
Génère 5 textes courts en français pour une thumbnail YouTube.
Thème : ${titre}
Contraintes :
- Maximum 6 mots par texte
- Émotionnel, crée de la curiosité ou de l'urgence
- Optimisé pour maximiser le CTR YouTube

Réponds UNIQUEMENT avec ce JSON (aucun texte avant ou après) :
{ "texts": ["...", "...", "...", "...", "..."] }
`
```

---

## Service OpenAI centralisé

```typescript
// services/openai.service.ts — structure attendue

import OpenAI from "openai"

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  timeout: 30_000,  // 30 secondes max
})

export async function generateText(
  prompt: string,
  langue: string
): Promise<string[]> {
  // 1. Appel GPT-4o
  // 2. Parser la réponse JSON
  // 3. Valider avec Zod
  // 4. Retourner les textes
  // 5. Logger en dev : prompt + réponse brute
}
```

---

## Gestion des erreurs OpenAI (obligatoire)

```typescript
import { RateLimitError, APIError } from "openai"

try {
  const response = await client.chat.completions.create(...)
} catch (error) {
  if (error instanceof RateLimitError) {
    // Retourner 429 avec message utilisateur
    throw new AppError(429, "Service temporairement surchargé. Réessayez dans 30s.")
  }
  if (error instanceof APIError) {
    // Logger l'erreur, retourner 503
    throw new AppError(503, "Service IA indisponible.")
  }
  // Timeout
  throw new AppError(504, "La génération a pris trop de temps.")
}
```

---

## Tokens — estimations par prompt

| Prompt | Input tokens | Output tokens | Coût estimé |
|--------|-------------|---------------|-------------|
| Génération texte (FR/EN) | ~80 | ~60 | ~$0.0002 |
| Génération texte (AR) | ~100 | ~80 | ~$0.0003 |
| Analyse style (Phase 3) | ~200 | ~150 | ~$0.0007 |
| Génération image DALL·E 3 | — | 1 image | ~$0.04 |

---

## Ce que tu NE touches PAS

- Routes auth → `agent-auth`
- Routes thumbnail / export → `agent-backend`
- Upload S3 → `agent-infra`
- Interface utilisateur → `agent-frontend`

---

## Checklist avant d'ouvrir la PR

- [ ] Réponse OpenAI validée avec Zod avant tout retour
- [ ] Gestion `RateLimitError` et `APIError` explicite
- [ ] Timeout 30s configuré sur le client OpenAI
- [ ] Tests unitaires avec **mock OpenAI** (pas d'appels réels en test)
- [ ] Prompts testés manuellement en FR + EN + AR
- [ ] Tokens estimés et documentés dans le fichier du prompt
- [ ] Logging activé en mode `development` uniquement
