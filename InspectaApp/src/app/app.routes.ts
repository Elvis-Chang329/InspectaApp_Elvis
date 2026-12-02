import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'inspecciones',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'inspecciones',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/inspecciones/inspecciones.page').then((m) => m.InspeccionesPage),
  },
  {
    path: 'nueva-inspeccion',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/nueva-inspeccion/nueva-inspeccion.page').then((m) => m.NuevaInspeccionPage),
  },
  {
    path: 'inspecciones/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/detalle-inspeccion/detalle-inspeccion.page').then((m) => m.DetalleInspeccionPage),
  },
  {
    path: 'perfil',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/perfil/perfil.page').then((m) => m.PerfilPage),
  },
  {
    path: '**',
    redirectTo: 'inspecciones',
  },
];
