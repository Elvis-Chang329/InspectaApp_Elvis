# InspectaApp

Aplicación móvil híbrida construida con **Ionic Angular (Standalone)** y **Capacitor** para **Android**.

## Stack tecnológico

- **Framework:** Ionic Framework (`@ionic/angular` 9) + Angular 22 (Standalone Components)
- **Lenguaje:** TypeScript 6
- **Runtime nativo:** Capacitor 9 (`@capacitor/android`)
- **Plugins de Capacitor:**
  - `@capacitor/camera`
  - `@capacitor/preferences`
  - `@capacitor/app`
  - `@capacitor/haptics`
  - `@capacitor/keyboard`
  - `@capacitor/status-bar`
- **Calidad y pruebas:** ESLint, Prettier, Vitest y Playwright

## Requisitos previos

- Node.js (LTS recomendado) y npm
- Ionic CLI (`npm install -g @ionic/cli`)
- Android Studio + Android SDK (para compilar y ejecutar en Android; `minSdkVersion: 26`, `targetSdkVersion: 37`)

## Instalación y desarrollo local

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo web
npm start

# Compilar aplicación web (genera /www)
npm run build
```

## Flujo de trabajo con Capacitor (Android)

```bash
# Compilar y sincronizar assets y plugins con el proyecto Android
npm run build
npx cap sync android

# Abrir el proyecto nativo en Android Studio
npx cap open android
```

## Scripts disponibles

| Comando | Descripción |
| :--- | :--- |
| `npm start` | Levanta el servidor de desarrollo local (`ng serve`) |
| `npm run build` | Compila el proyecto en el directorio `www/` |
| `npm run lint` | Ejecuta ESLint, verificación de tipos E2E y Prettier |
| `npm run lint:fix` | Corrige automáticamente problemas de ESLint y formato Prettier |
| `npm run test:unit` | Ejecuta pruebas unitarias con Vitest |
| `npm run test:e2e` | Ejecuta pruebas end-to-end con Playwright |

## Estructura del proyecto

```text
InspectaApp/
├── android/              # Proyecto nativo de Android gestionado por Capacitor
├── e2e/                  # Pruebas end-to-end (Playwright)
├── src/
│   ├── app/              # Componentes standalone y rutas de la aplicación
│   ├── assets/           # Recursos estáticos e íconos
│   ├── environments/     # Configuración por entorno
│   └── theme/            # Variables y estilos globales de Ionic
├── angular.json
├── capacitor.config.ts
├── ionic.config.json
└── package.json
```
