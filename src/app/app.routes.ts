import { Routes } from '@angular/router';
import { autenticadoGuard } from './core/guards/autenticado.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'videojuegos' },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/pages/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'registro',
    loadComponent: () =>
      import('./features/auth/pages/registro/registro.component').then((m) => m.RegistroComponent),
  },
  {
    path: 'recuperar-clave',
    loadComponent: () =>
      import('./features/auth/pages/recuperar-clave/recuperar-clave.component').then(
        (m) => m.RecuperarClaveComponent,
      ),
  },
  {
    // Lazy loading: todo el módulo de videojuegos se descarga recién al entrar a /videojuegos
    path: 'videojuegos',
    canActivate: [autenticadoGuard],
    loadChildren: () =>
      import('./features/videojuegos/videojuegos.routes').then((m) => m.VIDEOJUEGOS_ROUTES),
  },
  {
    path: 'ofertas',
    canActivate: [autenticadoGuard],
    loadComponent: () =>
      import('./features/api-externa/pages/ofertas/ofertas.component').then(
        (m) => m.OfertasComponent,
      ),
  },
  {
    path: 'no-autorizado',
    loadComponent: () =>
      import('./shared/components/pagina-mensaje/pagina-mensaje.component').then(
        (m) => m.PaginaMensajeComponent,
      ),
    data: {
      icono: 'lock',
      titulo: 'Acceso restringido',
      mensaje: 'Esta sección es solo para administradores.',
    },
  },
  {
    path: '**',
    loadComponent: () =>
      import('./shared/components/pagina-mensaje/pagina-mensaje.component').then(
        (m) => m.PaginaMensajeComponent,
      ),
    data: {
      icono: 'search_off',
      titulo: 'Página no encontrada',
      mensaje: 'La dirección que buscás no existe.',
    },
  },
];
