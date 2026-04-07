# Commande : revue de PR (lead uniquement)

Utilise cette commande pour relire une PR avant de merger dans `develop`.

---

## Commandes de vérification rapide

```bash
# Checkout de la branche à relire
git fetch origin
git checkout feat/agent-{nom}/{feature}

# Lancer tous les checks
npm run lint
npm run type-check
npm run test
npm run build
```

---

## Checklist de revue

### Qualité du code
- [ ] Types TypeScript corrects — pas de `any` implicite
- [ ] Pas de `console.log` laissés (sauf dans services IA en dev)
- [ ] Gestion d'erreur explicite sur chaque `try/catch` (pas de catch vide)
- [ ] Pas de secrets ou tokens hardcodés
- [ ] Pas de TODO ou FIXME non résolus

### Fonctionnel
- [ ] La feature fait bien ce que la PR décrit
- [ ] Les cas d'erreur sont gérés (input invalide, service down, quota dépassé)
- [ ] Pas de régression sur les features existantes
- [ ] Comportement cohérent entre les 3 langues

### Internationalisation (si UI)
- [ ] Toutes les nouvelles strings ont une clé i18n
- [ ] Clé présente dans `fr.json`, `en.json` ET `ar.json`
- [ ] Layout testé en RTL (arabe) — screenshot dans la PR

### Tests
- [ ] Tests ajoutés pour le nouveau code
- [ ] Tous les tests passent (`npm run test`)
- [ ] Couverture >= 70% sur les nouveaux fichiers
- [ ] Pas d'appels réels à OpenAI dans les tests (mocks)

### Sécurité
- [ ] Inputs validés côté backend avec Zod
- [ ] Middleware auth présent sur les routes protégées
- [ ] Rate limiting en place sur les nouvelles routes publiques
- [ ] Uploads : validation type MIME + taille max

### API (si nouvel endpoint)
- [ ] Format réponse `{ success, data }` respecté
- [ ] Codes HTTP appropriés (200/201/400/401/403/404/429/500)
- [ ] Pagination sur les routes GET liste

---

## Niveaux de feedback

**Bloquant** — doit être corrigé avant le merge :
- Bug fonctionnel
- Faille de sécurité
- Tests manquants ou cassés
- Type error TypeScript

**Non bloquant** — à corriger dans une prochaine PR :
- Amélioration de lisibilité
- Optimisation performance
- Refactoring suggéré

---

## Décision finale

| Résultat | Action |
|----------|--------|
| Tout OK | Squash & Merge dans `develop` |
| Corrections mineures | Approve + commentaires, l'agent corrige |
| Corrections bloquantes | Request Changes avec liste précise |
| Refonte nécessaire | Fermer la PR, nouvelle branche |

---

## Merge dans main (release)

Ne merger dans `main` que quand `develop` est stable :

```bash
git checkout main
git merge --no-ff develop -m "release: v{version}"
git tag v{version}
git push origin main --tags
```

Vérifier avant :
- [ ] Toutes les PR de la release sont dans `develop`
- [ ] Tests E2E Playwright passants sur `develop`
- [ ] Variables d'env de production à jour
- [ ] Migration Prisma prête si changement de schéma
