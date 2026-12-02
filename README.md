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

### Endpoints de InspectaApp

El backend crea las tablas de inspecciones y sus catálogos al iniciar. Configura
`JWT_SECRET` en `Backen_Elvis/.env` con un valor aleatorio largo antes de usar
la autenticación. En desarrollo (`NODE_ENV=development`) se cargan los tres
tipos de inspección y la cuenta de prueba `inspector@dominio.com` / `1234`;
esa cuenta no se crea en producción.

La API móvil usa estas rutas (las inspecciones y el perfil requieren
`Authorization: Bearer <token>`):

- `POST /auth/login`
- `GET, PUT /perfil`
- `GET /tipos-inspeccion`
- `GET, POST /inspecciones`
- `GET, DELETE /inspecciones/:id`

Las fotos se reciben en el campo multipart `fotografias` (hasta 3 imágenes de
10 MB cada una) y se sirven desde `/uploads`. Docker Compose conserva las fotos
en el volumen `uploads_data`.
