/**
 * ÚNICO lugar donde se configuran las URLs externas del proyecto.
 *
 * "Base de datos" = recursos de MockAPI (cada recurso es como una tabla):
 *
 * apiUrl:          recurso "videojuegos"  → https://TU_ID.mockapi.io/api/v1/videojuegos
 * usuariosApiUrl:  recurso "usuarios"     → https://TU_ID.mockapi.io/api/v1/usuarios
 *   (sin "/" al final). Mientras estén vacías, la app muestra un aviso y NO simula guardados.
 *
 * ofertasApiUrl: API pública CheapShark (sin clave) para la sección "Ofertas".
 */
export const environment = {
  apiUrl: 'https://6ad145ceaddc5b5cb142e777.mockapi.io/api/v1/videojuegos',
  usuariosApiUrl: 'https://6ad145ceaddc5b5cb142e777.mockapi.io/api/v1/usuarios',
  ofertasApiUrl: 'https://www.cheapshark.com/api/1.0',
};
