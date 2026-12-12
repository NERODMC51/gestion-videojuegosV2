import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, from, map, of, switchMap, tap, throwError } from 'rxjs';
import { DatosRegistro, NuevoUsuario, Usuario, UsuarioRegistrado } from '../models/usuario.model';
import { generarSal, hashear } from '../utils/hash';
import { UsuarioService } from './usuario.service';

/**
 * AUTENTICACIÓN ACADÉMICA — NO ES SEGURIDAD REAL.
 * - Los dos usuarios de demostración (admin y usuario) están escritos en el código.
 * - Las cuentas creadas desde la web se guardan en la base de datos (MockAPI) con la contraseña hasheada.
 * - La sesión se guarda en localStorage, que cualquiera puede modificar desde el navegador.
 * - Todo usuario registrado tiene rol "usuario". Un administrador solo existe como cuenta de demostración.
 * Una app real validaría credenciales y roles en un servidor.
 */
const CLAVE_SESION = 'gamevault-sesion';

interface UsuarioDemo extends Usuario {
  clave: string;
}

const USUARIOS_DEMO: UsuarioDemo[] = [
  { nombreUsuario: 'admin', clave: 'admin123', nombre: 'Administrador', rol: 'admin' },
  { nombreUsuario: 'usuario', clave: 'usuario123', nombre: 'Usuario común', rol: 'usuario' },
];

const normalizar = (texto: string): string => texto.trim().toLowerCase();
const esUsuarioDemo = (nombreUsuario: string): boolean =>
  USUARIOS_DEMO.some((u) => u.nombreUsuario === nombreUsuario);

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly router = inject(Router);
  private readonly usuarios = inject(UsuarioService);

  private readonly _usuario = signal<Usuario | null>(this.leerSesionGuardada());

  /** Usuario autenticado (o null). Es de solo lectura desde fuera del servicio. */
  readonly usuario = this._usuario.asReadonly();
  readonly estaAutenticado = computed(() => this._usuario() !== null);
  readonly esAdmin = computed(() => this._usuario()?.rol === 'admin');

  // ---------------------------------------------------------------- Sesión

  /** Emite true si las credenciales son correctas (y guarda la sesión) o false si no lo son. */
  iniciarSesion(nombreUsuario: string, clave: string): Observable<boolean> {
    return this.validarCredenciales(normalizar(nombreUsuario), clave).pipe(
      tap((usuario) => {
        if (usuario) {
          this.guardarSesion(usuario);
        }
      }),
      map((usuario) => usuario !== null),
    );
  }

  /** Limpia la sesión y vuelve al login. */
  cerrarSesion(): void {
    localStorage.removeItem(CLAVE_SESION);
    this._usuario.set(null);
    this.router.navigate(['/login']);
  }

  // ------------------------------------------------------------- Registro

  /** Crea una cuenta nueva en la base de datos. Falla si el nombre de usuario ya existe. */
  registrar(datos: DatosRegistro): Observable<void> {
    const nombreUsuario = normalizar(datos.nombreUsuario);
    if (esUsuarioDemo(nombreUsuario)) {
      return throwError(() => new Error('Ese nombre de usuario no está disponible.'));
    }

    return this.usuarios.buscarPorNombreUsuario(nombreUsuario).pipe(
      switchMap((existente) =>
        existente
          ? throwError(() => new Error('Ese nombre de usuario ya está en uso. Elegí otro.'))
          : from(this.armarRegistro(datos, nombreUsuario)),
      ),
      switchMap((nuevo) => this.usuarios.crear(nuevo)),
      map(() => undefined),
    );
  }

  // ----------------------------------------------------------- Recuperación

  /** Paso 1: devuelve la pregunta secreta de la cuenta. */
  obtenerPreguntaSecreta(nombreUsuario: string): Observable<string> {
    return this.buscarCuentaRecuperable(nombreUsuario).pipe(map((u) => u.preguntaSecreta));
  }

  /** Paso 2: si la respuesta es correcta, guarda la nueva contraseña (con una sal nueva). */
  restablecerClave(nombreUsuario: string, respuesta: string, nuevaClave: string): Observable<void> {
    return this.buscarCuentaRecuperable(nombreUsuario).pipe(
      switchMap((cuenta) =>
        from(hashear(normalizar(respuesta), cuenta.salRespuesta)).pipe(
          map((hash) => ({ cuenta, correcta: hash === cuenta.respuestaHash })),
        ),
      ),
      switchMap(({ cuenta, correcta }) => {
        if (!correcta) {
          return throwError(() => new Error('La respuesta no es correcta.'));
        }
        return from(this.generarClaveHasheada(nuevaClave)).pipe(
          switchMap((claveNueva) => this.usuarios.actualizar({ ...cuenta, ...claveNueva })),
        );
      }),
      map(() => undefined),
    );
  }

  // ---------------------------------------------------------------- Interno

  private validarCredenciales(nombreUsuario: string, clave: string): Observable<Usuario | null> {
    const demo = USUARIOS_DEMO.find((u) => u.nombreUsuario === nombreUsuario);
    if (demo) {
      return of(
        demo.clave === clave
          ? { nombreUsuario: demo.nombreUsuario, nombre: demo.nombre, rol: demo.rol }
          : null,
      );
    }

    return this.usuarios.buscarPorNombreUsuario(nombreUsuario).pipe(
      switchMap((registrado) => {
        if (!registrado) {
          return of(null);
        }
        return from(hashear(clave, registrado.sal)).pipe(
          map((hash): Usuario | null =>
            hash === registrado.claveHash
              ? { nombreUsuario: registrado.nombreUsuario, nombre: registrado.nombre, rol: 'usuario' }
              : null,
          ),
        );
      }),
    );
  }

  private buscarCuentaRecuperable(nombreUsuario: string): Observable<UsuarioRegistrado> {
    const nombre = normalizar(nombreUsuario);
    if (esUsuarioDemo(nombre)) {
      return throwError(() => new Error('Las cuentas de demostración no se pueden recuperar.'));
    }
    return this.usuarios.buscarPorNombreUsuario(nombre).pipe(
      switchMap((cuenta) =>
        cuenta
          ? of(cuenta)
          : throwError(() => new Error('No encontramos una cuenta con ese nombre de usuario.')),
      ),
    );
  }

  private async generarClaveHasheada(clave: string): Promise<{ sal: string; claveHash: string }> {
    const sal = generarSal();
    return { sal, claveHash: await hashear(clave, sal) };
  }

  private async armarRegistro(datos: DatosRegistro, nombreUsuario: string): Promise<NuevoUsuario> {
    const salRespuesta = generarSal();
    return {
      nombreUsuario,
      nombre: datos.nombre.trim(),
      ...(await this.generarClaveHasheada(datos.clave)),
      preguntaSecreta: datos.preguntaSecreta,
      salRespuesta,
      respuestaHash: await hashear(normalizar(datos.respuesta), salRespuesta),
    };
  }

  private guardarSesion(usuario: Usuario): void {
    localStorage.setItem(CLAVE_SESION, JSON.stringify(usuario));
    this._usuario.set(usuario);
  }

  private leerSesionGuardada(): Usuario | null {
    try {
      const texto = localStorage.getItem(CLAVE_SESION);
      if (!texto) {
        return null;
      }
      const usuario = JSON.parse(texto) as Usuario;
      const rolValido = usuario.rol === 'admin' || usuario.rol === 'usuario';
      return rolValido && usuario.nombre ? usuario : null;
    } catch {
      return null;
    }
  }
}
