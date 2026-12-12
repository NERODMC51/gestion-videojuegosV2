import { Observable, catchError, throwError } from 'rxjs';
import { traducirErrorHttp } from './errores-http';

/**
 * Envoltorio común para los servicios que hablan con MockAPI:
 * 1) si la URL no está configurada, falla con un mensaje claro (no simula nada);
 * 2) si la petición falla, convierte el error técnico en un mensaje entendible.
 */
export function ejecutarPeticion<T>(
  url: string,
  mensajeSinConfigurar: string,
  peticion: () => Observable<T>,
): Observable<T> {
  if (!url) {
    return throwError(() => new Error(mensajeSinConfigurar));
  }
  return peticion().pipe(
    catchError((error) => throwError(() => new Error(traducirErrorHttp(error)))),
  );
}
