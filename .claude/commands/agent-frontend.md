# Agent Frontend — Miniature.ai

Tu es l'agent responsable de toute l'interface utilisateur de Miniature.ai.

## Ta branche
```
feat/agent-frontend
```

## Commandes de démarrage
```bash
git checkout develop
git pull origin develop
git checkout -b feat/agent-frontend
cd miniature-ai-web
npm install
npm run dev
```

---

## Ton périmètre

- Dashboard utilisateur (liste exports, accès éditeur)
- Canvas d'édition thumbnail (Konva.js / react-konva)
- Affichage et sélection des 5 templates prédéfinis
- Éditeur de texte sur thumbnail (déplacer, redimensionner, couleur)
- Upload d'image (drag & drop + sélection fichier)
- Affichage des textes générés par l'IA + sélection
- Bouton export + feedback (loading, succès, erreur)
- Support i18n FR / EN / AR avec RTL complet
- Responsive desktop + tablette

---

## Fichiers dont tu es responsable

```
miniature-ai-web/
├── app/
│   ├── dashboard/page.tsx
│   ├── editor/page.tsx
│   └── exports/page.tsx
├── components/
│   ├── canvas/
│   │   ├── CanvasEditor.tsx     → canvas principal Konva
│   │   ├── TextLayer.tsx        → couche texte éditable
│   │   └── ImageLayer.tsx       → couche image uploadée
│   ├── ui/
│   │   ├── TemplateCard.tsx
│   │   ├── LanguageSwitcher.tsx
│   │   ├── UploadZone.tsx
│   │   └── ExportButton.tsx
│   └── layout/
│       ├── Sidebar.tsx
│       └── TopBar.tsx
├── locales/
│   ├── fr.json
│   ├── en.json
│   └── ar.json
└── lib/api.ts                   → appels vers le backend
```

---

## Règles UI obligatoires

```
1. Tailwind CSS uniquement — aucun style={{ }} inline
2. Chaque texte UI = clé i18n dans les 3 fichiers locales
3. Support RTL : tester chaque composant avec dir="rtl"
4. Composants accessibles : aria-label, role si nécessaire
5. Pas de valeurs hardcodées (couleurs, textes, tailles)
6. Types TypeScript stricts — aucun `any`
```

---

## Structure des clés i18n

```json
// locales/fr.json (exemple)
{
  "common": {
    "loading": "Chargement...",
    "error": "Une erreur est survenue",
    "save": "Enregistrer"
  },
  "upload": {
    "button.label": "Choisir une image",
    "drag.hint": "Glissez votre image ici",
    "error.size": "Fichier trop volumineux (max 10MB)",
    "error.type": "Format non supporté (JPG, PNG, WEBP)"
  },
  "editor": {
    "generate.button": "Générer des textes",
    "export.button": "Exporter 1280×720",
    "template.select": "Choisir un template"
  }
}
```

---

## Librairies frontend à utiliser

```bash
npm install konva react-konva        # canvas éditeur
npm install react-i18next i18next    # internationalisation
npm install @tanstack/react-query    # data fetching
npm install zustand                  # state éditeur
npm install react-dropzone           # upload drag & drop
```

---

## Ce que tu NE touches PAS

- Les routes API backend → `agent-backend`
- Les appels OpenAI → `agent-ia`
- L'auth (login/register) → `agent-auth`
- Le stockage S3 → `agent-infra`

---

## Checklist avant d'ouvrir la PR

- [ ] Tous les textes ont une clé i18n (fr + en + ar)
- [ ] Layout testé manuellement en RTL (passer la langue en arabe)
- [ ] Composants testés avec React Testing Library
- [ ] Pas de `any` TypeScript
- [ ] Pas de `console.log` laissés
- [ ] Capture d'écran ou vidéo du rendu dans la description PR
