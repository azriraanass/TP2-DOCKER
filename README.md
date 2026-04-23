# 🗺️ TP Docker — Capteurs de trafic Bay Area

> Application web entièrement containerisée qui ingère un dataset de **324 capteurs GPS** de la Bay Area, les persiste dans MongoDB, et les visualise sur une carte interactive via une API REST.

---

## 🏗️ Architecture

```
┌─────────────────┐        ┌──────────────────┐        ┌─────────────┐
│  Frontend       │        │  Backend         │        │  MongoDB    │
│  Nginx          │ ──────▶│  Express / TS    │ ──────▶│             │
│  :8080          │        │  :3000           │        │  :27017     │
└─────────────────┘        └──────────────────┘        └─────────────┘
   Carte Leaflet.js            API REST +                 Positions
   (carte interactive)         import CSV au boot         des capteurs
```

Les trois services communiquent via un réseau Docker interne. Seuls les ports `8080` et `3000` sont exposés à l'hôte.

---

## 🚀 Fonctionnalités

- 📍 **Affichage cartographique** de 324 capteurs GPS sur Leaflet.js
- 🗄️ **Import automatique** du CSV dans MongoDB au démarrage du backend
- 🔌 **API REST** pour interroger les positions des capteurs
- 🐳 **Entièrement containerisé** — une seule commande pour tout lancer
- ⚡ **Nginx** comme serveur de fichiers statiques pour le frontend

---

## 🛠️ Tech Stack

| Couche | Technologie |
|--------|-------------|
| Frontend | HTML / CSS / JavaScript + Leaflet.js |
| Serveur web | Nginx |
| Backend | Node.js + Express + TypeScript |
| Base de données | MongoDB |
| Containerisation | Docker + Docker Compose |

---

## 📂 Structure du projet

```
project/
├── docker-compose.yml              # Orchestration des 3 services
│
├── backend/
│   ├── Dockerfile                  # Image Node.js — build TS + démarrage serveur
│   ├── package.json
│   ├── tsconfig.json
│   ├── data/
│   │   └── graph_sensor_locations_bay.csv   # Dataset des 324 capteurs GPS
│   └── src/
│       ├── server.ts               # Serveur Express — définit les routes API
│       └── import-data.ts          # Script d'import CSV → MongoDB (lancé au boot)
│
└── frontend/
    ├── Dockerfile                  # Image Nginx — sert les fichiers statiques
    ├── index.html                  # Page principale avec la carte
    ├── style.css
    └── app.js                      # Initialisation Leaflet + appel API sensors
```

**Points clés :**

- `import-data.ts` est exécuté automatiquement au démarrage du container backend. Il lit le CSV, transforme chaque ligne en document MongoDB, et insère l'ensemble en une seule opération.
- `server.ts` expose une API REST que le frontend consomme pour récupérer les coordonnées des capteurs et les placer sur la carte.
- Le `Dockerfile` du backend compile le TypeScript en JavaScript (`dist/`) avant de démarrer le serveur.

---

## ⚡ Lancer le projet

### Prérequis

- [Docker](https://www.docker.com/) et [Docker Compose](https://docs.docker.com/compose/) installés

### Démarrage

```bash
# Construire les images et démarrer les 3 containers
docker compose up --build
```

> Le backend importe automatiquement le CSV dans MongoDB au premier démarrage. Attendre quelques secondes que l'import soit terminé avant d'ouvrir la carte.

### Accès aux services

| Service | URL |
|---------|-----|
| 🗺️ Carte interactive | http://localhost:8080 |
| 🔌 API capteurs | http://localhost:3000/api/sensors |

---

## 🔌 API

### `GET /api/sensors`

Retourne la liste de tous les capteurs enregistrés en base.

**Exemple de réponse :**

```json
[
  {
    "_id": "...",
    "sensor_id": "400001",
    "latitude": 37.3382,
    "longitude": -121.8863
  },
  ...
]
```

---

## 🐳 Commandes Docker utiles

```bash
# Voir les containers en cours d'exécution
docker ps

# Suivre les logs du backend en temps réel
docker compose logs -f backend

# Accéder au shell du container backend
docker exec -it backend sh

# Relancer manuellement l'import du CSV (si nécessaire)
docker exec -e MONGO_URI=mongodb://mongodb:27017 backend node dist/import-data.js

# Arrêter et supprimer les containers
docker compose down

# Arrêter et supprimer les containers + volumes MongoDB
docker compose down -v
```

---

## 📌 Notes

- L'import CSV est idempotent si une logique d'upsert est en place — sinon, utiliser `docker compose down -v` avant de relancer pour repartir d'une base vide.
- Le frontend appelle le backend via l'URL `http://localhost:3000`. En production, remplacer par un nom de service ou un reverse proxy.
- MongoDB n'est pas exposé à l'hôte par défaut — il n'est accessible qu'aux autres containers via le réseau Docker interne.
- Pour modifier le dataset, remplacer le fichier `backend/data/graph_sensor_locations_bay.csv` et reconstruire l'image avec `docker compose up --build`.