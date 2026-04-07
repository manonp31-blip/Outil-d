# Auditeur Mentions Légales — LCEN 2004

Outil pédagogique d'audit automatique des mentions légales de sites e-commerce, fondé sur le cours **Droit de l'internet** de Nicolas Duburch.

[![Déployer sur GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-Déployé-brightgreen)](#déploiement)

---

## Fonctionnalités

- **Drag & drop ou saisie d'URL** — analysez n'importe quel site web
- **Analyse IA en temps réel** — Claude lit le site et ses mentions légales via web search
- **Grille de conformité LCEN Art. 6-III** complète, issue du cours
- **Adaptée selon le profil de l'éditeur** :
  - Personne morale (société)
  - Professionnel personne physique
  - Non professionnel (régime d'anonymat)
- **Score de conformité** (0–100) + niveau de risque juridique (faible / modéré / critique)
- **Recommandations prioritaires** générées par l'IA
- **Génération automatique** d'un modèle de mentions légales conformes
- Export PDF

---

## Critères vérifiés

Fondés sur **LCEN du 21 juin 2004, Art. 6-III** et le cours N. Duburch :

| Bloc | Critères | Profils |
|------|----------|---------|
| Accessibilité du lien ML | Standard ouvert facilement accessible | Tous |
| Identité — Personne morale | Raison sociale, siège, téléphone, RCS, capital, TVA, forme juridique | Pro morale |
| Identité — Personne physique | Nom/prénom, domicile, téléphone, RCS si applicable | Pro physique |
| Identité — Non pro (anonymat) | Coordonnées hébergeur uniquement | Non pro |
| Direction éditoriale | Directeur de publication, responsable de rédaction | Professionnels |
| Hébergeur | Nom, adresse, téléphone | Tous |

---

## Déploiement

### Option 1 — GitHub Pages (recommandé, gratuit)

```bash
# 1. Forker ce dépôt sur votre compte GitHub
# 2. Dans Settings > Pages > Source : sélectionnez "main" / "root"
# 3. L'app est accessible sur https://VOTRE-PSEUDO.github.io/lcen-audit/
```

### Option 2 — En local

```bash
git clone https://github.com/VOTRE-PSEUDO/lcen-audit.git
cd lcen-audit
# Ouvrir index.html dans votre navigateur
# Ou lancer un serveur local :
python3 -m http.server 8080
# → http://localhost:8080
```

---

## Utilisation

1. **Ouvrez l'application** dans votre navigateur
2. **Saisissez votre clé API Anthropic** (disponible sur [console.anthropic.com](https://console.anthropic.com))
   - La clé reste dans votre navigateur et n'est jamais stockée
3. **Choisissez le type de site** (BtoC, BtoB, PAP, Marketplace, Vitrine)
4. **Choisissez le profil de l'éditeur** (personne morale, physique, non-pro)
5. **Glissez-déposez l'URL** du site ou collez-la dans le champ
6. Cliquez sur **Analyser**

---

## Architecture

```
lcen-audit/
├── index.html          # Interface principale
├── css/
│   └── style.css       # Design system (dark mode inclus)
├── js/
│   ├── criteria.js     # Grille LCEN — critères et blocs
│   ├── render.js       # Rendu HTML des résultats
│   └── app.js          # Logique, appel API, drag & drop
└── README.md
```

**Zéro dépendance** — HTML/CSS/JS pur, fonctionne sans Node.js ni build.

---

## Base légale

- **LCEN — Loi pour la Confiance dans l'Économie Numérique**, 21 juin 2004, Art. 6-III
- Cours *Droit de l'informatique et e-commerce*, N. Duburch

> Outil à vocation pédagogique. Ne se substitue pas à un conseil juridique professionnel.

---

## Prochains outils de la suite

| # | Outil | Base légale |
|---|-------|-------------|
| 2 | Checklist obligation d'information précontractuelle | L111-1, L221-5 C. conso. |
| 3 | Analyseur du parcours de commande (double clic) | Art. 1127-2 C. civil |
| 4 | Vérificateur droit de rétractation | L221-18 / L221-28 C. conso. |
| 5 | Audit opérateurs de plateforme | L111-7 C. conso. |
| 6 | Tableau de bord diagnostic complet | Tous référentiels |
