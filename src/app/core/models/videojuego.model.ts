/** La API puede devolver el id como texto ("5") o número (5): aceptamos ambos. */
export type IdVideojuego = string | number;

export const PLATAFORMAS = ['PC', 'PlayStation', 'Xbox', 'Nintendo Switch'] as const;
export type Plataforma = (typeof PLATAFORMAS)[number];

export const GENEROS = [
  'Acción',
  'Aventura',
  'RPG',
  'Estrategia',
  'Deportes',
  'Carreras',
  'Simulación',
  'Plataformas',
  'Terror',
  'Indie',
] as const;

/** Estructura de un videojuego tal como la guarda y la devuelve la API. */
export interface Videojuego {
  id: IdVideojuego;
  nombre: string;
  genero: string;
  plataforma: Plataforma;
  precio: number;
  imagen: string;
  descripcion: string;
  fechaLanzamiento: string; // formato AAAA-MM-DD
}

/** Datos que completa el usuario en el formulario (el id lo asigna la API). */
export type DatosVideojuego = Omit<Videojuego, 'id'>;
