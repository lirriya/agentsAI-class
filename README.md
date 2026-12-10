# Révision Agents IA & SMA

Ce projet est une application web de révision pour le cours "Agents IA & Systèmes Multi-Agents" (L3 Informatique), basé sur le support de cours de Dr. Robin Vivian, Ph.D, MCF en informatique.

Lien vers les supports de cours : http://robin.vivian.free.fr/Supports/index.html

## Objectif du projet

L'application aide à réviser de manière progressive, avec un retour immédiat et un suivi de progression. Elle est pensée pour passer de la compréhension des notions à un entraînement plus proche des conditions d'examen.

## Fonctionnalités

- Mode Étude : réponses avec explications détaillées pour comprendre chaque notion.
- Mode Pratique : enchaînement de questions pour consolider les réflexes.
- Mode Examen : session chronométrée avec bilan final.
- Mode Théorie : fiches de synthèse par module (points clés et pièges fréquents).
- Types de questions : QCM, vrai/faux, choix multiple, questions à compléter.
- Filtrage par module, nombre de questions, type de question, questions faibles ou marquées.
- Tableau de progression : maîtrise par module (non vues, faibles, en cours, maîtrisées), tendance des dernières sessions, remise à zéro globale ou par module.
- Explications enrichies : réponse correcte, explication, "À retenir" et "Piège fréquent" lorsque ces informations sont disponibles.
- Sauvegarde locale de la progression dans le navigateur (localStorage).

## Structure du projet

- `app/` : application React + Vite + TypeScript
- `app/src/data/questions.json` : banque de questions
- `app/src/data/theory.ts` : fiches théoriques par module
- `app/src/lib/quiz.ts` : logique de quiz (normalisation, tirage, correction, maîtrise)
- `app/src/components/` : composants d'interface
- `app/scripts/check-questions.mts` : vérification de qualité de la banque de questions
- `material/` : supports de cours locaux (PDF, notes)

## Prérequis

- Node.js (version récente recommandée)
- npm

## Installation et lancement

Depuis la racine du projet :

```bash
cd app
npm install
npm run dev
```

Puis ouvrir l'URL affichée par Vite (en général `http://localhost:5173`).

## Scripts utiles

Dans le dossier `app/` :

```bash
# Lancer l'application en développement
npm run dev

# Vérifier le typage TypeScript et construire la version de production
npm run build

# Lancer le lint
npm run lint

# Vérifier la qualité de la banque de questions
node --experimental-strip-types scripts/check-questions.mts

# Lancer les tests unitaires (logique du quiz)
node --experimental-strip-types --test src/lib/quiz.test.mts
```

## Vérification de la banque de questions

Le script `check-questions.mts` permet de détecter notamment :

- les champs manquants ou invalides
- les identifiants dupliqués
- les réponses incorrectement configurées
- les doublons de texte de question (avertissement)
- les options de réponse trop déséquilibrées en longueur (avertissement)
- la répartition par module et par type de question

## Données et vie privée

- La progression (statistiques, historique, préférences de thème) est stockée localement dans le navigateur.
- Aucune donnée personnelle n'est envoyée à un serveur par l'application.

## Limites actuelles

- Les questions "pièges diagramme/définition" sont formulées en texte à partir du contenu du cours, pas à partir d'images extraites automatiquement du PDF.
- L'application ne remplace pas la lecture du support de cours. Elle complète le cours par un entraînement actif.


## Auteur / contexte

Projet de révision réalisé à partir du cours de Dr. Robin Vivian, Ph.D, MCF en informatique.
Ce dépôt est un outil pédagogique d'entraînement et de synthèse.
