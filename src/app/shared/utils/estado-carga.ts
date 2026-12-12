import { Observable, catchError, map, of, startWith } from 'rxjs';

/** Describe en qué momento está una petición: cargando, con datos o con error. */
export interface EstadoCarga<T> {
  cargando: boolean;
  datos: T | null;
  error: string | null;
}

/**
 * Envuelve un Observable HTTP y emite primero "cargando", luego "datos" o "error".
 * Así cualquier pantalla puede mostrar spinner / contenido / mensaje con un solo async pipe.
 */
export function conEstado<T>(origen$: Observable<T>): Observable<EstadoCarga<T>> {
  const inicial: EstadoCarga<T> = { cargando: true, datos: null, error: null };
  return origen$.pipe(
    map((datos): EstadoCarga<T> => ({ cargando: false, datos, error: null })),
    startWith(inicial),
    catchError((error: Error) =>
      of<EstadoCarga<T>>({ cargando: false, datos: null, error: error.message }),
    ),
  );
}
