export type Rol = 'admin' | 'usuario';

/** Usuario con sesión iniciada (lo que usa la interfaz). */
export interface Usuario {
  nombreUsuario: string;
  nombre: string;
  rol: Rol;
}

export const PREGUNTAS_SECRETAS = [
  '¿Cómo se llamaba tu primera mascota?',
  '¿En qué ciudad naciste?',
  '¿Cuál fue el primer videojuego que jugaste?',
  '¿Cómo se llamaba tu escuela primaria?',
] as const;

/** Datos que completa la persona en el formulario de registro. */
export interface DatosRegistro {
  nombre: string;
  nombreUsuario: string;
  clave: string;
  preguntaSecreta: string;
  respuesta: string;
}

/**
 * Registro tal como queda guardado en la tabla "usuarios" de la base de datos.
 * Nunca se guarda la contraseña ni la respuesta en texto plano: solo su hash y la sal usada.
 * El rol NO se guarda: todo usuario registrado es "usuario" (el admin no se puede crear desde la web).
 */
export interface UsuarioRegistrado {
  id: string | number;
  nombreUsuario: string;
  nombre: string;
  sal: string;
  claveHash: string;
  preguntaSecreta: string;
  salRespuesta: string;
  respuestaHash: string;
}

export type NuevoUsuario = Omit<UsuarioRegistrado, 'id'>;
