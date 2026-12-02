# InspectaApp_Elvis

Repositorio principal del proyecto **InspectaApp**, compuesto por la aplicación móvil híbrida (Ionic Angular Standalone + Capacitor Android) y su backend en Node.js + TypeScript.

## Estructura del repositorio

```text
InspectaApp_Elvis/
├── InspectaApp/      # App móvil (Ionic 9 Angular Standalone + Capacitor 9 Android)
└── Backen_Elvis/     # API Backend (Node.js, TypeScript, Express, Sequelize, PostgreSQL, Docker)
```

## 1. Aplicación móvil (`InspectaApp/`)

Consulta la documentación completa en [InspectaApp/README.md](./InspectaApp/README.md).

```bash
cd InspectaApp
npm install
npm start
```

Para sincronizar con Android:

```bash
npm run build
npx cap sync android
npx cap open android
```

## 2. Backend (`Backen_Elvis/`)

API REST construida con Express, TypeScript, Sequelize (PostgreSQL) y AWS Rekognition, lista para ejecutarse localmente o con Docker.

```bash
cd Backen_Elvis
cp .env.example .env   # Configurar variables de entorno locales
npm install
npm run dev
```

Con Docker Compose:

```bash
cd Backen_Elvis
docker compose up --build
```
