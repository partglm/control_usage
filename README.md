# PC Manager

Gestionnaire local de PC modulaire en Node.js + TypeScript.

## Architecture

- `src/server.ts` : main file
- `src/svc/` : services indépendants
- `src/public/` : fichier web
- `src/services/usage.ts` : informations et statistiques système
- `src/services/processes.ts` : processus
- `src/services/network.ts` : réseau
- `src/services/storage.ts` : disques
- `src/services/apps.ts` : programmes Windows installés
- `src/test/network.ts`: gère les connexions réseaux des faux ordinateurs de test

La page `/` sert de portail et permet d'ouvrir le panel de chaque ordinateur.

## Installation

```bash
npm install
npm run start
```

Puis ouvrir :

`http://localhost:8080`

Pour compiler :

```bash
npm run build
```

## Ajouter un service

1. Créer `src/services/{nom du service}.ts`.
2. Exporter une class contenant `id`, `name`, `description`, `icon`, et `api` voir le modèle dans `src/svc/types.ts`.
3. L'ajouter dans `src/services/index.ts`.
4. Créer sa page dans `src/public/{nom du service}/`.

Les services peuvent s'utiliser les uns et les autres pour optimiser les performances par conséquent, cette app n'est pas destiné a un usage publique sur internet, il est fortement conseillé de l'utiliser uniquement en LAN.
