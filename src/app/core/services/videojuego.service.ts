import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DatosVideojuego, IdVideojuego, Videojuego } from '../models/videojuego.model';
import { ejecutarPeticion } from '../utils/peticion-api';

const MENSAJE_API_SIN_CONFIGURAR =
  'La API todavía no está configurada. Completá "apiUrl" en src/environments/environment.ts con la URL de tu recurso "videojuegos" de MockAPI (ver README).';

/** Único lugar de la app que habla con la API de videojuegos (MockAPI). */
@Injectable({ providedIn: 'root' })
export class VideojuegoService {
  private readonly http = inject(HttpClient);
  private readonly url = environment.apiUrl.trim();

  obtenerVideojuegos(): Observable<Videojuego[]> {
    return this.ejecutar(() => this.http.get<Videojuego[]>(this.url));
  }

  obtenerVideojuegoPorId(id: IdVideojuego): Observable<Videojuego> {
    return this.ejecutar(() => this.http.get<Videojuego>(`${this.url}/${id}`));
  }

  crearVideojuego(videojuego: DatosVideojuego): Observable<Videojuego> {
    return this.ejecutar(() => this.http.post<Videojuego>(this.url, videojuego));
  }

  actualizarVideojuego(id: IdVideojuego, videojuego: DatosVideojuego): Observable<Videojuego> {
    return this.ejecutar(() => this.http.put<Videojuego>(`${this.url}/${id}`, videojuego));
  }

  eliminarVideojuego(id: IdVideojuego): Observable<Videojuego> {
    return this.ejecutar(() => this.http.delete<Videojuego>(`${this.url}/${id}`));
  }

  private ejecutar<T>(peticion: () => Observable<T>): Observable<T> {
    return ejecutarPeticion(this.url, MENSAJE_API_SIN_CONFIGURAR, peticion);
  }
}
