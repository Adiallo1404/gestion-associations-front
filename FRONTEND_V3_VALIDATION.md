# POTTAL AI V3 — intégration frontend

## Installation locale
Conserver le fichier `.env.local` existant et la branche Git v3. Copier les fichiers de cette archive dans le projet existant (ne pas supprimer `.git`). Exécuter `npm ci`, `npm run build`, puis `npm run dev`. Aucun secret ni dépendance installée n'est inclus.

## Modifications
- Synthèse financière par association, intégrée au dashboard et accessible depuis Finances ; exports backend PDF/XLSX.
- Paiements réels via POST /v1/associations/{id}/paiements, historique paginé, taux réel distinct du taux indicatif, reçu imprimable à partir du paiement enregistré. L'ancien envoi de reçu par email n'est pas réimplémenté : il doit être adapté à un paiement individuel, et non au statut d'une cotisation.
- Consultation des taux et création réservée au SUPER_ADMIN ; configuration de devise de référence verrouillée après saisie.
- Formulaire de configuration des cotisations corrigé (l'ancien fichier appelait les API de cotisations au lieu des configurations).
- Cotisations : plus de saisie directe de référence ni de statut PAYEE ; projets : verrouillage de devise si dépenses détectées.
- Suggestions du dashboard préremplissent le chat sans envoi automatique.

## Vérification
Analyse syntaxique TypeScript des 107 fichiers : aucune erreur de syntaxe. Installation npm non disponible dans l'environnement (cache incomplet et accès registre non abouti) ; build TypeScript/Vite non validé. Les API ont été adaptées aux contrats backend décrits précédemment, sans accès au serveur local ni au code backend complet dans cette archive. Vérifier les contrats et les autorisations sur la branche de test.

## Tests avant déploiement
- ADMIN : sélectionner une association autorisée, vérifier devise et synthèse ; USER : routes financières refusées ; SUPER_ADMIN : changement d'association sans mélange des montants.
- Paiement partiel puis solde, doublon de référence, frais, taux manquant, ancien paiement sans historique, actualisation et reçu imprimable.
- Taux EUR/XOF et taux manuel ; ne pas utiliser les taux synthétiques de test en production.
- Exports PDF/XLSX, configuration des cotisations, modification projet avec dépenses, chat et confirmations.
- Vérifier les erreurs de compilation des tests backend et la rotation des secrets exposés avant publication.

## Finalisation — consolidation hiérarchique V3

- Nouvelle vue « Association seule / Vue consolidée » dans Finances et sur le tableau de bord.
- Appel à `GET /v1/associations/{id}/finances/summary/consolidated`.
- Totaux calculés uniquement par le backend, en devise de référence de l'association sélectionnée.
- Tableau des associations incluses, montants locaux et convertis, taux et sources de reporting.
- Comptes locaux et devises originales consultables par section.
- Avertissement de périmètre restreint, données indisponibles distinctes du zéro, aucune réutilisation d'anciennes données lors d'un changement d'association ou d'un échec.
- Raccourci Finances depuis le détail d'une association. Raccourci Pottal AI avec association préselectionnée après vérification des choix accessibles. La question est préremplie, jamais envoyée automatiquement.
- Les exports PDF/XLSX existants restent réservés à l'association seule ; pas d'export consolidé dans cette livraison.
- Aucune nouvelle dépendance du projet ; aucune modification des fichiers de configuration secrets.

### Validation de cette archive finale

`npm ci` et `npm run build` (TypeScript + Vite) : réussis dans l'environnement de préparation. ESLint ciblé sur les fichiers TypeScript modifiés : réussi.

Un test de navigateur Chromium a vérifié l'interface avec des réponses API simulées : choix d'association et de périmètre, données locales, conversions retournées, taux manquant (null), périmètre restreint, réponse 403 sans affichage des anciens montants, association indépendante, largeur mobile 390 px, association présélectionnée dans Pottal AI sans POST automatique. Le test simulé ne valide pas les montants de la base réelle ni la connexion Keycloak/Groq.

### Vérification locale finale avec le backend V3

1. Démarrer le backend sur la base de test et vérifier `mvn verify`.
2. Conserver les variables VITE existantes dans le fichier `.env` ou `.env.local` du frontend.
3. Copier les fichiers de l'archive dans le projet frontend, puis lancer `npm run build` et `npm run dev`.
4. Se connecter avec un compte SUPER_ADMIN et ouvrir Finances ; choisir une association mère puis « Vue consolidée ».
5. Contrôler que chaque section autorisée apparaît une seule fois, que le total et les devises concordent avec les données Swagger et qu'un taux absent est signalé.
6. Refaire le test avec une association indépendante, puis un compte ADMIN à droits limités. Aucun détail d'une section interdite ne doit apparaître.
7. Cliquer sur « Analyser avec Pottal AI », vérifier l'association et envoyer manuellement la question. Vérifier la réponse réelle du fournisseur.
8. Tester les exports en vue « Association seule ».

Aucune migration supplémentaire n'est requise côté frontend. Ne pas déployer sur la base de production tant que les tests fonctionnels réels ne sont pas validés.
