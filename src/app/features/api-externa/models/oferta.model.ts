/** Oferta ya adaptada a los nombres de nuestra app (CheapShark devuelve los campos en inglés y como texto). */
export interface Oferta {
  id: string;
  titulo: string;
  precioOferta: number;
  precioNormal: number;
  ahorroPorcentaje: number;
  imagen: string;
  enlace: string;
}
