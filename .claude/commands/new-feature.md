# Commande : nouvelle feature

Utilise cette commande pour démarrer une nouvelle feature sur Miniature.ai.

## Étape 1 — Identifier l'agent responsable

| Feature | Agent |
|---------|-------|
| Login, register, OAuth, plans | `agent-auth` |
| UI, canvas, templates, i18n | `agent-frontend` |
| Endpoint API, Prisma, export | `agent-backend` |
| Génération texte/image IA | `agent-ia` |
| S3, Docker, CI/CD, deploy | `agent-infra` |

Si la feature touche 2 agents → ouvrir 2 branches séparées, coordonner les types TypeScript partagés.

---

## Étape 2 — Créer la branche

```bash
git checkout develop
git pull origin develop
git checkout -b feat/agent-{nom}/{description-courte}

# Exemples :
# feat/agent-frontend/canvas-text-editor
# feat/agent-backend/export-endpoint
# feat/agent-ia/arabic-text-generation
```

---

## Étape 3 — Implémenter

- Respecter toutes les conventions de `CLAUDE.md`
- Lire le fichier `.claude/commands/agent-{ton-agent}.md` pour les règles spécifiques
- Committer régulièrement (pas de commit de 500 lignes)
- Format : `type(scope): description`

---

## Étape 4 — Avant d'ouvrir la PR

```bash
# Depuis le dossier concerné
npm run lint          # 0 erreur
npm run type-check    # 0 erreur TypeScript
npm run test          # tous les tests passent
npm run build         # build OK
```

---

## Étape 5 — Template de PR

Titre : `feat(scope): description courte`

```markdown
## Résumé
[Ce que fait cette feature en 1-2 phrases]

## Changements
- [ item 1 ]
- [ item 2 ]

## Tests
- [ ] Tests unitaires ajoutés
- [ ] Tests d'intégration (si nouvel endpoint)
- [ ] Testé manuellement en FR + EN + AR (si UI)

## Captures (si UI)
[Screenshot ou vidéo du rendu]

## Checklist agent
[Coller la checklist de ton fichier agent-{nom}.md complétée]

## Notes pour le reviewer
[Points d'attention, choix techniques à valider, questions]
```

---

## Étape 6 — Après le merge

```bash
git checkout develop
git pull origin develop
git branch -d feat/agent-{nom}/{description}  # nettoyer la branche locale
```
