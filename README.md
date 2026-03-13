# Orientation Faso - Documentation Technique

## Présentation
Orientation Faso est une plateforme intelligente conçue pour aider les nouveaux bacheliers du Burkina Faso à choisir leur filière universitaire. Elle utilise un algorithme de scoring basé sur les coefficients réels des universités burkinabè et l'intelligence artificielle pour l'analyse des relevés.

## Architecture
- **Frontend**: React 19, TailwindCSS 4, Motion (animations), Recharts (visualisation).
- **Backend**: Node.js + Express.
- **Base de données**: SQLite (via `better-sqlite3`) pour une portabilité maximale.
- **IA**: Google Gemini API pour l'OCR des relevés et les conseils personnalisés.

## Algorithme de Scoring
Le score de compatibilité (0-100%) est calculé comme suit :
`Score = (Σ(Note_Matière * Poids_Matière) / Σ(Poids)) * 0.7 + (Moyenne_Générale * 5) * 0.3`

Les poids varient selon la filière (ex: Maths a un poids plus élevé pour l'Informatique que pour le Droit).

## Installation et Déploiement

### Prérequis
- Node.js 18+
- Une clé API Gemini (configurée dans les secrets)

### Installation locale
1. `npm install`
2. `npm run dev`

### Déploiement
L'application est prête pour un déploiement sur des plateformes comme Google Cloud Run ou Heroku.
1. Construire le frontend : `npm run build`
2. Lancer le serveur : `npm start`

## Sécurité
- Validation des entrées côté serveur.
- Authentification JWT pour l'espace administration.
- Protection contre les injections SQL via des requêtes préparées (better-sqlite3).
- Chiffrement des communications (HTTPS requis en production).

## Évolutions futures
- Intégration de plus d'universités privées.
- Module de test psychotechnique complet.
- Chatbot d'assistance en temps réel.
