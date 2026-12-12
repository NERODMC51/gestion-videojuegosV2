import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { NuevoUsuario, UsuarioRegistrado } from '../models/usuario.model';
import { ejecutarPeticion } from '../utils/peticion-api';

const MENSAJE_BD_SIN_CONFIGURAR =
  'La base de datos de usuarios todavía no está configurada. Completá "usuariosApiUrl" en src/environments/environment.ts con la URL de tu recurso "usuarios" de MockAPI (ver README).';

/** Acceso a la tabla "usuarios" de la base de datos (MockAPI). No contiene lógica de contraseñas: eso es de AuthService. */
@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private readonly http = inject(HttpClient);
  private readonly url = environment.usuariosApiUrl.trim();

  /** Devuelve el usuario con ese nombre exacto, o null si no existe. */
  buscarPorNombreUsuario(nombreUsuario: string): Observable<UsuarioRegistrado | null> {
    const parametros = new HttpParams().set('nombreUsuario', nombreUsuario);
    return this.ejecutar(() =>
      this.http.get<UsuarioRegistrado[]>(this.url, { params: parametros }).pipe(
        // MockAPI responde 404 cuando un filtro no encuentra nada: lo tratamos como "lista vacía".
        catchError((error) =>
          error instanceof HttpErrorResponse && error.status === 404
            ? of([] as UsuarioRegistrado[])
            : throwError(() => error),
        ),
        // El filtro de MockAPI busca coincidencias parciales, así que se confirma el nombre exacto.
        map(
          (lista) =>
            lista.find((u) => u.nombreUsuario.toLowerCase() === nombreUsuario.toLowerCase()) ?? null,
        ),
      ),
    );
  }

  crear(usuario: NuevoUsuario): Observable<UsuarioRegistrado> {
    return this.ejecutar(() => this.http.post<UsuarioRegistrado>(this.url, usuario));
  }

  actualizar(usuario: UsuarioRegistrado): Observable<UsuarioRegistrado> {
    return this.ejecutar(() =>
      this.http.put<UsuarioRegistrado>(`${this.url}/${usuario.id}`, usuario),
    );
  }

  private ejecutar<T>(peticion: () => Observable<T>): Observable<T> {
    return ejecutarPeticion(this.url, MENSAJE_BD_SIN_CONFIGURAR, peticion);
  }
}
